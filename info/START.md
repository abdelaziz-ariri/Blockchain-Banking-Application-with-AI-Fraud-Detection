# Guide de Démarrage Rapide

## ⚠️ Prérequis IMPORTANTS

Avant de démarrer l'application, assurez-vous que:

1. **Ganache est démarré** sur le port 7545
   - Téléchargez depuis: https://trufflesuite.com/ganache/
   - Lancez Ganache et créez un nouveau workspace

2. **Le contrat est compilé et déployé**
   ```bash
   cd blockchain
   truffle compile
   truffle migrate
   cd ..
   ```

## 🚀 Démarrage Automatique

Une fois Ganache démarré et le contrat déployé:

```bash
npm start
```

Cela démarre automatiquement:
- ✅ Service de détection de fraude (Flask) - Port 5000
- ✅ Service blockchain (Web3.js) - Port 3001
- ✅ API Gateway - Port 3000
- ✅ Frontend React - Port 3000 (ouvre automatiquement le navigateur)

## 📋 Démarrage Manuel (si nécessaire)

Si le démarrage automatique ne fonctionne pas, démarrez chaque service dans un terminal séparé:

**Terminal 1 - Détection de fraude:**
```bash
cd fraud-detection
python app.py
```

**Terminal 2 - Blockchain:**
```bash
cd blockchain
node blockchain-service.js
```

**Terminal 3 - API Gateway:**
```bash
cd api-gateway
node server.js
```

**Terminal 4 - Frontend:**
```bash
cd frontend
npm start
```

## ✅ Vérification

Une fois tous les services démarrés, vérifiez:

1. **Frontend:** http://localhost:3000
2. **API Health:** http://localhost:3000/api/health
3. **Blockchain:** http://localhost:3001/api/blockchain/health
4. **Détection IA:** http://localhost:5000/health

## 🔧 Résolution de Problèmes

### Erreur: "Ganache non connecté"
- Vérifiez que Ganache est démarré
- Vérifiez le port (7545 par défaut)
- Vérifiez l'URL dans `blockchain/blockchain-service.js`

### Erreur: "Contrat non déployé"
```bash
cd blockchain
truffle migrate
```

### Erreur: "Python not found"
- Installez Python 3.8+
- Ou utilisez `python3` au lieu de `python`

### Erreur: "Module not found"
```bash
# Dépendances Node.js
npm run install-all

# Dépendances Python
cd fraud-detection
pip install -r requirements.txt
```

## 📝 Comptes de Test

- **Client 1:** `client1` / `password123`
- **Client 2:** `client2` / `password123`
- **Admin:** `admin` / `admin123`

## 🛑 Arrêt des Services

Appuyez sur `Ctrl+C` dans le terminal où vous avez lancé `npm start`.

Pour arrêter manuellement, fermez chaque terminal ou utilisez:
```bash
# Windows
taskkill /F /IM node.exe
taskkill /F /IM python.exe
```

