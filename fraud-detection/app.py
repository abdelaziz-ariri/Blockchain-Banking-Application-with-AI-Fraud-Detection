from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np
import pandas as pd
import os
import requests
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Chemins des fichiers modèle et scaler
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model', 'fraud_detection_model.pkl')
SCALER_PATH = os.path.join(os.path.dirname(__file__), 'model', 'scaler.pkl')

# Variables globales pour le modèle et le scaler
model = None
scaler = None

def load_model():
    """Charge le modèle de détection de fraude et le scaler"""
    global model, scaler
    
    # Charger le modèle
    try:
        if os.path.exists(MODEL_PATH):
            with open(MODEL_PATH, 'rb') as f:
                model = pickle.load(f)
            print(f"✅ Modèle chargé depuis {MODEL_PATH}")
        else:
            print(f"⚠️  Modèle non trouvé à {MODEL_PATH}")
            print("   Utilisation d'un modèle de fallback (toujours valide)")
    except Exception as e:
        print(f"❌ Erreur lors du chargement du modèle: {e}")
        print("   Utilisation d'un modèle de fallback (toujours valide)")
    
    # Charger le scaler
    try:
        if os.path.exists(SCALER_PATH):
            with open(SCALER_PATH, 'rb') as f:
                scaler = pickle.load(f)
            print(f"✅ Scaler chargé depuis {SCALER_PATH}")
        else:
            print(f"⚠️  Scaler non trouvé à {SCALER_PATH}")
            print("   Les features ne seront pas normalisées")
    except Exception as e:
        print(f"❌ Erreur lors du chargement du scaler: {e}")
        print("   Les features ne seront pas normalisées")

def get_account_balance(account_id, blockchain_api='http://localhost:3001'):
    """
    Récupère le solde d'un compte depuis l'API blockchain
    """
    try:
        response = requests.get(
            f'{blockchain_api}/api/blockchain/accounts/{account_id}/balance',
            timeout=2
        )
        if response.status_code == 200:
            data = response.json()
            return float(data.get('balance', 0))
    except Exception as e:
        print(f"⚠️  Impossible de récupérer le solde pour {account_id}: {e}")
    return None

def extract_features(transaction_data, blockchain_api='http://localhost:3001'):
    """
    Extrait les caractéristiques de la transaction pour le modèle PaySim
    
    Le modèle attend 6 features:
    - step: étape de la simulation (approximation: heure du jour)
    - amount: montant de la transaction
    - oldbalanceOrg: solde de l'envoyeur avant la transaction
    - newbalanceOrig: solde de l'envoyeur après la transaction
    - oldbalanceDest: solde du destinataire avant la transaction
    - newbalanceDest: solde du destinataire après la transaction
    """
    amount = float(transaction_data.get('amount', 0))
    sender_account = transaction_data.get('senderAccount', '')
    recipient_account = transaction_data.get('recipientAccount', '')
    
    # Feature 1: step (approximation basée sur l'heure)
    # Dans PaySim, step représente le temps en heures depuis le début
    # On utilise l'heure actuelle (0-23) comme approximation
    now = datetime.now()
    step = now.hour  # ou utiliser maintenant.hour pour avoir 0-23
    
    # Feature 2: amount
    # Le montant est déjà récupéré
    
    # Features 3-4: Soldes de l'envoyeur (oldbalanceOrg, newbalanceOrig)
    # Option 1: Si les soldes sont fournis dans transaction_data (recommandé)
    oldbalance_org = transaction_data.get('oldbalanceOrg')
    newbalance_orig = transaction_data.get('newbalanceOrig')
    
    # Option 2: Récupérer depuis l'API blockchain si non fournis
    if oldbalance_org is None and sender_account:
        balance = get_account_balance(sender_account, blockchain_api)
        if balance is not None:
            oldbalance_org = balance
            newbalance_orig = balance - amount  # Solde après débit
        else:
            # Valeurs par défaut si impossible de récupérer
            oldbalance_org = 0.0
            newbalance_orig = 0.0
    elif oldbalance_org is not None:
        # Si oldbalanceOrg est fourni, calculer newbalanceOrig
        oldbalance_org = float(oldbalance_org)
        newbalance_orig = oldbalance_org - amount if newbalance_orig is None else float(newbalance_orig)
    else:
        oldbalance_org = 0.0
        newbalance_orig = 0.0
    
    # Features 5-6: Soldes du destinataire (oldbalanceDest, newbalanceDest)
    oldbalance_dest = transaction_data.get('oldbalanceDest')
    newbalance_dest = transaction_data.get('newbalanceDest')
    
    if oldbalance_dest is None and recipient_account:
        balance = get_account_balance(recipient_account, blockchain_api)
        if balance is not None:
            oldbalance_dest = balance
            newbalance_dest = balance + amount  # Solde après crédit
        else:
            oldbalance_dest = 0.0
            newbalance_dest = 0.0
    elif oldbalance_dest is not None:
        oldbalance_dest = float(oldbalance_dest)
        newbalance_dest = oldbalance_dest + amount if newbalance_dest is None else float(newbalance_dest)
    else:
        oldbalance_dest = 0.0
        newbalance_dest = 0.0
    
    # Créer le DataFrame avec les 6 features
    features_df = pd.DataFrame({
        'step': [step],
        'amount': [amount],
        'oldbalanceOrg': [oldbalance_org],
        'newbalanceOrig': [newbalance_orig],
        'oldbalanceDest': [oldbalance_dest],
        'newbalanceDest': [newbalance_dest]
    })
    
    return features_df

