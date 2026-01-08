# Architecture du Projet - Application Bancaire Blockchain

## 📐 Schéma d'Architecture Globale

```mermaid
graph TB
    subgraph "Client"
        Browser[🌐 Navigateur Web<br/>React Frontend<br/>Port: 3000]
    end

    subgraph "API Gateway"
        Gateway[⚙️ API Gateway<br/>Node.js/Express<br/>Port: 3000]
        DB[(💾 SQLite<br/>Base de données<br/>Utilisateurs)]
        Gateway --> DB
    end

    subgraph "Services Backend"
        FraudService[🤖 Détection de Fraude<br/>Flask/Python<br/>Port: 5000]
        BlockchainService[⛓️ Blockchain Service<br/>Node.js/Web3.js<br/>Port: 3001]
    end

    subgraph "Blockchain"
        Ganache[🔷 Ganache<br/>Blockchain Ethereum<br/>Local<br/>Port: 7545]
        Contract[📜 Smart Contract<br/>BankingContract.sol<br/>Solidity]
    end

    Browser -->|HTTP Requests| Gateway
    Gateway -->|Vérification| FraudService
    Gateway -->|Transactions| BlockchainService
    BlockchainService -->|Web3 Calls| Contract
    Contract -->|Deployed on| Ganache
    FraudService -.->|Analyse IA| Gateway
    BlockchainService -.->|Résultats| Gateway
    Gateway -.->|Réponse| Browser

    style Browser fill:#61dafb
    style Gateway fill:#339933
    style FraudService fill:#ff6b6b
    style BlockchainService fill:#627eea
    style Ganache fill:#e2761b
    style Contract fill:#363636
    style DB fill:#003b57
```

## 🔄 Flux de Transaction

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant F as Frontend (React)
    participant G as API Gateway
    participant FD as Détection Fraude (Flask)
    participant BC as Blockchain Service
    participant SC as Smart Contract (Ganache)

    U->>F: Initie transaction
    F->>G: POST /api/transactions/transfer
    G->>G: Authentification JWT
    G->>FD: POST /predict (analyse)
    
    alt Fraude détectée
        FD-->>G: is_fraud: true
        G-->>F: 403 Transaction rejetée
        F-->>U: Erreur affichée
    else Transaction valide
        FD-->>G: is_fraud: false
        G->>BC: POST /api/blockchain/transactions
        BC->>SC: executeTransaction()
        SC->>SC: Vérification solde
        SC->>SC: Transfert de fonds
        SC->>SC: Enregistrement transaction
        SC-->>BC: Receipt (hash, blockNumber)
        BC-->>G: Transaction réussie
        G-->>F: Succès avec détails
        F-->>U: Confirmation affichée
    end
