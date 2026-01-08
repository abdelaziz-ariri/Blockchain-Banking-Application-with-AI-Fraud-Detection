const crypto = require('crypto');

class Block {
  constructor(timestamp, transactions, previousHash = '') {
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.previousHash = previousHash;
    this.hash = this.calculateHash();
    this.nonce = 0;
  }
  calculateHash() {
    return crypto
      .createHash('sha256')
      .update(
        this.previousHash +
        this.timestamp +
        JSON.stringify(this.transactions) +
        this.nonce
      )
      .digest('hex');
  }
  mineBlock(difficulty) {
    while (
      this.hash.substring(0, difficulty) !==
      Array(difficulty + 1).join('0')
    ) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
    console.log(`Block mined: ${this.hash}`);
  }
}

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 2;
    this.pendingTransactions = [];
    this.accounts = new Map();
    this.transactionHistory = new Map();
    
    // Initialiser quelques comptes de test
    this.initializeTestAccounts();
  }

  createGenesisBlock() {
    return new Block(Date.now(), [], '0');
  }

  initializeTestAccounts() {
    this.accounts.set('ACC001', {
      accountId: 'ACC001',
      ownerId: 'USER001',
      balance: 10000.00,
      currency: 'EUR',
      createdAt: new Date().toISOString()
    });

    this.accounts.set('ACC002', {
      accountId: 'ACC002',
      ownerId: 'USER002',
      balance: 5000.00,
      currency: 'EUR',
      createdAt: new Date().toISOString()
    });

    this.accounts.set('ADMIN001', {
      accountId: 'ADMIN001',
      ownerId: 'ADMIN',
      balance: 100000.00,
      currency: 'EUR',
      createdAt: new Date().toISOString()
    });
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  createTransaction(transaction) {
    // Vérifier l'existence des comptes
    if (!this.accounts.has(transaction.senderAccount)) {
      throw new Error(`Compte expéditeur ${transaction.senderAccount} non trouvé`);
    }
    if (!this.accounts.has(transaction.recipientAccount)) {
      throw new Error(`Compte destinataire ${transaction.recipientAccount} non trouvé`);
    }

    const sender = this.accounts.get(transaction.senderAccount);
    const recipient = this.accounts.get(transaction.recipientAccount);

    // Vérifier le solde
    if (sender.balance < transaction.amount) {
      throw new Error(`Solde insuffisant: ${transaction.amount} requis, ${sender.balance} disponible`);
    }

    // Mettre à jour les soldes
    sender.balance -= transaction.amount;
    recipient.balance += transaction.amount;

    // Ajouter aux transactions en attente
    this.pendingTransactions.push(transaction);

    // Ajouter à l'historique
    this.addToTransactionHistory(transaction);

    console.log(`Transaction ${transaction.transactionId} créée: ${transaction.amount}€ de ${transaction.senderAccount} vers ${transaction.recipientAccount}`);
    
    return transaction;
  }

  addToTransactionHistory(transaction) {
    if (!this.transactionHistory.has(transaction.senderAccount)) {
      this.transactionHistory.set(transaction.senderAccount, []);
    }
    if (!this.transactionHistory.has(transaction.recipientAccount)) {
      this.transactionHistory.set(transaction.recipientAccount, []);
    }

    this.transactionHistory.get(transaction.senderAccount).push(transaction);
    this.transactionHistory.get(transaction.recipientAccount).push(transaction);
  }

  minePendingTransactions() {
    const block = new Block(Date.now(), this.pendingTransactions, this.getLatestBlock().hash);
    block.mineBlock(this.difficulty);

    this.chain.push(block);
    this.pendingTransactions = [];

    console.log('Transactions miniées avec succès!');
  }

  getBalance(accountId) {
    const account = this.accounts.get(accountId);
    if (!account) {
      throw new Error(`Compte ${accountId} non trouvé`);
    }
    return account.balance;
  }

  getTransactionHistory(accountId) {
    return this.transactionHistory.get(accountId) || [];
  }

  getAllAccounts() {
    return Array.from(this.accounts.values());
  }

  getAccount(accountId) {
    return this.accounts.get(accountId);
  }

  createAccount(accountData) {
    if (this.accounts.has(accountData.accountId)) {
      throw new Error(`Le compte ${accountData.accountId} existe déjà`);
    }

    this.accounts.set(accountData.accountId, {
      ...accountData,
      createdAt: new Date().toISOString()
    });

    return accountData;
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }
}

// Serveur Express pour l'API Blockchain
const express = require('express');
const bodyParser = require('body-parser');

const app = express();
const port = 3001;

app.use(bodyParser.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

const bancaireCoin = new Blockchain();

// Routes de l'API Blockchain
app.get('/api/blockchain/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    blocks: bancaireCoin.chain.length,
    accounts: bancaireCoin.accounts.size,
    isValid: bancaireCoin.isChainValid()
  });
});

app.get('/api/blockchain/accounts/:accountId/balance', (req, res) => {
  try {
    const balance = bancaireCoin.getBalance(req.params.accountId);
    res.json({ accountId: req.params.accountId, balance });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

app.post('/api/blockchain/transactions', (req, res) => {
  try {
    const { transactionId, senderAccount, recipientAccount, amount } = req.body;

    const transaction = {
      transactionId,
      senderAccount,
      recipientAccount,
      amount: parseFloat(amount),
      timestamp: new Date().toISOString(),
      status: 'COMPLETED',
      blockHash: 'pending'
    };

    const createdTransaction = bancaireCoin.createTransaction(transaction);
    
    // Miner immédiatement la transaction
    bancaireCoin.minePendingTransactions();
    
    // Mettre à jour le hash du bloc
    createdTransaction.blockHash = bancaireCoin.getLatestBlock().hash;

    res.json(createdTransaction);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/blockchain/accounts/:accountId/transactions', (req, res) => {
  try {
    const history = bancaireCoin.getTransactionHistory(req.params.accountId);
    res.json(history);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

app.get('/api/blockchain/accounts', (req, res) => {
  const accounts = bancaireCoin.getAllAccounts();
  res.json(accounts);
});
app.post('/api/blockchain/accounts', (req, res) => {
  try {
    const account = bancaireCoin.createAccount(req.body);
    res.json(account);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/blockchain/blocks', (req, res) => {
  res.json(bancaireCoin.chain);
});

app.listen(port, () => {
  console.log(`⛓️  Blockchain simulée démarrée sur le port ${port}`);
  console.log(`📊 État initial:`);
  console.log(`   - Blocs: ${bancaireCoin.chain.length}`);
  console.log(`   - Comptes: ${bancaireCoin.accounts.size}`);
  console.log(`   - Chaîne valide: ${bancaireCoin.isChainValid()}`);
  console.log(`\n📝 Comptes initiaux:`);
  console.log(`   - ACC001: 10,000.00 €`);
  console.log(`   - ACC002: 5,000.00 €`);
  console.log(`   - ADMIN001: 100,000.00 €`);
});