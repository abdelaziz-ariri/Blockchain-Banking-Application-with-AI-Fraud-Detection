const Web3 = require('web3');
const BankingContract = require('./build/contracts/BankingContract.json');
const web3 = new Web3('http://127.0.0.1:7545');
const networkId = 5777;
const deployedNetwork = BankingContract.networks[networkId];
const contract = new web3.eth.Contract(BankingContract.abi, deployedNetwork.address);

(async () => {
  try {
    const count = await contract.methods.getTransactionCount().call();
    console.log(`Total transactions: ${count}`);
    
    for (let i = 0; i < count; i++) {
      const txId = await contract.methods.getTransactionIdByIndex(i).call();
      const tx = await contract.methods.getTransaction(txId).call();
      console.log(`\nTransaction ${i}:`);
      console.log(`  ID: ${tx[0]}`);
      console.log(`  Sender: ${tx[1]}`);
      console.log(`  Recipient: ${tx[2]}`);
      console.log(`  Amount: ${web3.utils.fromWei(tx[3], 'ether')} ETH`);
    }
  } catch (e) {
    console.error('Error:', e.message);
  }
})();
