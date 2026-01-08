# Blockchain Banking Application with AI Fraud Detection

A banking application using a real Ethereum blockchain (Ganache) with Truffle, and an AI-based fraud detection service (Flask).

## Architecture

```
Frontend (React) 
    ↓
API Gateway (Node.js/Express)
    ↓
AI Fraud Detection Service (Flask) ← Verifies the transaction
    ↓
Blockchain Service (Web3.js) ← If the transaction is valid
    ↓
Smart Contract (Solidity) on Ganache

```

## Prerequisites

1. **Node.js** (v16 or higher)
2. **Python** (v3.8 ou higher)
3. **Ganache** ( desktop application or CLI)
4. **Truffle** (installed globally or locally)

## Installation

### 1. Install Node.js dependencies

```bash
npm run install-all
```

### 2. Install Python dependencies

```bash
cd fraud-detection
pip install -r requirements.txt
```

### 3. Install Truffle (if not already installed)

```bash
npm install -g truffle
```

### 4. Configure Ganache
1. Download and install [Ganache](https://trufflesuite.com/ganache/)
2. Start Ganache
3. Note the port (default: 7545)
4. Note the generated account addresses

### 5. Deploy the Smart Contract

```bash
cd blockchain
truffle compile
truffle migrate
```

This will compile and deploy the `BankingContract.sol` contract on Ganache.


## Startup

### Option 1: Automatic startup (recommended)

```bash
npm start
```

This starts:
- Fraud detection service (Flask) on port 5000
- Blockchain service (Web3.js) on port 3001
- API Gateway on port 3000

Then, in a **new terminal**, start the frontend:

```bash
cd frontend
npm start
```

### Option 2: Manual startup

**Terminal 1 - Fraud detection service:**
```bash
cd fraud-detection
python app.py
```

**Terminal 2 - Blockchain service:**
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

## Transaction Flow

1. **User initiates a transaction** via the frontend
2. **API Gateway** receives the request
3. **Service de détection de fraude** analyzes the transaction:
   - If fraud is detected → Transaction rejected (403)
   - If valid → Continue
4. **blockchain Service** sends the transaction to the smart contract
5. **Smart contract** executes the transaction on Ganache
6. **Reponse** is returned to the frontend
## Endpoints API

### API Gateway (Port 3000)

- `POST /api/auth/login` - Authentication
- `GET /api/accounts/balance` - Account balance
- `POST /api/transactions/transfer` - Perform a transfer (with fraud detection)
- `GET /api/accounts/transactions` - Transaction history
- `GET /api/health` - Services status

### Blockchain Service (Port 3001)

- `GET /api/blockchain/health` - Blockchain status
- `POST /api/blockchain/transactions` - Create a transaction
- `GET /api/blockchain/accounts/:accountId/balance` - Balance
- `GET /api/blockchain/accounts` - List of accounts

### Fraud Detection Service (Port 5000)

- `GET /health` - Service status
- `POST /predict` - Predict whether a transaction is fraudulent

## Test Accounts

- **Client 1:** username: `client1`, password: `password123`
- **Client 2:** username: `client2`, password: `password123`
- **Admin:** username: `admin`, password: `admin123`

## Project Structure

```
banking_blockchain/
├── blockchain/              
│   ├── contracts/          
│   ├── migrations/        
│   ├── build/              
│   └── blockchain-service.js
├── api-gateway/            
│   └── server.js
├── fraud-detection/       
│   ├── app.py
│   └── model/              
├── frontend/               
└── start-all.js            
```

## Customizing the Fraud Detection Model

The file `fraud-detection/app.py` contains the `extract_features()` function, which must be adapted according to the features expected by your model.

Modify this function to match the features used during your model’s training.

## Troubleshooting

### Error: "Contract not deployed"
```bash
cd blockchain
truffle migrate
```

### Error: "Ganache not available"
- Make sure Ganache is running
- Check the port (default: 7545)
- Verify the URL in `blockchain/blockchain-service.js`

### Error: "Fraud detection service unavailable"
- Make sure Python is installed
- Install dependencies: `pip install -r fraud-detection/requirements.txt`
- Check that the Flask service starts correctly

## Technologies Used

- **Frontend:** React
- **Backend:** Node.js, Express
- **Blockchain:** Ethereum, Solidity, Web3.js, Truffle, Ganache
- **IA:** Flask, scikit-learn, Python
- **Base de données:** SQLite (for users)

## Licence

MIT

