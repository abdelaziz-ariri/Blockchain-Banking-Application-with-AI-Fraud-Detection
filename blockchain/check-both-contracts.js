const Web3 = require('web3');
const BankingContract = require('./build/contracts/BankingContract.json');
const web3 = new Web3('http://127.0.0.1:7545');
const networkId = 5777;

// Ancien contrat (celui avec les transactions)
const oldContractAddress = '0xf7a2d9BA7BDA4fDb8548D0e6203aEf985754e932';
// Nouveau contrat
const newContractAddress = '0xDe1Ba22bFec3D3FbA33076Bd5D0A6c9Ce3cFDe02';

console.log('🔍 Vérification des deux contrats...\n');

async function checkContract(address, name) {
  try {
    const contract = new web3.eth.Contract(BankingContract.abi, address);
    const count = await contract.methods.getTransactionCount().call();
    console.log(`${name}:`);
    console.log(`   Adresse: ${address}`);
    console.log(`   Transactions: ${count}`);
    
    if (count > 0) {
      console.log(`   ✅ Ce contrat a des transactions!`);
      for (let i = 0; i < Math.min(count, 3); i++) {
        try {
          const txId = await contract.methods.getTransactionIdByIndex(i).call();
          const tx = await contract.methods.getTransaction(txId).call();
          console.log(`      ${i+1}. ${txId}: ${tx[1]} -> ${tx[2]}`);
        } catch (e) {
          // Si getTransactionIdByIndex n'existe pas, essayer les événements
          console.log(`      (getTransactionIdByIndex non disponible)`);
        }
      }
    }
    console.log('');
    return { address, count };
  } catch (e) {
    console.log(`${name}: Erreur - ${e.message}\n`);
    return { address, count: 0 };
  }
}

(async () => {
  const old = await checkContract(oldContractAddress, 'Ancien contrat');
  const new_ = await checkContract(newContractAddress, 'Nouveau contrat');
  
  if (old.count > 0 && new_.count === 0) {
    console.log('💡 SOLUTION:');
    console.log('   Les transactions sont sur l\'ancien contrat.');
    console.log('   Le service doit utiliser l\'ancien contrat OU');
    console.log('   vous devez créer de nouvelles transactions sur le nouveau contrat.');
  }
})();
