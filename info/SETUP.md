# Guide de Configuration Détaillé

## Étape 1: Installation de Ganache

1. Téléchargez Ganache depuis: https://trufflesuite.com/ganache/
2. Installez et lancez Ganache
3. Créez un nouveau workspace ou utilisez le workspace par défaut
4. Notez le port RPC Server (par défaut: 7545)
5. Notez les adresses de comptes générées (vous en aurez besoin)

## Étape 2: Configuration du Projet

### 2.1 Installer les dépendances Node.js

```bash
# À la racine du projet
npm run install-all
```

### 2.2 Installer Truffle

```bash
npm install -g truffle
```

Ou localement dans le dossier blockchain:
```bash
cd blockchain
npm install truffle --save-dev
```

### 2.3 Installer les dépendances Python

```bash
cd fraud-detection
pip install -r requirements.txt
```

## Étape 3: Déploiement du Smart Contract

### 3.1 Vérifier la configuration Truffle

Le fichier `blockchain/truffle-config.js` doit pointer vers Ganache:

```javascript
networks: {
  development: {
    host: "127.0.0.1",
    port: 7545,  // Port de Ganache
    network_id: "*"
  }
}
```

### 3.2 Compiler le contrat

```bash
cd blockchain
truffle compile
```

Cela génère le dossier `build/` avec les ABIs compilés.

### 3.3 Déployer le contrat

```bash
truffle migrate
```

**Important:** Notez l'adresse du contrat déployé. Elle sera affichée dans la console.

Si vous devez redéployer (reset):
```bash
truffle migrate --reset
```

## Étape 4: Configuration du Modèle IA

### 4.1 Placer votre modèle

Placez votre modèle de détection de fraude dans:
```
fraud-detection/model/fraud_detection_model.pkl
```

### 4.2 Adapter la fonction extract_features()

Dans `fraud-detection/app.py`, modifiez la fonction `extract_features()` pour correspondre aux caractéristiques de votre modèle.

Exemple si votre modèle attend:
- Montant
- Heure
- Jour de la semaine
- Nombre de transactions récentes
- Ratio montant/solde

```python
def extract_features(transaction_data):
    amount = float(transaction_data.get('amount', 0))
    now = datetime.now()
    hour = now.hour
    day_of_week = now.weekday()
    
    # Ajoutez vos autres caractéristiques ici
    recent_transactions = get_recent_transactions_count(transaction_data)
    balance_ratio = amount / get_sender_balance(transaction_data)
    
    features = np.array([[
        amount,
        hour,
        day_of_week,
        recent_transactions,
        balance_ratio,
        # ... autres caractéristiques
    ]])
    
    return features
```

## Étape 5: Vérification de la Configuration

### 5.1 Vérifier Ganache

- Ganache doit être démarré
- Au moins 3 comptes doivent être disponibles
- Le port doit être 7545 (ou modifier la config)

### 5.2 Vérifier le contrat déployé

```bash
cd blockchain
truffle console
```

Dans la console Truffle:
```javascript
const contract = await BankingContract.deployed()
const accountCount = await contract.getAccountCount()
console.log("Comptes:", accountCount.toString())
```

### 5.3 Tester le service de détection de fraude

```bash
cd fraud-detection
python app.py
```

Dans un autre terminal:
```bash
curl http://localhost:5000/health
```

Vous devriez voir:
```json
{
  "status": "OK",
  "model_loaded": true,
  "model_path": "..."
}
```

## Étape 6: Démarrage de l'Application

### Option A: Démarrage automatique

```bash
npm start
```

Puis dans un nouveau terminal:
```bash
cd frontend
npm start
```

### Option B: Démarrage manuel

**Terminal 1 - Détection de fraude:**
```bash
cd fraud-detection
python app.py
```

**Terminal 2 - Blockchain:**
```bash
cd blockchain
npm start
```

**Terminal 3 - API Gateway:**
```bash
cd api-gateway
npm start
```

**Terminal 4 - Frontend:**
```bash
cd frontend
npm start
```

## Vérification Finale

1. Ouvrez http://localhost:3000/api/health
2. Vous devriez voir:
   - Status: OK
   - Blockchain: connectée
   - Fraud Detection: service disponible

3. Connectez-vous au frontend avec:
   - Username: `client1`
   - Password: `password123`

4. Essayez de faire un transfert

## Problèmes Courants

### "Error: Contract not deployed"
- Vérifiez que `truffle migrate` a été exécuté
- Vérifiez que Ganache est démarré
- Vérifiez le network ID dans `truffle-config.js`

### "Error: Cannot connect to Ganache"
- Vérifiez que Ganache est démarré
- Vérifiez le port (7545 par défaut)
- Vérifiez l'URL dans `blockchain-service.js`

### "Model not found"
- Placez votre modèle dans `fraud-detection/model/fraud_detection_model.pkl`
- Ou le service utilisera un système de fallback

### "Module not found" (Python)
```bash
cd fraud-detection
pip install -r requirements.txt
```

### "Module not found" (Node.js)
```bash
npm run install-all
```

