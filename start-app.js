const { spawn, execSync } = require('child_process');
const path = require('path');
const net = require('net');

console.log('🚀 Démarrage de l\'application bancaire blockchain...\n');
console.log('📁 Dossier courant:', __dirname, '\n');

// Fonction pour vérifier si un port est ouvert
function checkPort(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const client = net.createConnection({ port, host }, () => {
      client.end();
      resolve(true);
    });
    client.on('error', () => resolve(false));
    client.setTimeout(1000, () => {
      client.destroy();
      resolve(false);
    });
  });
}

// Fonction pour vérifier si Ganache est démarré
async function checkGanache() {
  console.log('🔍 Vérification de Ganache...');
  const isRunning = await checkPort(7545);
  if (isRunning) {
    console.log('✅ Ganache est démarré sur le port 7545\n');
    return true;
  } else {
    console.log('❌ Ganache n\'est PAS démarré sur le port 7545');
    console.log('⚠️  Veuillez démarrer Ganache avant de continuer');
    console.log('   Téléchargez depuis: https://trufflesuite.com/ganache/\n');
    return false;
  }
}

// Fonction pour vérifier si le contrat est déployé
async function checkContract() {
  try {
    const fs = require('fs');
    const contractPath = path.join(__dirname, 'blockchain', 'build', 'contracts', 'BankingContract.json');
    if (!fs.existsSync(contractPath)) {
      console.log('⚠️  Le contrat n\'est pas compilé');
      console.log('   Compilation en cours...');
      try {
        execSync('truffle compile', { 
          cwd: path.join(__dirname, 'blockchain'),
          stdio: 'inherit'
        });
        console.log('✅ Contrat compilé\n');
      } catch (e) {
        console.log('❌ Erreur lors de la compilation\n');
        return false;
      }
    }
    return true;
  } catch (e) {
    return false;
  }
}

// Fonction pour démarrer un service avec gestion d'erreur
function startService(name, command, args, cwd, delay = 0) {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`\n▶️  Démarrage de ${name}...`);
      const service = spawn(command, args, {
        cwd: cwd,
        stdio: 'inherit',
        shell: true
      });

      service.on('error', (error) => {
        console.error(`❌ Erreur lors du démarrage de ${name}:`, error.message);
      });

      service.on('exit', (code) => {
        if (code !== 0 && code !== null) {
          console.error(`❌ ${name} s'est arrêté avec le code ${code}`);
        }
      });

      resolve(service);
    }, delay);
  });
}

// Fonction principale
async function main() {
  // Vérifier Ganache
  const ganacheRunning = await checkGanache();
  if (!ganacheRunning) {
    console.log('❌ Impossible de continuer sans Ganache');
    console.log('   Démarrez Ganache et réessayez\n');
    process.exit(1);
  }

  // Vérifier le contrat
  const contractOk = await checkContract();
  if (!contractOk) {
    console.log('⚠️  Problème avec le contrat, mais on continue...\n');
  }

  // Démarrer les services
  const services = [];

  // 1. Service de détection de fraude
  console.log('1️⃣  Service de détection de fraude IA (Flask)...');
  let fraudDetection;
  try {
    // Essayer python d'abord, puis python3
    fraudDetection = await startService(
      'Détection de fraude',
      'python',
      ['app.py'],
      path.join(__dirname, 'fraud-detection'),
      0
    );
  } catch (e) {
    console.log('   Tentative avec python3...');
    fraudDetection = await startService(
      'Détection de fraude',
      'python3',
      ['app.py'],
      path.join(__dirname, 'fraud-detection'),
      0
    );
  }
  services.push(fraudDetection);

  // 2. Service blockchain
  console.log('\n2️⃣  Service blockchain (Web3.js)...');
  const blockchain = await startService(
    'Blockchain',
    'node',
    ['blockchain-service.js'],
    path.join(__dirname, 'blockchain'),
    3000
  );
  services.push(blockchain);

  // 3. API Gateway
  console.log('\n3️⃣  API Gateway...');
  const api = await startService(
    'API Gateway',
    'node',
    ['server.js'],
    path.join(__dirname, 'api-gateway'),
    5000
  );
  services.push(api);

  // 4. Frontend
  console.log('\n4️⃣  Frontend React...');
  const frontend = await startService(
    'Frontend',
    'npm',
    ['start'],
    path.join(__dirname, 'frontend'),
    7000
  );
  services.push(frontend);

  // Afficher les informations
  setTimeout(() => {
    console.log('\n' + '='.repeat(70));
    console.log('✅ TOUS LES SERVICES SONT EN COURS DE DÉMARRAGE!');
    console.log('='.repeat(70));
    console.log('\n🌐 URLs disponibles (attendez quelques secondes):');
    console.log('   Frontend:        http://localhost:3000');
    console.log('   API Gateway:     http://localhost:3000/api');
    console.log('   Blockchain:      http://localhost:3001');
    console.log('   Détection IA:    http://localhost:5000');
    console.log('\n📝 Comptes de test:');
    console.log('   Client 1: client1 / password123');
    console.log('   Client 2: client2 / password123');
    console.log('   Admin:    admin / admin123');
    console.log('\n💡 Pour arrêter tous les services, appuyez sur Ctrl+C');
    console.log('='.repeat(70) + '\n');
  }, 10000);

  // Gérer l'arrêt propre
  process.on('SIGINT', () => {
    console.log('\n\n🛑 Arrêt de tous les services...');
    services.forEach(service => {
      if (service && !service.killed) {
        service.kill();
      }
    });
    process.exit(0);
  });
}

main().catch(console.error);