def predict_fraud(transaction_data):
    """
    Prédit si une transaction est frauduleuse
    
    Retourne:
    - is_fraud: bool (True si fraude, False sinon)
    - confidence: float (probabilité de fraude entre 0 et 1)
    - reason: str (raison de la décision)
    """
    try:
        if model is None:
            # Modèle de fallback - règles simples
            amount = float(transaction_data.get('amount', 0))
            
            # Règles de base si le modèle n'est pas disponible
            if amount > 100000:
                return {
                    'is_fraud': True,
                    'confidence': 0.7,
                    'reason': 'Montant suspect (très élevé)'
                }
            elif amount < 0:
                return {
                    'is_fraud': True,
                    'confidence': 1.0,
                    'reason': 'Montant négatif invalide'
                }
            else:
                return {
                    'is_fraud': False,
                    'confidence': 0.1,
                    'reason': 'Transaction normale (modèle non disponible)'
                }
        
        # Extraire les caractéristiques
        features = extract_features(transaction_data)
        
        # Appliquer le scaler si disponible
        if scaler is not None:
            try:
                features = scaler.transform(features)
            except Exception as e:
                print(f"⚠️  Erreur lors de la normalisation: {e}")
                # Continuer sans normalisation
        
        # Prédiction
        prediction = model.predict(features)[0]
        prediction_proba = model.predict_proba(features)[0]
        
        # Déterminer si c'est une fraude
        is_fraud = bool(prediction == 1)
        confidence = float(prediction_proba[1] if len(prediction_proba) > 1 else prediction_proba[0])
        
        reason = "Transaction suspecte détectée par le modèle IA" if is_fraud else "Transaction validée par le modèle IA"
        
        return {
            'is_fraud': is_fraud,
            'confidence': confidence,
            'reason': reason
        }
        
    except Exception as e:
        print(f"❌ Erreur lors de la prédiction: {e}")
        # En cas d'erreur, on accepte la transaction (à adapter selon vos besoins)
        return {
            'is_fraud': False,
            'confidence': 0.0,
            'reason': f'Erreur de prédiction: {str(e)}'
        }

@app.route('/health', methods=['GET'])
def health():
    """Endpoint de santé"""
    return jsonify({
        'status': 'OK',
        'model_loaded': model is not None,
        'scaler_loaded': scaler is not None,
        'model_path': MODEL_PATH,
        'scaler_path': SCALER_PATH
    })

@app.route('/predict', methods=['POST'])
def predict():
    """
    Endpoint pour prédire si une transaction est frauduleuse
    
    Body JSON (minimum requis):
    {
        "transactionId": "TX123",
        "senderAccount": "ACC001",
        "recipientAccount": "ACC002",
        "amount": 1000.0
    }
    
    Body JSON (recommandé avec soldes):
    {
        "transactionId": "TX123",
        "senderAccount": "ACC001",
        "recipientAccount": "ACC002",
        "amount": 1000.0,
        "oldbalanceOrg": 5000.0,
        "newbalanceOrig": 4000.0,
        "oldbalanceDest": 2000.0,
        "newbalanceDest": 3000.0
    }
    """
    try:
        data = request.json
        
        if not data:
            return jsonify({'error': 'Données manquantes'}), 400
        
        # Prédiction
        result = predict_fraud(data)
        
        return jsonify({
            'success': True,
            'prediction': result,
            'transaction_id': data.get('transactionId', 'unknown')
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("🤖 Service de détection de fraude IA")
    print("=" * 60)
    load_model()
    print("=" * 60)
    print("🚀 Démarrage du serveur Flask sur http://0.0.0.0:5000")
    print("=" * 60 + "\n")
    try:
        app.run(host='0.0.0.0', port=5000, debug=False)
    except Exception as e:
        print(f"\n❌ Erreur lors du démarrage: {e}")
        print("💡 Vérifiez que le port 5000 n'est pas déjà utilisé\n")

