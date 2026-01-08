const { execSync } = require('child_process');
const net = require('net');
const fs = require('fs');
const path = require('path');

console.log('🔍 Vérification pré-démarrage...\n');

let allOk = true;

// Vérifier Ganache
function checkGanache() {
  return new Promise((resolve) => {
    const client = net.createConnection({ port: 7545 }, () => {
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

async function main() {
  // 1. Vérifier Ganache
  console.log('1. Vérification de Ganache...');
  const ganacheOk = await checkGanache();
  if (ganacheOk) {
    console.log('   ✅ Ganache est démarré\n');
  } else {
    console.log('   ❌ Ganache n\'est PAS démarré');
    console.log('   💡 Démarrez Ganache avant de continuer\n');
    allOk = false;
  }

  // 2. Vérifier le contrat compilé
  console.log('2. Vérification du contrat...');
  const contractPath = path.join(__dirname, 'blockchain', 'build', 'contracts', 'BankingContract.json');
  const migrationsPath = path.join(__dirname, 'blockchain', 'contracts', 'Migrations.sol');
  const bankingContractPath = path.join(__dirname, 'blockchain', 'contracts', 'BankingContract.sol');
  
  // Vérifier que les contrats source existent
  if (!fs.existsSync(bankingContractPath)) {
    console.log('   ❌ BankingContract.sol non trouvé');
    allOk = false;
  }
  
  if (!fs.existsSync(migrationsPath)) {
    console.log('   ⚠️  Migrations.sol non trouvé dans contracts/');
    console.log('   💡 Le fichier doit être dans blockchain/contracts/\n');
  }
  
  if (fs.existsSync(contractPath)) {
    console.log('   ✅ Contrat compilé\n');
    
    // Vérifier si déployé (on ne peut pas vraiment vérifier sans se connecter)
    console.log('   ⚠️  Assurez-vous que le contrat est déployé:');
    console.log('      cd blockchain && truffle migrate\n');
  } else {
    console.log('   ❌ Contrat non compilé');
    console.log('   💡 Exécutez: cd blockchain && truffle compile\n');
    allOk = false;
  }

  // 3. Vérifier les dépendances
  console.log('3. Vérification des dépendances...');
  const nodeModulesDirs = [
    { name: 'blockchain', path: path.join(__dirname, 'blockchain', 'node_modules') },
    { name: 'api-gateway', path: path.join(__dirname, 'api-gateway', 'node_modules') },
    { name: 'frontend', path: path.join(__dirname, 'frontend', 'node_modules') }
  ];

  let depsOk = true;
  nodeModulesDirs.forEach(dir => {
    if (fs.existsSync(dir.path)) {
      console.log(`   ✅ ${dir.name}: dépendances installées`);
    } else {
      console.log(`   ❌ ${dir.name}: dépendances manquantes`);
      depsOk = false;
    }
  });

  if (!depsOk) {
    console.log('   💡 Exécutez: npm run install-all\n');
    allOk = false;
  } else {
    console.log('');
  }

  // 4. Vérifier Python
  console.log('4. Vérification de Python...');
  try {
    const pythonVersion = execSync('python --version', { encoding: 'utf-8', stdio: 'pipe' }).trim();
    console.log(`   ✅ Python: ${pythonVersion}`);
    
    // Vérifier Flask
    try {
      execSync('python -c "import flask"', { stdio: 'pipe' });
      console.log('   ✅ Flask installé\n');
    } catch {
      console.log('   ⚠️  Flask non installé');
      console.log('   💡 Exécutez: cd fraud-detection && pip install -r requirements.txt\n');
    }
  } catch {
    try {
      const python3Version = execSync('python3 --version', { encoding: 'utf-8', stdio: 'pipe' }).trim();
      console.log(`   ✅ Python: ${python3Version}\n`);
    } catch {
      console.log('   ❌ Python non trouvé\n');
      allOk = false;
    }
  }

  // Résumé
  console.log('='.repeat(60));
  if (allOk) {
    console.log('✅ Tous les prérequis sont satisfaits!');
    console.log('   Vous pouvez démarrer l\'application avec: npm start');
  } else {
    console.log('⚠️  Certains prérequis manquent');
    console.log('   Corrigez les problèmes ci-dessus avant de démarrer');
  }
  console.log('='.repeat(60) + '\n');
}

main().catch(console.error);

