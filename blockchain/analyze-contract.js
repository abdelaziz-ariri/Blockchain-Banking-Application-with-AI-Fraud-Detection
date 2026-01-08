const Web3 = require('web3');
const BankingContract = require('./build/contracts/BankingContract.json');
const web3 = new Web3('http://127.0.0.1:7545');
const networkId = 5777;
const deployedNetwork = BankingContract.networks[networkId];

if (!deployedNetwork) {
  console.log('❌ Contrat non déployé sur le réseau', networkId);
  process.exit(1);
}

const contract = new web3.eth.Contract(BankingContract.abi, deployedNetwork.address);

(async () => {
  try {
    console.log('📋 Analyse du contrat:', deployedNetwork.address);
    
    // Méthode 1: getTransactionCount
    const count1 = await contract.methods.getTransactionCount().call();
    console.log(`\n1. getTransactionCount(): ${count1}`);
    
    // Méthode 2: Récupérer depuis transactionIds directement
    try {
      const txIds = await contract.methods.transactionIds().call();
      console.log(`2. transactionIds.length: ${txIds ? txIds.length : 'N/A'}`);
      if (txIds && txIds.length > 0) {
        console.log('   IDs:', txIds);
      }
    } catch (e) {
      console.log(`2. transactionIds(): Erreur - ${e.message}`);
    }
    
    // Méthode 3: Événements
    const events = await contract.getPastEvents('TransactionExecuted', {
      fromBlock: 0,
      toBlock: 'latest'
    });
    console.log(`\n3. Événements TransactionExecuted: ${events.length}`);
    events.forEach((event, i) => {
      const tx = event.returnValues;
      console.log(`   ${i+1}. ${tx.transactionId}: ${tx.senderAccount} -> ${tx.recipientAccount} (${web3.utils.fromWei(tx.amount, 'ether')} ETH)`);
    });
    
  } catch (e) {
    console.error('❌ Erreur:', e.message);
    console.error(e.stack);
  }
})();
