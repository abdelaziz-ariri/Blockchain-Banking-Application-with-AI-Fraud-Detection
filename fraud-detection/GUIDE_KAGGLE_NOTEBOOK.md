# 📓 Guide: Créer un Notebook Kaggle pour la Détection de Fraude

## 🎯 Étapes dans Kaggle Notebook

### Étape 1: Configuration du Notebook

**🔗 Lien du Dataset Kaggle:**
- **Credit Card Fraud Detection:** https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud

**Comment l'ajouter:**
1. Cliquez sur le lien ci-dessus
2. Dans votre notebook Kaggle, cliquez sur **"+ Add Input"** (en haut à droite)
3. Cherchez "Credit Card Fraud Detection" ou utilisez le chemin: `mlg-ulb/creditcardfraud`
4. Cliquez sur **Add**

Le dataset sera disponible dans: `/kaggle/input/creditcardfraud/creditcard.csv`

### Étape 2: Imports et Chargement des Données

```python
# Imports
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.preprocessing import StandardScaler, RobustScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, roc_curve
from imblearn.over_sampling import SMOTE
import pickle

# Charger les données
df = pd.read_csv('/kaggle/input/creditcardfraud/creditcard.csv')

# Explorer rapidement
print(df.shape)
print(df.head())
print(df['Class'].value_counts())
print(df.isnull().sum())
```

### Étape 3: Prétraitement

```python
# Séparer features et target
X = df.drop('Class', axis=1)
y = df['Class']

# Normaliser les features (surtout Amount qui a une grande variance)
scaler = RobustScaler()  # Plus robuste aux outliers que StandardScaler
X_scaled = scaler.fit_transform(X)

# Vérifier le déséquilibre
print(f"Transactions normales: {(y==0).sum()}")
print(f"Transactions frauduleuses: {(y==1).sum()}")
print(f"Ratio de fraude: {(y==1).sum() / len(y) * 100:.2f}%")
```

### Étape 4: Gestion du Déséquilibre (Optionnel mais Recommandé)

```python
# Option 1: SMOTE (Sur-échantillonnage)
smote = SMOTE(random_state=42, sampling_strategy=0.1)  # 10% de fraudes
X_resampled, y_resampled = smote.fit_resample(X_scaled, y)

print(f"Après SMOTE - Normales: {(y_resampled==0).sum()}")
print(f"Après SMOTE - Frauduleuses: {(y_resampled==1).sum()}")

# Utiliser X_resampled et y_resampled pour l'entraînement
# OU continuer avec X_scaled et y (avec class_weight='balanced')
```

### Étape 5: Split Train/Test

```python
# Split stratifié (maintient la proportion de fraudes)
X_train, X_test, y_train, y_test = train_test_split(
    X_resampled, y_resampled, 
    test_size=0.2, 
    random_state=42, 
    stratify=y_resampled
)

print(f"Train set: {X_train.shape[0]} échantillons")
print(f"Test set: {X_test.shape[0]} échantillons")
```

### Étape 6: Modélisation

```python
# Option 1: Random Forest (bon point de départ)
model = RandomForestClassifier(
    n_estimators=100,
    max_depth=20,
    min_samples_split=5,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1  # Utiliser tous les CPUs
)

# Entraîner
model.fit(X_train, y_train)

# Option 2: XGBoost (souvent meilleur)
# from xgboost import XGBClassifier
# model = XGBClassifier(
#     n_estimators=100,
#     max_depth=6,
#     learning_rate=0.1,
#     random_state=42,
#     eval_metric='logloss'
# )
# model.fit(X_train, y_train)
```

### Étape 7: Évaluation

```python
# Prédictions
y_pred = model.predict(X_test)
y_pred_proba = model.predict_proba(X_test)[:, 1]

# Métriques
print("=" * 60)
print("CLASSIFICATION REPORT")
print("=" * 60)
print(classification_report(y_test, y_pred))

print("\n" + "=" * 60)
print("CONFUSION MATRIX")
print("=" * 60)
cm = confusion_matrix(y_test, y_pred)
print(cm)

# AUC-ROC Score
auc_score = roc_auc_score(y_test, y_pred_proba)
print(f"\nAUC-ROC Score: {auc_score:.4f}")

# Visualisation Confusion Matrix
plt.figure(figsize=(8, 6))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
plt.title('Confusion Matrix')
plt.ylabel('Vraie valeur')
plt.xlabel('Prédiction')
plt.show()

# Courbe ROC
fpr, tpr, thresholds = roc_curve(y_test, y_pred_proba)
plt.figure(figsize=(8, 6))
plt.plot(fpr, tpr, label=f'AUC = {auc_score:.4f}')
plt.plot([0, 1], [0, 1], 'k--', label='Random')
plt.xlabel('Taux de faux positifs')
plt.ylabel('Taux de vrais positifs')
plt.title('Courbe ROC')
plt.legend()
plt.show()
```

### Étape 8: Validation Croisée (Optionnel)

```python
# Validation croisée stratifiée
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
cv_scores = cross_val_score(model, X_train, y_train, cv=cv, scoring='roc_auc')

print(f"CV Scores: {cv_scores}")
print(f"CV Mean: {cv_scores.mean():.4f}")
print(f"CV Std: {cv_scores.std():.4f}")
```

