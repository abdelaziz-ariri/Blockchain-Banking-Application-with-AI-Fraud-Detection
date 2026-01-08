# Service de Détection de Fraude IA

Ce service Flask utilise un modèle IA entraîné pour détecter les transactions frauduleuses avant qu'elles ne soient ajoutées à la blockchain.

## Installation

```bash
pip install -r requirements.txt
```

## Configuration

Placez votre modèle de détection de fraude entraîné dans le dossier `model/` avec le nom `fraud_detection_model.pkl`.

Le modèle doit être un modèle scikit-learn sauvegardé avec `pickle`.

## Utilisation

```bash
python app.py
```

Le service sera disponible sur `http://localhost:5000`

## Endpoints

### GET /health
Vérifie l'état du service et si le modèle est chargé.

### POST /predict
Prédit si une transaction est frauduleuse.

**Body:**
```json
{
  "transactionId": "TX123",
  "senderAccount": "ACC001",
  "recipientAccount": "ACC002",
  "amount": 1000.0
}
```

**Response:**
```json
{
  "success": true,
  "prediction": {
    "is_fraud": false,
    "confidence": 0.15,
    "reason": "Transaction validée par le modèle IA"
  },
  "transaction_id": "TX123"
}
```

