const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const axios = require('axios');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'votre_secret_jwt_super_securise';
const BLOCKCHAIN_API = 'http://localhost:3001/api/blockchain';
const FRAUD_DETECTION_API = 'http://localhost:5000';

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Middleware d'authentification
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token d\'accès requis' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token invalide' });
    }
    req.user = user;
    next();
  });
};

// Routes d'authentification
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  db.get(
    'SELECT * FROM users WHERE username = ?',
    [username],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Erreur de base de données' });
      }

      if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({ error: 'Identifiants invalides' });
      }

      const token = jwt.sign(
        { 
          id: user.id, 
          username: user.username, 
          accountId: user.account_id,
          name: user.name,
          role: user.role
        }, 
        JWT_SECRET, 
        { expiresIn: '24h' }
      );

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          accountId: user.account_id,
          rib: user.rib,
          role: user.role
        }
      });
    }
  );
});

// Routes bancaires
app.get('/api/accounts/balance', authenticateToken, async (req, res) => {
  try {
    const response = await axios.get(
      `${BLOCKCHAIN_API}/accounts/${req.user.accountId}/balance`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ 
      error: error.response?.data?.error || 'Erreur de récupération du solde' 
    });
  }
});

app.post('/api/transactions/transfer', authenticateToken, async (req, res) => {
  try {
    const { recipientAccountId, amount, description } = req.body;
    
    if (!recipientAccountId || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Données de transfert invalides' });
    }

    const transactionId = `TX${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
    
    // Préparer les données de transaction pour la détection de fraude
    const transactionData = {
      transactionId,
      senderAccount: req.user.accountId,
      recipientAccount: recipientAccountId,
      amount: parseFloat(amount),
      description: description || ''
    };

    // Étape 1: Vérification de fraude avec le modèle IA
    console.log(`🔍 Vérification de fraude pour la transaction ${transactionId}...`);
    let fraudCheck;
    try {
      const fraudResponse = await axios.post(`${FRAUD_DETECTION_API}/predict`, transactionData, {
        timeout: 5000 // 5 secondes de timeout
      });
      fraudCheck = fraudResponse.data;
      
      if (fraudCheck.success && fraudCheck.prediction.is_fraud) {
        console.log(`⚠️  Transaction ${transactionId} détectée comme frauduleuse!`);
        return res.status(403).json({ 
          success: false,
          error: 'Transaction rejetée: détection de fraude',
          fraudDetails: {
            is_fraud: true,
            confidence: fraudCheck.prediction.confidence,
            reason: fraudCheck.prediction.reason
          }
        });
      }
      
      console.log(`✅ Transaction ${transactionId} validée par le modèle IA`);
    } catch (fraudError) {
      console.error('❌ Erreur lors de la vérification de fraude:', fraudError.message);
      // En cas d'erreur du service de détection, on peut soit:
      // Option 1: Rejeter la transaction (plus sécurisé)
      // return res.status(503).json({ error: 'Service de détection de fraude indisponible' });
      
      // Option 2: Continuer avec un avertissement (pour le développement)
      console.warn('⚠️  Service de détection de fraude indisponible, continuation de la transaction...');
    }

    // Étape 2: Si la transaction n'est pas frauduleuse, l'envoyer à la blockchain
    console.log(`⛓️  Envoi de la transaction ${transactionId} à la blockchain...`);
    const response = await axios.post(`${BLOCKCHAIN_API}/transactions`, transactionData);

    res.json({ 
      success: true,
      transactionId,
      message: 'Transfert effectué avec succès',
      fraudCheck: fraudCheck?.prediction || null,
      data: response.data
    });
  } catch (error) {
    console.error('Erreur lors du transfert:', error.message);
    res.status(500).json({ 
      error: error.response?.data?.error || 'Erreur lors du transfert' 
    });
  }
});

app.get('/api/accounts/transactions', authenticateToken, async (req, res) => {
  try {
    const response = await axios.get(
      `${BLOCKCHAIN_API}/accounts/${req.user.accountId}/transactions`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ 
      error: error.response?.data?.error || 'Erreur de récupération de l\'historique' 
    });
  }
});

// Routes d'administration
app.get('/api/admin/accounts', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const response = await axios.get(`${BLOCKCHAIN_API}/accounts`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ 
      error: error.response?.data?.error || 'Erreur d\'administration' 
    });
  }
});

app.get('/api/admin/blockchain', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const response = await axios.get(`${BLOCKCHAIN_API}/blocks`);
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ 
      error: error.response?.data?.error || 'Erreur de récupération de la blockchain' 
    });
  }
});

// Route de santé
app.get('/api/health', async (req, res) => {
  try {
    const blockchainHealth = await axios.get(`${BLOCKCHAIN_API}/health`);
    
    // Vérifier aussi le service de détection de fraude
    let fraudDetectionHealth = { status: 'UNKNOWN' };
    try {
      const fraudResponse = await axios.get(`${FRAUD_DETECTION_API}/health`, { timeout: 2000 });
      fraudDetectionHealth = fraudResponse.data;
    } catch (fraudError) {
      fraudDetectionHealth = { 
        status: 'ERROR', 
        error: 'Service de détection de fraude indisponible' 
      };
    }
    
    res.json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      service: 'Bancaire Blockchain API',
      blockchain: blockchainHealth.data,
      fraudDetection: fraudDetectionHealth
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'ERROR',
      error: 'Blockchain non disponible',
      details: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 API Gateway démarrée sur le port ${PORT}`);
  console.log(`📊 Endpoints disponibles:`);
  console.log(`   POST /api/auth/login`);
  console.log(`   GET  /api/accounts/balance`);
  console.log(`   POST /api/transactions/transfer`);
  console.log(`   GET  /api/accounts/transactions`);
  console.log(`   GET  /api/admin/accounts (admin)`);
  console.log(`   GET  /api/admin/blockchain (admin)`);
});