# Service Blockchain avec Ganache et Truffle

Ce service remplace la blockchain simulée par une vraie blockchain Ethereum utilisant Ganache et des smart contracts Solidity.

## Prérequis

1. **Ganache** doit être démarré sur `http://127.0.0.1:7545`
2. **Truffle** doit être installé
3. Le contrat doit être compilé et déployé

## Installation

```bash
npm install
```

## Compilation et Déploiement du Contrat

```bash
# Compiler le contrat
truffle compile

# Déployer sur Ganache
truffle migrate
```

Pour redéployer (reset):
```bash
truffle migrate --reset
```

## Démarrage

```bash
npm start
```

Le service démarre sur le port **3001**.

## Structure

- `contracts/BankingContract.sol` - Smart contract Solidity
- `migrations/` - Scripts de migration Truffle
- `build/` - Contrats compilés (généré après `truffle compile`)
- `blockchain-service.js` - Service Node.js utilisant Web3.js

## API Endpoints

- `GET /api/blockchain/health` - État de la blockchain
- `GET /api/blockchain/accounts/:accountId/balance` - Solde d'un compte
- `POST /api/blockchain/transactions` - Créer une transaction
- `GET /api/blockchain/accounts` - Liste des comptes
- `GET /api/blockchain/blocks` - Derniers blocs

## Configuration

Le fichier `truffle-config.js` configure la connexion à Ganache:

```javascript
networks: {
  development: {
    host: "127.0.0.1",
    port: 7545,
    network_id: "*"
  }
}
```

## Dépannage

### Erreur: "Contrat non déployé"
```bash
truffle migrate
```

### Erreur: "Cannot connect to Ganache"
- Vérifiez que Ganache est démarré
- Vérifiez le port (7545 par défaut)
- Vérifiez l'URL dans `blockchain-service.js`

### Erreur: "Module not found"
```bash
npm install
```