### Étape 9: Sauvegarder le Modèle

```python
# Sauvegarder le modèle entraîné
model_filename = 'fraud_detection_model.pkl'
scaler_filename = 'scaler.pkl'

# Option 1: Sauvegarder dans le notebook (temporaire)
with open(model_filename, 'wb') as f:
    pickle.dump(model, f)

with open(scaler_filename, 'wb') as f:
    pickle.dump(scaler, f)

print(f"✅ Modèle sauvegardé: {model_filename}")
print(f"✅ Scaler sauvegardé: {scaler_filename}")

# Option 2: Télécharger depuis Kaggle
# Dans Kaggle: Output → Download pour récupérer les fichiers .pkl
```

### Étape 10: Préparer pour l'Intégration

```python
# Tester le modèle sur un échantillon
sample = X_test[0:1]  # Une transaction de test
prediction = model.predict(sample)
prediction_proba = model.predict_proba(sample)

print(f"Prédiction: {'Fraude' if prediction[0] == 1 else 'Normale'}")
print(f"Probabilité de fraude: {prediction_proba[0][1]:.4f}")

# Informations importantes à noter
print("\n" + "=" * 60)
print("INFORMATIONS POUR L'INTÉGRATION")
print("=" * 60)
print(f"Nombre de features attendues: {X_train.shape[1]}")
print(f"Features: {df.drop('Class', axis=1).columns.tolist()}")
print(f"AUC-ROC Score: {auc_score:.4f}")
print(f"Modèle: {type(model).__name__}")
```

---

## 📋 Checklist Complète

### Dans Kaggle Notebook:

- [ ] **Imports** - Importer toutes les bibliothèques nécessaires
- [ ] **Chargement** - Charger le dataset Credit Card Fraud Detection
- [ ] **Exploration** - Vérifier shape, valeurs manquantes, déséquilibre
- [ ] **Prétraitement** - Normaliser les features (RobustScaler)
- [ ] **Déséquilibre** - Appliquer SMOTE (optionnel mais recommandé)
- [ ] **Split** - Train/Test split stratifié (80/20)
- [ ] **Dataset** - Ajouter depuis: https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud
- [ ] **Modélisation** - Entraîner RandomForest ou XGBoost
- [ ] **Évaluation** - Classification report, confusion matrix, AUC-ROC
- [ ] **Visualisation** - Graphiques de confusion matrix et ROC
- [ ] **Validation** - Validation croisée (optionnel)
- [ ] **Sauvegarde** - Sauvegarder model.pkl et scaler.pkl
- [ ] **Download** - Télécharger les fichiers .pkl depuis Output

### Après Kaggle:

- [ ] Placer `fraud_detection_model.pkl` dans `fraud-detection/model/`
- [ ] Placer `scaler.pkl` dans `fraud-detection/model/` (si utilisé)
- [ ] Adapter `extract_features()` dans `app.py` selon les features du modèle

---

## 🔑 Points Clés

1. **Dataset:** 
   - Lien: https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud
   - Path Kaggle: `mlg-ulb/creditcardfraud`
2. **Normalisation:** Utilisez RobustScaler (meilleur pour les outliers)
3. **Déséquilibre:** SMOTE ou class_weight='balanced'
4. **Métrique principale:** AUC-ROC (meilleur pour déséquilibre)
5. **Modèle:** RandomForest pour commencer, XGBoost pour meilleures performances
6. **Sauvegarde:** .pkl pour model et scaler
7. **Téléchargement:** Output → Download dans Kaggle

---

## 📝 Code Complet Minimal (Copier-Coller)

```python
# === IMPORTS ===
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import RobustScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score
from imblearn.over_sampling import SMOTE
import pickle

# === CHARGEMENT ===
df = pd.read_csv('/kaggle/input/creditcardfraud/creditcard.csv')
X = df.drop('Class', axis=1)
y = df['Class']

# === PRÉTRAITEMENT ===
scaler = RobustScaler()
X_scaled = scaler.fit_transform(X)

# === SMOTE ===
smote = SMOTE(random_state=42, sampling_strategy=0.1)
X_resampled, y_resampled = smote.fit_resample(X_scaled, y)

# === SPLIT ===
X_train, X_test, y_train, y_test = train_test_split(
    X_resampled, y_resampled, test_size=0.2, random_state=42, stratify=y_resampled
)

# === MODÈLE ===
model = RandomForestClassifier(n_estimators=100, max_depth=20, random_state=42, n_jobs=-1)
model.fit(X_train, y_train)

# === ÉVALUATION ===
y_pred = model.predict(X_test)
y_pred_proba = model.predict_proba(X_test)[:, 1]
print(classification_report(y_test, y_pred))
print(f"AUC-ROC: {roc_auc_score(y_test, y_pred_proba):.4f}")

# === SAUVEGARDE ===
with open('fraud_detection_model.pkl', 'wb') as f:
    pickle.dump(model, f)
with open('scaler.pkl', 'wb') as f:
    pickle.dump(scaler, f)
print("✅ Modèles sauvegardés!")
```

---

**Bonne chance avec votre notebook Kaggle! 🚀**

