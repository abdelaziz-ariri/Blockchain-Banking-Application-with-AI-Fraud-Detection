const Web3 = require('web3');
const BankingContract = require('./build/contracts/BankingContract.json');
const web3 = new Web3('http://127.0.0.1:7545');

const oldContractAddress = '0xf7a2d9BA7BDA4fDb8548D0e6203aEf985754e932';
const contract = new web3.eth.Contract(BankingContract.abi, oldContractAddress);

(async () => {
  try {
    console.log('📋 Ancien contrat:', oldContractAddress);
    
    // Récupérer TOUS les événements depuis le début
    console.log('\n🔍 Recherche de TOUS les événements TransactionExecuted...');
    const events = await contract.getPastEvents('TransactionExecuted', {
      fromBlock: 0,
      toBlock: 'latest'
    });
    
    console.log(`✅ Événements trouvés: ${events.length}\n`);
    
    if (events.length > 0) {
      events.forEach((event, i) => {
        const tx = event.returnValues;
        console.log(`${i+1}. ${tx.transactionId}:`);
        console.log(`   Sender: ${tx.senderAccount}`);
        console.log(`   Recipient: ${tx.recipientAccount}`);
        console.log(`   Amount: ${web3.utils.fromWei(tx.amount, 'ether')} ETH`);
        console.log(`   Block: ${event.blockNumber}`);
        console.log('');
      });
      
      // Test avec ACC001
      console.log('\n🔍 Transactions pour ACC001:');
      const acc001Txs = events.filter(e => 
        e.returnValues.senderAccount === 'ACC001' || 
        e.returnValues.recipientAccount === 'ACC001'
      );
      console.log(`   Total: ${acc001Txs.length}`);
      acc001Txs.forEach(tx => {
        console.log(`   - ${tx.returnValues.transactionId}`);
      });
    } else {
      console.log('❌ Aucun événement trouvé');
      console.log('   Vérifiez que les transactions ont bien émis des événements');
    }
  } catch (e) {
    console.error('❌ Erreur:', e.message);
    console.error(e.stack);
  }
})();
