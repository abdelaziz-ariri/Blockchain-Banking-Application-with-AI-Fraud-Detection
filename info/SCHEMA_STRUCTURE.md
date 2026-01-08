# Schéma de Structure du Projet - Vue Simplifiée

## 🎯 Vue d'Ensemble

```
┌─────────────────────────────────────────────────────────────────┐
│                    APPLICATION BANCAIRE BLOCKCHAIN              │
└─────────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
            ┌───────▼───────┐   ┌──────▼──────┐
            │   FRONTEND    │   │  BACKEND    │
            │    React      │   │   Services  │
            │   Port:3000   │   │             │
            └───────┬───────┘   └──────┬──────┘
                    │                  │
                    │   HTTP/REST      │
                    │                  │
            ┌───────▼──────────────────▼───────┐
            │      API GATEWAY                 │
            │    (Node.js/Express)             │
            │      Port: 3000                  │
            └───────┬──────────────────────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
        ▼           ▼           ▼
   ┌────────┐ ┌──────────┐ ┌─────────────┐
   │ SQLite │ │  Fraud   │ │ Blockchain  │
   │   DB   │ │Detection │ │  Service    │
   │        │ │  Flask   │ │  Web3.js    │
   │        │ │ Port:5K  │ │ Port:3001   │
   └────────┘ └────┬─────┘ └──────┬──────┘
                   │               │
                   │               │ Web3
                   │               │
                   │          ┌────▼──────┐
                   │          │  Ganache  │
                   │          │ Ethereum  │
                   │          │ Port:7545 │
                   │          └───────────┘
                   │
            ┌──────▼──────┐
            │   Modèle    │
            │      ML     │
            │  (pickle)   │
            └─────────────┘
```

## 📦 Structure des Dossiers

```
banking_blockchain/
│
├── 🎨 frontend/                    ← Interface utilisateur
│   ├── src/
│   │   ├── components/            ← Composants React
│   │   │   ├── Login.js           ← Connexion
│   │   │   ├── Dashboard.js       ← Tableau de bord
│   │   │   ├── Transfer.js        ← Transfert d'argent
│   │   │   ├── History.js         ← Historique
│   │   │   ├── Admin.js           ← Administration
│   │   │   └── Layout.js          ← Layout principal
│   │   ├── contexts/
│   │   │   └── AuthContext.js     ← Gestion auth
│   │   ├── App.js                 ← Routeur
│   │   └── index.js               ← Point d'entrée
│   └── package.json
│
├── 🔌 api-gateway/                ← API principale
│   ├── server.js                  ← Serveur Express
│   ├── database.js                ← Config SQLite
│   ├── database.sqlite            ← Base de données
│   └── package.json
│
├── ⛓️ blockchain/                 ← Service blockchain
│   ├── blockchain-service.js      ← Service Web3
│   ├── contracts/
│   │   └── BankingContract.sol    ← Smart contract
│   ├── migrations/                ← Migrations Truffle
│   ├── build/                     ← Contrats compilés
│   └── package.json
│
├── 🤖 fraud-detection/            ← Détection de fraude IA
│   ├── app.py                     ← Service Flask
│   ├── model/
│   │   └── fraud_detection_model.pkl
│   └── requirements.txt
│
└── 📄 Scripts de démarrage
    ├── start-all.js
    ├── start-app.js
    └── package.json
```

## 🔄 Flux de Données

### Transaction Normale

```
Utilisateur
    │
    ▼
Frontend (React)
    │ POST /api/transactions/transfer
    ▼
API Gateway
    │
    ├─▶ Vérification JWT
    │
    ├─▶ POST /predict
    ▼   │
Fraud Detection Service
    │ {is_fraud: false}
    ▼
API Gateway
    │ POST /api/blockchain/transactions
    ▼
Blockchain Service
    │ executeTransaction()
    ▼
Smart Contract (Ganache)
    │ ✓ Transaction validée
    ▼
Blockchain Service
    │ {success: true, hash: ...}
    ▼
API Gateway
    │ {success: true}
    ▼
Frontend
    │ Affiche confirmation
    ▼
Utilisateur
```

### Transaction Frauduleuse

```
Utilisateur
    │
    ▼
Frontend
    │
    ▼
API Gateway
    │
    ├─▶ POST /predict
    ▼   │
Fraud Detection Service
    │ {is_fraud: true, confidence: 0.95}
    ▼
API Gateway
    │ 403 Forbidden
    ▼
Frontend
    │ Affiche erreur
    ▼
Utilisateur
    ⚠️ Transaction bloquée
```

## 🗂️ Organisation des Fichiers Clés

### Frontend Components
```
components/
├── Login.js          → Authentification utilisateur
├── Dashboard.js      → Vue d'ensemble compte (solde, stats)
├── Transfer.js       → Formulaire de virement
├── History.js        → Liste des transactions
├── Admin.js          → Panel admin (comptes + blockchain)
└── Layout.js         → Navigation + header/footer
```

### API Routes
```
API Gateway (server.js)
├── /api/auth/login                    → Connexion
├── /api/accounts/balance              → Solde compte
├── /api/transactions/transfer         → Effectuer virement
├── /api/accounts/transactions         → Historique
├── /api/admin/accounts                → Liste comptes (admin)
├── /api/admin/blockchain              → Explorateur blockchain (admin)
└── /api/health                        → État des services
```

### Blockchain Endpoints
```
Blockchain Service
├── /api/blockchain/health             → État blockchain
├── /api/blockchain/accounts           → Liste comptes
├── /api/blockchain/accounts/:id/balance
├── /api/blockchain/accounts/:id/transactions
├── /api/blockchain/blocks             → Liste blocs (admin)
└── /api/blockchain/transactions       → Créer transaction
```

## 🔐 Rôles et Permissions

```
┌─────────────┐
│   USER      │  → Accès standard
├─────────────┤
│ - Dashboard │
│ - Transfer  │
│ - History   │
└─────────────┘

┌─────────────┐
│    ADMIN    │  → Accès complet
├─────────────┤
│ - Tout USER │
│ + Admin Panel │
│   ├─ Gestion comptes
│   └─ Explorateur blockchain
└─────────────┘
```

## 🚦 États et Services

```
Services Requis:
├── ✅ Ganache          (Blockchain locale)
├── ✅ Smart Contract   (Déployé via Truffle)
├── ✅ Blockchain API   (Port 3001)
├── ✅ Fraud Detection  (Port 5000)
├── ✅ API Gateway      (Port 3000)
└── ✅ Frontend         (Port 3000)

Ordre de démarrage:
1. Ganache
2. Truffle migrate
3. Fraud Detection (Flask)
4. Blockchain Service
5. API Gateway
6. Frontend
```

## 📊 Données Stockées

```
SQLite (api-gateway/)
└── users
    ├── Informations utilisateurs
    ├── Comptes (account_id)
    └── Rôles (user/admin)

Blockchain (Ganache)
└── Smart Contract
    ├── Accounts (structs)
    │   ├── accountId
    │   ├── owner (address)
    │   └── balance (wei)
    └── Transactions (structs)
        ├── transactionId
        ├── senderAccount
        ├── recipientAccount
        ├── amount
        └── timestamp
```

---

*Schéma simplifié - Voir ARCHITECTURE.md pour plus de détails*

