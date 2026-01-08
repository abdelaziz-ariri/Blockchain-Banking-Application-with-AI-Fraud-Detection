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
    console.log('📋 Network ID:', networkId);
    
    // Récupérer le bloc de déploiement
    let fromBlock = 0;
    try {
      if (deployedNetwork.transactionHash) {
        const tx = await web3.eth.getTransaction(deployedNetwork.transactionHash);
        fromBlock = tx.blockNumber;
        console.log(`📋 Bloc de déploiement: ${fromBlock}`);
      }
    } catch (e) {
      console.log('⚠️ Impossible de trouver le bloc de déploiement, recherche depuis 0');
    }
    
    // Récupérer tous les événements
    console.log(`\n🔍 Recherche des événements depuis le bloc ${fromBlock}...`);
    const events = await contract.getPastEvents('TransactionExecuted', {
      fromBlock: fromBlock,
      toBlock: 'latest'
    });
    
    console.log(`\n✅ Événements trouvés: ${events.length}`);
    
    events.forEach((event, i) => {
      const tx = event.returnValues;
      console.log(`\n${i+1}. Transaction ${tx.transactionId}:`);
      console.log(`   Sender: ${tx.senderAccount}`);
      console.log(`   Recipient: ${tx.recipientAccount}`);
      console.log(`   Amount: ${web3.utils.fromWei(tx.amount, 'ether')} ETH`);
      console.log(`   Block: ${event.blockNumber}`);
      console.log(`   TX Hash: ${event.transactionHash}`);
    });
    
    // Test avec un compte spécifique
    console.log(`\n🔍 Test avec ACC001:`);
    const acc001Txs = events.filter(e => 
      e.returnValues.senderAccount === 'ACC001' || 
      e.returnValues.recipientAccount === 'ACC001'
    );
    console.log(`   Transactions pour ACC001: ${acc001Txs.length}`);
    
  } catch (e) {
    console.error('❌ Erreur:', e.message);
    console.error(e.stack);
  }
})();