```

## 📁 Structure Détaillée du Projet

```
banking_blockchain/
│
├── 📂 frontend/                          # Application React Frontend
│   ├── public/
│   │   └── index.html                    # Point d'entrée HTML
│   ├── src/
│   │   ├── index.js                      # Point d'entrée React
│   │   ├── App.js                        # Routeur principal
│   │   ├── contexts/
│   │   │   └── AuthContext.js            # Context d'authentification
│   │   └── components/
│   │       ├── Login.js                  # Page de connexion
│   │       ├── Dashboard.js              # Tableau de bord utilisateur
│   │       ├── Transfer.js               # Formulaire de transfert
│   │       ├── History.js                # Historique des transactions
│   │       ├── Admin.js                  # Panel administrateur
│   │       └── Layout.js                 # Layout principal avec navigation
│   ├── package.json
│   └── node_modules/
│
├── 📂 api-gateway/                       # API Gateway (Backend Principal)
│   ├── server.js                         # Serveur Express principal
│   ├── database.js                       # Configuration SQLite
│   ├── database.sqlite                   # Base de données SQLite
│   ├── package.json
│   └── node_modules/
│
├── 📂 blockchain/                        # Service Blockchain
│   ├── blockchain-service.js             # Service Web3.js (Port 3001)
│   ├── contracts/
│   │   ├── BankingContract.sol           # Smart Contract principal
│   │   └── Migrations.sol                # Contrat de migration Truffle
│   ├── migrations/
│   │   ├── 1_initial_migration.js        # Migration initiale
│   │   └── 2_deploy_banking.js           # Déploiement BankingContract
│   ├── build/
│   │   └── contracts/
│   │       ├── BankingContract.json      # ABI + Bytecode compilé
│   │       └── Migrations.json
│   ├── truffle-config.js                 # Configuration Truffle
│   ├── package.json
│   └── [fichiers de test]
│
├── 📂 fraud-detection/                   # Service de Détection de Fraude IA
│   ├── app.py                            # Application Flask (Port 5000)
│   ├── model/
│   │   └── fraud_detection_model.pkl     # Modèle ML (scikit-learn)
│   ├── requirements.txt                  # Dépendances Python
│   └── README.md
│
├── 📄 start-all.js                       # Script de démarrage automatique
├── 📄 start-app.js                       # Script de démarrage alternatif
├── 📄 package.json                       # Configuration npm principale
├── 📄 README.md                          # Documentation principale
└── 📄 ARCHITECTURE.md                    # Ce fichier
```

## 🏗️ Architecture des Composants

### 1. Frontend (React)

```
Frontend React
├── AuthContext (Provider)
│   └── Gestion de l'état d'authentification
│
├── Routes (React Router)
│   ├── /login → Login.js
│   ├── /dashboard → Dashboard.js
│   ├── /transfer → Transfer.js
│   ├── /history → History.js
│   └── /admin → Admin.js (admin only)
│
└── Components
    ├── Layout.js → Navigation + Header
    ├── Login.js → Authentification
    ├── Dashboard.js → Vue d'ensemble du compte
    ├── Transfer.js → Formulaire de transfert
    ├── History.js → Historique des transactions
    └── Admin.js → Panel admin (comptes + blockchain)
```

### 2. API Gateway (Node.js/Express)

```
API Gateway (server.js)
│
├── Middleware
│   ├── CORS
│   ├── Body Parser
│   └── authenticateToken (JWT)
│
├── Routes Publiques
│   └── POST /api/auth/login
│
├── Routes Authentifiées
│   ├── GET /api/accounts/balance
│   ├── POST /api/transactions/transfer
│   └── GET /api/accounts/transactions
│
├── Routes Admin
│   ├── GET /api/admin/accounts
│   └── GET /api/admin/blockchain
│
└── Route Santé
    └── GET /api/health
```

### 3. Blockchain Service (Web3.js)

```
Blockchain Service (blockchain-service.js)
│
├── Initialisation
│   ├── Connexion Web3 → Ganache (127.0.0.1:7545)
│   ├── Chargement du contrat BankingContract
│   └── Création comptes de test
│
├── Endpoints
│   ├── GET /api/blockchain/health
│   ├── GET /api/blockchain/accounts
│   ├── GET /api/blockchain/accounts/:id/balance
│   ├── GET /api/blockchain/accounts/:id/transactions
│   ├── GET /api/blockchain/blocks (admin)
│   └── POST /api/blockchain/transactions
│
└── Interactions Smart Contract
    ├── createAccount()
    ├── executeTransaction()
    ├── getBalance()
    ├── getTransaction()
    └── getPastEvents()
```

### 4. Smart Contract (Solidity)

```
BankingContract.sol
│
├── Structures
│   ├── Account
│   │   ├── accountId (string)
│   │   ├── owner (address)
│   │   ├── balance (uint256)
│   │   └── exists (bool)
│   └── Transaction
│       ├── transactionId (string)
│       ├── senderAccount (string)
│       ├── recipientAccount (string)
│       ├── amount (uint256)
│       ├── timestamp (uint256)
│       └── exists (bool)
│
├── Mappings
│   ├── accounts (accountId → Account)
│   ├── transactions (transactionId → Transaction)
│   ├── addressToAccountId (address → accountId)
│   ├── accountIds[] (liste)
│   └── transactionIds[] (liste)
│
├── Fonctions Publiques
│   ├── createAccount()
│   ├── executeTransaction()
│   ├── getBalance()
│   ├── getTransaction()
│   └── getAllAccountIds()
│
└── Events
    ├── AccountCreated
    └── TransactionExecuted
