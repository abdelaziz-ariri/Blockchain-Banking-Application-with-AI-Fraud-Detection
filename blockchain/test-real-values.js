const Web3 = require('web3');
const BankingContract = require('./build/contracts/BankingContract.json');
const web3 = new Web3('http://127.0.0.1:7545');

const oldContractAddress = '0xf7a2d9BA7BDA4fDb8548D0e6203aEf985754e932';
const contract = new web3.eth.Contract(BankingContract.abi, oldContractAddress);

(async () => {
  try {
    console.log('📋 Test de récupération des transactions depuis le contrat...\n');
    
    // Récupérer les événements
    const events = await contract.getPastEvents('TransactionExecuted', {
      fromBlock: 0,
      toBlock: 'latest'
    });
    
    console.log(`Événements trouvés: ${events.length}\n`);
    
    // Pour chaque événement, récupérer les vraies valeurs depuis le contrat
    for (let i = 0; i < Math.min(events.length, 3); i++) {
      const event = events[i];
      const txId = event.returnValues.transactionId;
      
      console.log(`Transaction ${i+1}: ${txId}`);
      console.log(`   Hash depuis événement:`);
      console.log(`     Sender: ${event.returnValues.senderAccount}`);
      console.log(`     Recipient: ${event.returnValues.recipientAccount}`);
      
      // Récupérer les vraies valeurs depuis le contrat
      try {
        const txDetails = await contract.methods.getTransaction(txId).call();
        console.log(`   Vraies valeurs depuis contrat:`);
        console.log(`     Sender: ${txDetails[1]}`);
        console.log(`     Recipient: ${txDetails[2]}`);
        console.log(`     Amount: ${web3.utils.fromWei(txDetails[3], 'ether')} ETH`);
        console.log('');
      } catch (e) {
        console.log(`   ❌ Erreur: ${e.message}\n`);
      }
    }
  } catch (e) {
    console.error('❌ Erreur:', e.message);
  }
})();
