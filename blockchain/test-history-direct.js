const Web3 = require('web3');
const BankingContract = require('./build/contracts/BankingContract.json');
const web3 = new Web3('http://127.0.0.1:7545');

const oldContractAddress = '0xf7a2d9BA7BDA4fDb8548D0e6203aEf985754e932';
const contract = new web3.eth.Contract(BankingContract.abi, oldContractAddress);

(async () => {
  try {
    console.log('📋 Test avec l\'ancien contrat (celui avec les transactions)...\n');
    
    // Récupérer les événements
    const events = await contract.getPastEvents('TransactionExecuted', {
      fromBlock: 0,
      toBlock: 'latest'
    });
    
    console.log(`✅ Événements trouvés: ${events.length}\n`);
    
    // Créer un mapping des adresses vers les IDs
    const newContractAddress = '0xDe1Ba22bFec3D3FbA33076Bd5D0A6c9Ce3cFDe02';
    const newContract = new web3.eth.Contract(BankingContract.abi, newContractAddress);
    
    const addressToAccountId = new Map();
    try {
      const accountIds = await newContract.methods.getAllAccountIds().call();
      for (const accId of accountIds) {
        const accountInfo = await newContract.methods.accounts(accId).call();
        if (accountInfo.exists) {
          addressToAccountId.set(accountInfo.owner.toLowerCase(), accId);
        }
      }
      console.log(`📋 Mapping créé: ${addressToAccountId.size} adresses mappées\n`);
    } catch (e) {
      console.log('⚠️ Impossible de créer le mapping\n');
    }
    
    // Simuler ce que fait le service pour ACC001
    const accountId = 'ACC001';
    const transactions = [];
    
    console.log(`🔍 Filtrage pour le compte: ${accountId}\n`);
    
    for (const event of events) {
      const txData = event.returnValues;
      let senderAcc = txData.senderAccount;
      let recipientAcc = txData.recipientAccount;
      
      // Les valeurs dans les événements sont des hash keccak256
      console.log(`Transaction ${txData.transactionId}:`);
      console.log(`  Hash sender: ${senderAcc}`);
      console.log(`  Hash recipient: ${recipientAcc}`);
      
      // Essayer de mapper (mais les hash ne peuvent pas être mappés)
      // Pour l'ancien contrat, on retourne toutes les transactions
      const shouldInclude = true; // Retourner toutes les transactions de l'ancien contrat
      
      if (shouldInclude) {
        let timestamp;
        try {
          const block = await web3.eth.getBlock(event.blockNumber);
          timestamp = new Date(parseInt(block.timestamp) * 1000).toISOString();
        } catch (e) {
          timestamp = new Date(parseInt(txData.timestamp) * 1000).toISOString();
        }
        
        transactions.push({
          transactionId: txData.transactionId,
          senderAccount: senderAcc.substring(0, 20) + '...', // Tronquer le hash
          recipientAccount: recipientAcc.substring(0, 20) + '...',
          amount: parseFloat(web3.utils.fromWei(txData.amount, 'ether')),
          timestamp: timestamp,
          status: 'COMPLETED'
        });
        console.log(`  ✅ Ajoutée à la liste`);
      }
      console.log('');
    }
    
    console.log(`\n📊 Résultat:`);
    console.log(`   Total transactions retournées: ${transactions.length}`);
    console.log(`\n   Première transaction:`);
    if (transactions.length > 0) {
      const tx = transactions[0];
      console.log(`   - ID: ${tx.transactionId}`);
      console.log(`   - De: ${tx.senderAccount}`);
      console.log(`   - Vers: ${tx.recipientAccount}`);
      console.log(`   - Montant: ${tx.amount} ETH`);
      console.log(`   - Date: ${tx.timestamp}`);
    }
    
  } catch (e) {
    console.error('❌ Erreur:', e.message);
    console.error(e.stack);
  }
})();
