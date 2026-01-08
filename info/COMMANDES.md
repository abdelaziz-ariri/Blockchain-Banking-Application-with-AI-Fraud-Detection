# Commandes pour Démarrer l'Application et Faire des Transactions

## 🚀 Démarrage de l'Application

### Étape 1: Démarrer Ganache (Manuellement)
1. Ouvrez l'application **Ganache** sur votre PC
2. Créez ou ouvrez un workspace
3. Assurez-vous que le port est **7545**

### Étape 2: Démarrer l'Application
```bash
npm start
```

Cette commande démarre automatiquement:
- ✅ Service de détection de fraude (Flask) - Port 5000
- ✅ Service blockchain (Web3.js) - Port 3001
- ✅ API Gateway - Port 3000
- ✅ Frontend React - Port 3000

### Étape 3: Accéder au Frontend
Ouvrez votre navigateur et allez sur:
```
http://localhost:3000
```

## 📝 Faire des Transactions depuis le Frontend

### 1. Se Connecter
- **URL**: http://localhost:3000
- **Comptes disponibles**:
  - **Client 1**: `client1` / `password123`
  - **Client 2**: `client2` / `password123`
  - **Admin**: `admin` / `admin123`

### 2. Consulter le Solde
- Une fois connecté, le solde s'affiche automatiquement sur le **Dashboard**
- Ou cliquez sur **"Dashboard"** dans le menu

### 3. Effectuer un Transfert
1. Cliquez sur **"Transfert"** dans le menu
2. Remplissez le formulaire:
   - **Compte destinataire**: Entrez l'ID du compte (ex: `ACC002`)
   - **Montant**: Entrez le montant à transférer (ex: `100`)
   - **Description**: (optionnel) Description de la transaction
3. Cliquez sur **"Effectuer le transfert"**

### 4. Vérification de la Transaction
- La transaction sera d'abord vérifiée par le **modèle IA de détection de fraude**
- Si la transaction est valide, elle sera envoyée à la **blockchain Ganache**
- Un message de confirmation s'affichera
- Vous serez redirigé vers l'historique

### 5. Consulter l'Historique
- Cliquez sur **"Historique"** dans le menu
- Toutes vos transactions s'affichent avec:
  - Date et heure
  - Montant
  - Compte destinataire/expéditeur
  - Statut (COMPLETED)
  - Hash du bloc blockchain

## 🔍 Vérification des Services

### Vérifier que tous les services sont actifs:
```bash
node check-services.js
```

### Vérifier les prérequis avant démarrage:
```bash
npm run pre-start
```

## 🛑 Arrêter l'Application

Appuyez sur **Ctrl+C** dans le terminal où vous avez lancé `npm start`

Pour arrêter tous les processus Node.js:
```bash
# Windows PowerShell
taskkill /F /IM node.exe
taskkill /F /IM python.exe
```

## 📊 Comptes de Test Disponibles

Dans Ganache, vous avez plusieurs comptes. Les comptes suivants sont initialisés dans le smart contract:

- **ACC001**: Compte du Client 1 (10,000 ETH initial)
- **ACC002**: Compte du Client 2 (5,000 ETH initial)
- **ADMIN001**: Compte Admin (100,000 ETH initial)

## ⚠️ Notes Importantes

1. **Ganache doit être démarré** avant de lancer `npm start`
2. Le **contrat doit être déployé** (fait automatiquement si vous avez exécuté `truffle migrate`)
3. Les transactions sont **vérifiées par l'IA** avant d'être envoyées à la blockchain
4. Les transactions sont **irréversibles** une fois confirmées sur la blockchain

## 🐛 En cas de Problème

### Service blockchain ne démarre pas:
```bash
cd blockchain
npm install
node blockchain-service.js
```

### Service de détection de fraude ne démarre pas:
```bash
cd fraud-detection
pip install -r requirements.txt
python app.py
```

### Frontend ne se charge pas:
```bash
cd frontend
npm install
npm start
```

