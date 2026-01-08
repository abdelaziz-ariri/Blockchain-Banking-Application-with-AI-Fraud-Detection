const express = require("express");
const Web3 = require("web3");
const BankingContract = require("./build/contracts/BankingContract.json");

const app = express();
const PORT = 3001;

/* =======================
   MIDDLEWARE
======================= */
app.use(express.json());
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  next();
});

/* =======================
   WEB3 + CONTRACT
======================= */
const web3 = new Web3("http://127.0.0.1:7545");

let accounts = [];
let contractInstance;
let contractAddress;
let networkId;

/* =======================
   INIT CONTRACT
======================= */
async function initBlockchain() {
  try {
    await web3.eth.getBlockNumber();
    console.log("✅ Ganache connecté");

    accounts = await web3.eth.getAccounts();
    if (!accounts.length) throw new Error("Aucun compte Ganache trouvé");

    networkId = await web3.eth.net.getId();
    const deployedNetwork = BankingContract.networks[networkId];

    if (!deployedNetwork)
      throw new Error("Contrat non déployé sur ce réseau");

    contractAddress = deployedNetwork.address;
    contractInstance = new web3.eth.Contract(
      BankingContract.abi,
      contractAddress
    );

    console.log("✅ Contrat connecté :", contractAddress);
    await initTestAccounts();
  } catch (err) {
    console.error("❌ INIT ERROR:", err.message);
    throw err;
  }
}

/* =======================
   INIT TEST ACCOUNTS
======================= */
async function initTestAccounts() {
  const count = await contractInstance.methods.getAccountCount().call();

  if (parseInt(count) !== 0) {
    console.log("ℹ️ Comptes déjà existants");
    return;
  }

  console.log("🧪 Création comptes de test...");

  await contractInstance.methods
    .createAccount("ADMIN", accounts[0], web3.utils.toWei("100000", "ether"))
    .send({ from: accounts[0], gas: 300000 });

  await contractInstance.methods
    .createAccount("ACC001", accounts[1], web3.utils.toWei("10000", "ether"))
    .send({ from: accounts[0], gas: 300000 });

  await contractInstance.methods
    .createAccount("ACC002", accounts[2], web3.utils.toWei("5000", "ether"))
    .send({ from: accounts[0], gas: 300000 });

  console.log("✅ Comptes créés");
}

/* =======================
   HEALTH CHECK
======================= */
app.get("/api/blockchain/health", async (_, res) => {
  try {
    res.json({
      status: "OK",
      networkId,
      contractAddress,
      blocks: await web3.eth.getBlockNumber(),
      accounts: await contractInstance.methods.getAccountCount().call(),
      transactions: await contractInstance.methods.getTransactionCount().call(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =======================
   GET ALL ACCOUNTS
======================= */
app.get("/api/blockchain/accounts", async (_, res) => {
  try {
    const ids = await contractInstance.methods.getAllAccountIds().call();
    const result = [];

    for (const id of ids) {
      const acc = await contractInstance.methods.accounts(id).call();
      result.push({
        accountId: acc.accountId,
        owner: acc.owner,
        balance: parseFloat(web3.utils.fromWei(acc.balance, "ether")),
      });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =======================
   GET BALANCE
======================= */
app.get("/api/blockchain/accounts/:id/balance", async (req, res) => {
  try {
    const balance = await contractInstance.methods
      .getBalance(req.params.id)
      .call();

    res.json({
      accountId: req.params.id,
      balance: parseFloat(web3.utils.fromWei(balance, "ether")),
    });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

/* =======================
   CREATE ACCOUNT
======================= */
app.post("/api/blockchain/accounts", async (req, res) => {
  const { accountId, owner, initialBalance } = req.body;

  if (!accountId || !owner)
    return res.status(400).json({ error: "Données manquantes" });

  try {
    const balanceWei = web3.utils.toWei(
      (initialBalance || 0).toString(),
      "ether"
    );

    await contractInstance.methods
      .createAccount(accountId, owner, balanceWei)
      .send({ from: accounts[0], gas: 300000 });

    res.json({ message: "Compte créé", accountId });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/* =======================
   EXECUTE TRANSACTION
======================= */
app.post("/api/blockchain/transactions", async (req, res) => {
  const { transactionId, senderAccount, recipientAccount, amount } = req.body;

  if (!transactionId || !senderAccount || !recipientAccount || !amount)
    return res.status(400).json({ error: "Données incomplètes" });

  try {
    const sender = await contractInstance.methods
      .accounts(senderAccount)
      .call();

    const receipt = await contractInstance.methods
      .executeTransaction(
        transactionId,
        senderAccount,
        recipientAccount,
        web3.utils.toWei(amount.toString(), "ether")
      )
      .send({ from: sender.owner, gas: 300000 });

    res.json({
      status: "COMPLETED",
      txHash: receipt.transactionHash,
      blockNumber: receipt.blockNumber,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/* =======================
   TRANSACTION HISTORY
======================= */
app.get("/api/blockchain/accounts/:id/transactions", async (req, res) => {
  try {
    const txCount = await contractInstance.methods
      .getTransactionCount()
      .call();

    const list = [];

    for (let i = 0; i < txCount; i++) {
      const txId = await contractInstance.methods
        .getTransactionIdByIndex(i)
        .call();

      const tx = await contractInstance.methods.getTransaction(txId).call();

      if (tx[1] === req.params.id || tx[2] === req.params.id) {
        list.push({
          transactionId: tx[0],
          sender: tx[1],
          recipient: tx[2],
          amount: parseFloat(web3.utils.fromWei(tx[3], "ether")),
          timestamp: new Date(tx[4] * 1000).toISOString(),
        });
      }
    }

    res.json(list.reverse());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
/* =======================
   GET ALL BLOCKS
======================= */
app.get("/api/blockchain/blocks", async (_, res) => {
  try {
    const latestBlockNumber = await web3.eth.getBlockNumber();
    const blocks = [];

    // Boucle pour récupérer tous les blocs
    for (let i = 0; i <= latestBlockNumber; i++) {
      const block = await web3.eth.getBlock(i, true); // true = inclut transactions
      blocks.push({
        number: block.number,
        hash: block.hash,
        parentHash: block.parentHash,
        timestamp: new Date(block.timestamp * 1000).toISOString(),
        transactions: block.transactions.map((tx) => ({
          hash: tx.hash,
          from: tx.from,
          to: tx.to,
          value: parseFloat(web3.utils.fromWei(tx.value, "ether")),
        })),
      });
    }

    res.json(blocks.reverse()); // les blocs les plus récents en premier
  } catch (err) {
    console.error("❌ Erreur récupération blocs :", err.message);
    res.status(500).json({ error: err.message });
  }
});


/* =======================

   START SERVER
======================= */
(async () => {
  try {
    await initBlockchain();
    app.listen(PORT, () =>
      console.log(`🚀 Blockchain API running on port ${PORT}`)
    );
  } catch {
    app.listen(PORT, () =>
      console.log(`⚠️ API lancée mais blockchain non connectée`)
    );
  }
})();
