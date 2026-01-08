const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Démarrage de l\'application bancaire blockchain...\n');
console.log('📁 Dossier courant:', __dirname, '\n');

console.log('⚠️  IMPORTANT: Avant de démarrer, assurez-vous que:');
console.log('   1. Ganache est démarré sur http://127.0.0.1:7545');
console.log('   2. Le contrat est déployé (cd blockchain && truffle migrate)');
console.log('   3. Python et Flask sont installés pour le service de détection de fraude\n');

// Démarrer le service de détection de fraude Flask
console.log('1. Démarrage du service de détection de fraude IA (Flask)...');
const fraudDetection = spawn('python', ['app.py'], {
  cwd: path.join(__dirname, 'fraud-detection'),
  stdio: 'inherit',
  shell: true
});

// Attendre un peu puis démarrer la blockchain
setTimeout(() => {
  console.log('\n2. Démarrage du service blockchain (Ganache)...');
  const blockchain = spawn('node', ['blockchain-service.js'], {
    cwd: path.join(__dirname, 'blockchain'),
    stdio: 'inherit'
  });

  // Attendre un peu puis démarrer l'API Gateway
  setTimeout(() => {
    console.log('\n3. Démarrage de l\'API Gateway...');
    const api = spawn('node', ['server.js'], {
      cwd: path.join(__dirname, 'api-gateway'), 
      stdio: 'inherit'
    });

    // Démarrer le frontend
    setTimeout(() => {
      console.log('\n4. Démarrage du frontend React...');
      const frontend = spawn('npm', ['start'], {
        cwd: path.join(__dirname, 'frontend'),
        stdio: 'inherit',
        shell: true
      });

      setTimeout(() => {
        console.log('\n' + '='.repeat(60));
        console.log('✅ TOUS LES SERVICES SONT DÉMARRÉS!');
        console.log('='.repeat(60));
        console.log('\n🌐 URLs disponibles:');
        console.log('   Frontend:        http://localhost:3000');
        console.log('   API Gateway:     http://localhost:3000/api');
        console.log('   Blockchain:      http://localhost:3001');
        console.log('   Détection IA:   http://localhost:5000');
        console.log('\n📝 Comptes de test:');
        console.log('   Client 1: client1 / password123');
        console.log('   Client 2: client2 / password123');
        console.log('   Admin:    admin / admin123');
        console.log('\n💡 Pour arrêter tous les services, appuyez sur Ctrl+C');
        console.log('='.repeat(60) + '\n');
      }, 5000);
    }, 3000);
  }, 2000);
}, 2000);