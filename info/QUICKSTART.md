# Guide de Démarrage Rapide

## 🚀 Démarrage en 5 étapes

### 1. Installer Ganache
- Téléchargez depuis: https://trufflesuite.com/ganache/
- Installez et lancez Ganache
- Créez un nouveau workspace (port par défaut: 7545)

### 2. Installer les dépendances

```bash
# Dépendances Node.js
npm run install-all

# Dépendances Python
cd fraud-detection
pip install -r requirements.txt
cd ..
```

### 3. Compiler et déployer le smart contract

```bash
cd blockchain
truffle compile
truffle migrate
cd ..
```

### 4. Vérifier la configuration

```bash
npm run check-setup
```

### 5. Démarrer l'application

**Option A - Automatique:**
```bash
npm start
```

Puis dans un **nouveau terminal**:
```bash
cd frontend
npm start
```

**Option B - Manuel (4 terminaux):**

Terminal 1:
```bash
cd fraud-detection
python app.py
```

Terminal 2:
```bash
cd blockchain
npm start
```

Terminal 3:
```bash
cd api-gateway
npm start
```

Terminal 4:
```bash
cd frontend
npm start
```

## 📝 Configuration du Modèle IA

Placez votre modèle entraîné dans:
```
fraud-detection/model/fraud_detection_model.pkl
```

Si le modèle n'est pas disponible, le service utilisera un système de fallback.

## ✅ Vérification

1. Ouvrez http://localhost:3000/api/health
2. Vous devriez voir tous les services en "OK"
3. Connectez-vous avec: `client1` / `password123`

## 🔧 Commandes Utiles

```bash
# Vérifier la configuration
npm run check-setup

# Compiler le contrat
npm run compile-contract

# Redéployer le contrat
npm run migrate-contract

# Démarrer un service spécifique
npm run start-blockchain
npm run start-api
npm run start-fraud
```

## ❓ Problèmes?

Consultez `SETUP.md` pour un guide détaillé ou `README.md` pour la documentation complète.

