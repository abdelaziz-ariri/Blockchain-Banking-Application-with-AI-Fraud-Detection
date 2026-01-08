const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 Vérification de la configuration du projet...\n');

let errors = [];
let warnings = [];

// Vérifier Node.js
try {
  const nodeVersion = execSync('node --version', { encoding: 'utf-8' }).trim();
  console.log(`✅ Node.js: ${nodeVersion}`);
} catch (e) {
  errors.push('Node.js n\'est pas installé');
  console.log('❌ Node.js: Non installé');
}

// Vérifier Python
try {
  const pythonVersion = execSync('python --version', { encoding: 'utf-8' }).trim();
  console.log(`✅ Python: ${pythonVersion}`);
} catch (e) {
  try {
    const python3Version = execSync('python3 --version', { encoding: 'utf-8' }).trim();
    console.log(`✅ Python: ${python3Version}`);
  } catch (e2) {
    errors.push('Python n\'est pas installé');
    console.log('❌ Python: Non installé');
  }
}

// Vérifier Truffle
try {
  const truffleVersion = execSync('truffle --version', { encoding: 'utf-8' }).trim();
  console.log(`✅ Truffle: ${truffleVersion}`);
} catch (e) {
  warnings.push('Truffle n\'est pas installé globalement (peut être installé localement)');
  console.log('⚠️  Truffle: Non installé globalement');
}

// Vérifier Ganache (on vérifie juste si le port est accessible)
const net = require('net');
const ganachePort = 7545;
const ganacheCheck = new Promise((resolve) => {
  const client = net.createConnection({ port: ganachePort }, () => {
    client.end();
    resolve(true);
  });
  client.on('error', () => resolve(false));
  setTimeout(() => resolve(false), 1000);
});

ganacheCheck.then(isRunning => {
  if (isRunning) {
    console.log(`✅ Ganache: Démarré sur le port ${ganachePort}`);
  } else {
    warnings.push('Ganache ne semble pas être démarré');
    console.log(`⚠️  Ganache: Non démarré sur le port ${ganachePort}`);
  }
  
  // Vérifier les dépendances Node.js
  console.log('\n📦 Vérification des dépendances Node.js...');
  const nodeModulesDirs = [
    path.join(__dirname, 'blockchain', 'node_modules'),
    path.join(__dirname, 'api-gateway', 'node_modules'),
    path.join(__dirname, 'frontend', 'node_modules')
  ];
  
  nodeModulesDirs.forEach(dir => {
    if (fs.existsSync(dir)) {
      console.log(`✅ ${path.basename(path.dirname(dir))}/node_modules: Installé`);
    } else {
      warnings.push(`Dépendances non installées dans ${path.basename(path.dirname(dir))}`);
      console.log(`⚠️  ${path.basename(path.dirname(dir))}/node_modules: Non installé`);
    }
  });
  
  // Vérifier les dépendances Python
  console.log('\n🐍 Vérification des dépendances Python...');
  const fraudDetectionDir = path.join(__dirname, 'fraud-detection');
  if (fs.existsSync(path.join(fraudDetectionDir, 'requirements.txt'))) {
    try {
      execSync('python -c "import flask"', { encoding: 'utf-8', stdio: 'ignore' });
      console.log('✅ Flask: Installé');
    } catch (e) {
      warnings.push('Flask n\'est pas installé');
      console.log('⚠️  Flask: Non installé (pip install -r fraud-detection/requirements.txt)');
    }
  }
  
  // Vérifier le contrat compilé
  console.log('\n⛓️  Vérification du smart contract...');
  const buildDir = path.join(__dirname, 'blockchain', 'build', 'contracts');
  if (fs.existsSync(path.join(buildDir, 'BankingContract.json'))) {
    console.log('✅ Contrat compilé: BankingContract.json trouvé');
  } else {
    warnings.push('Le contrat n\'a pas été compilé (truffle compile)');
    console.log('⚠️  Contrat: Non compilé (exécutez: cd blockchain && truffle compile)');
  }
  
  // Vérifier le modèle IA
  console.log('\n🤖 Vérification du modèle IA...');
  const modelPath = path.join(fraudDetectionDir, 'model', 'fraud_detection_model.pkl');
  if (fs.existsSync(modelPath)) {
    console.log('✅ Modèle IA: fraud_detection_model.pkl trouvé');
  } else {
    warnings.push('Le modèle IA n\'a pas été trouvé (sera utilisé un système de fallback)');
    console.log('⚠️  Modèle IA: Non trouvé (le service utilisera un système de fallback)');
  }
  
  // Résumé
  console.log('\n' + '='.repeat(50));
  if (errors.length === 0 && warnings.length === 0) {
    console.log('✅ Tout est configuré correctement!');
  } else {
    if (errors.length > 0) {
      console.log('\n❌ Erreurs:');
      errors.forEach(err => console.log(`   - ${err}`));
    }
    if (warnings.length > 0) {
      console.log('\n⚠️  Avertissements:');
      warnings.forEach(warn => console.log(`   - ${warn}`));
    }
  }
  console.log('='.repeat(50));
});

