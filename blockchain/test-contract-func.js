const Web3 = require('web3');
const BankingContract = require('./build/contracts/BankingContract.json');
const web3 = new Web3('http://127.0.0.1:7545');
const networkId = 5777;
const deployedNetwork = BankingContract.networks[networkId];

if (!deployedNetwork) {
  console.log('❌ Contrat non déployé');
  process.exit(1);
}

const contract = new web3.eth.Contract(BankingContract.abi, deployedNetwork.address);

(async () => {
  try {
    console.log('📋 Contrat:', deployedNetwork.address);
    
    // Vérifier si la fonction existe
    const hasFunction = contract.methods.getTransactionIdByIndex !== undefined;
    console.log('✅ Fonction getTransactionIdByIndex existe:', hasFunction);
    
    // Tester getTransactionCount
    const count = await contract.methods.getTransactionCount().call();
    console.log('📊 Nombre de transactions:', count);
    
    if (count > 0) {
      console.log('\n🔍 Récupération des transactions...');
      for (let i = 0; i < Math.min(count, 5); i++) {
        try {
          const txId = await contract.methods.getTransactionIdByIndex(i).call();
          const tx = await contract.methods.getTransaction(txId).call();
          console.log(`\n${i+1}. ${txId}:`);
          console.log(`   Sender: ${tx[1]}`);
          console.log(`   Recipient: ${tx[2]}`);
          console.log(`   Amount: ${web3.utils.fromWei(tx[3], 'ether')} ETH`);
        } catch (e) {
          console.log(`   Erreur transaction ${i}: ${e.message}`);
        }
      }
    } else {
      console.log('⚠️ Aucune transaction dans le contrat');
      console.log('   Les transactions visibles dans Ganache sont peut-être sur un autre contrat');
    }
  } catch (e) {
    console.error('❌ Erreur:', e.message);
  }
})();
