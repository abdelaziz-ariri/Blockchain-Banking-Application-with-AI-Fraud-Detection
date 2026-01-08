# Guide de Démarrage Simple

## 📋 Étapes pour démarrer l'application

### 1. Démarrer Ganache (Manuellement)
✅ **Vous avez déjà installé Ganache !**

1. Ouvrez l'application **Ganache** sur votre PC
2. Créez un nouveau workspace ou utilisez celui par défaut
3. **Important** : Assurez-vous que le port est **7545** (par défaut)
4. Cliquez sur "Start" ou laissez-le démarrer

### 2. Compiler et déployer le contrat

Ouvrez un terminal dans le dossier du projet et exécutez :

```bash
cd blockchain
truffle compile
truffle migrate
cd ..
```

### 3. Démarrer toute l'application

Une fois Ganache démarré et le contrat déployé :

```bash
npm start
```

Cela démarre automatiquement :
- ✅ Service de détection de fraude (Flask) - Port 5000
- ✅ Service blockchain (Web3.js) - Port 3001  
- ✅ API Gateway - Port 3000
- ✅ Frontend React - Port 3000

## ✅ Vérification

Après le démarrage, vous pouvez vérifier que tout fonctionne :

1. **Frontend** : http://localhost:3000
2. **API Health** : http://localhost:3000/api/health
3. **Blockchain** : http://localhost:3001/api/blockchain/health
4. **Détection IA** : http://localhost:5000/health

## 📝 Comptes de test

- **Client 1** : `client1` / `password123`
- **Client 2** : `client2` / `password123`
- **Admin** : `admin` / `admin123`

## ⚠️ Si vous avez des erreurs

- **"Ganache non connecté"** : Vérifiez que Ganache est bien démarré et sur le port 7545
- **"Contrat non déployé"** : Exécutez `cd blockchain && truffle migrate`
- **"Port déjà utilisé"** : Arrêtez les autres applications qui utilisent les ports 3000, 3001, ou 5000