```

### 5. Service de Détection de Fraude (Flask/Python)

```
Fraud Detection Service (app.py)
│
├── Initialisation
│   └── Chargement du modèle ML (fraud_detection_model.pkl)
│
├── Endpoints
│   ├── GET /health
│   └── POST /predict
│
└── Fonctions
    ├── load_model() → Charge le modèle pickle
    ├── extract_features() → Extrait caractéristiques transaction
    └── predict_fraud() → Prédiction avec le modèle
```

## 🔐 Flux d'Authentification

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant F as Frontend
    participant G as API Gateway
    participant DB as SQLite

    U->>F: Saisit identifiants
    F->>G: POST /api/auth/login
    G->>DB: Vérification username/password
    DB-->>G: User data
    G->>G: Génération JWT token
    G-->>F: {token, user}
    F->>F: Stockage token (localStorage)
    F->>F: Redirection vers /dashboard
    Note over F: Token inclus dans Authorization header
    F->>G: Requêtes avec Bearer token
    G->>G: Vérification JWT
    G-->>F: Réponse autorisée
```

## 📊 Base de Données

### SQLite (api-gateway/database.sqlite)

```
Table: users
├── id (INTEGER PRIMARY KEY)
├── username (TEXT UNIQUE)
├── password (TEXT) → Hash bcrypt
├── name (TEXT)
├── account_id (TEXT)
├── rib (TEXT)
└── role (TEXT) → 'user' ou 'admin'
```

### Blockchain (Ganache)

```
Storage Smart Contract:
├── accounts (mapping)
│   └── accountId → Account struct
├── transactions (mapping)
│   └── transactionId → Transaction struct
└── Arrays
    ├── accountIds[]
    └── transactionIds[]
```

## 🌐 Ports et Endpoints

| Service | Port | Endpoints Principaux |
|---------|------|---------------------|
| **Frontend** | 3000 | Interface utilisateur React |
| **API Gateway** | 3000 | `/api/*` |
| **Blockchain Service** | 3001 | `/api/blockchain/*` |
| **Fraud Detection** | 5000 | `/predict`, `/health` |
| **Ganache** | 7545 | RPC Ethereum |

## 🔄 Dépendances entre Services

```
┌─────────────┐
│  Frontend   │
└──────┬──────┘
       │ HTTP REST
       ▼
┌─────────────┐     ┌──────────────────┐
│ API Gateway │────▶│  SQLite (Users)  │
└──────┬──────┘     └──────────────────┘
       │
       ├─────────────────┐
       │                 │
       ▼                 ▼
┌─────────────┐   ┌─────────────┐
│   Fraud     │   │ Blockchain  │
│ Detection   │   │   Service   │
│  (Flask)    │   └──────┬──────┘
└─────────────┘          │ Web3.js
                         ▼
                   ┌─────────────┐
                   │   Ganache   │
                   │ (Ethereum)  │
                   └─────────────┘
```

## 🚀 Processus de Démarrage

1. **Ganache** → Démarrer la blockchain locale
2. **Truffle Migrate** → Déployer le smart contract
3. **Fraud Detection** → Démarrer Flask (port 5000)
4. **Blockchain Service** → Démarrer Web3 service (port 3001)
5. **API Gateway** → Démarrer Express (port 3000)
6. **Frontend** → Démarrer React dev server (port 3000)

> **Note:** Utiliser `npm start` ou `node start-all.js` pour démarrer automatiquement les services backend.

## 🔒 Sécurité

- **JWT** pour l'authentification
- **bcrypt** pour le hachage des mots de passe
- **CORS** configuré pour les requêtes cross-origin
- **Middleware d'authentification** sur toutes les routes protégées
- **Validation des transactions** par le smart contract
- **Détection de fraude** avant validation blockchain

## 📝 Technologies Utilisées

| Composant | Technologies |
|-----------|--------------|
| **Frontend** | React, React Router, TailwindCSS |
| **Backend** | Node.js, Express.js |
| **Blockchain** | Solidity, Web3.js, Truffle, Ganache |
| **IA/ML** | Python, Flask, scikit-learn |
| **Base de données** | SQLite |
| **Authentification** | JWT, bcrypt |

---

*Document généré pour le projet Banking Blockchain*

