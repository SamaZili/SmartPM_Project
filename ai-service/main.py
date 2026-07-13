"""
Smart PM - AI Service
=====================
API FastAPI pour l'estimation d'effort de développement logiciel.
Modèle entraîné sur le dataset Desharnais (81 projets historiques).

Auteur : Samaa ZILI
Date : Juillet 2026
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import numpy as np
import os
import pandas as pd

# ============================================
# CONFIGURATION DE L'APPLICATION
# ============================================
app = FastAPI(
    title="Smart PM - AI Estimation API",
    description="API d'estimation d'effort logiciel basée sur le dataset Desharnais",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configuration CORS (autorise Laravel à appeler cette API)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================
# CHARGEMENT DU MODÈLE ET DU SCALER
# ============================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "models", "best_model_random_forest.pkl")
SCALER_PATH = os.path.join(BASE_DIR, "models", "scaler.pkl")

try:
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    print("✅ Modèle et Scaler chargés avec succès !")
    print(f"   Modèle : {MODEL_PATH}")
    print(f"   Scaler : {SCALER_PATH}")
except Exception as e:
    print(f"❌ Erreur de chargement : {e}")
    raise e

# ============================================
# MODÈLES DE DONNÉES (Pydantic)
# ============================================
class TaskFeatures(BaseModel):
    """
    Caractéristiques d'une tâche pour l'estimation d'effort.
    Les 8 variables originales du dataset Desharnais.
    """
    TeamExp: int = Field(..., description="Expérience de l'équipe (années)")
    ManagerExp: int = Field(..., description="Expérience du chef de projet (années)")
    Transactions: int = Field(..., ge=0, description="Nombre de transactions")
    Entities: int = Field(..., ge=0, description="Nombre d'entités")
    Length: int = Field(..., ge=0, description="Durée du projet (mois)")
    PointsNonAdjust: int = Field(..., ge=0, description="Points de fonction non ajustés")
    Adjustment: int = Field(..., ge=0, description="Facteur d'ajustement")
    PointsAjust: int = Field(..., ge=0, description="Points de fonction ajustés")

    model_config = {
        "json_schema_extra": {
            "example": {
                "TeamExp": 2,
                "ManagerExp": 3,
                "Transactions": 250,
                "Entities": 120,
                "Length": 12,
                "PointsNonAdjust": 305,
                "Adjustment": 34,
                "PointsAjust": 302
            }
        }
    }

class PredictionResponse(BaseModel):
    """Réponse de la prédiction d'effort"""
    success: bool
    predicted_effort_hours: float = Field(..., description="Effort estimé en heures")
    model_used: str = Field(default="Random Forest", description="Modèle utilisé")
    features_used: int = Field(default=13, description="Nombre de features utilisées")

class HealthResponse(BaseModel):
    """Réponse du health check"""
    status: str
    model_loaded: bool
    scaler_loaded: bool
    model_type: str
    features_count: int

# ============================================
# FONCTION DE FEATURE ENGINEERING
# ============================================
def create_all_features(data: TaskFeatures) -> pd.DataFrame:
    """
    Crée les 13 features à partir des 8 features originales.
    Reproduit exactement le feature engineering fait sur Kaggle.
    """
    # 8 features originales
    features_dict = {
        'TeamExp': [data.TeamExp],
        'ManagerExp': [data.ManagerExp],
        'Transactions': [data.Transactions],
        'Entities': [data.Entities],
        'Length': [data.Length],
        'PointsNonAdjust': [data.PointsNonAdjust],
        'Adjustment': [data.Adjustment],
        'PointsAjust': [data.PointsAjust],
    }
    
    df = pd.DataFrame(features_dict)
    
    # 5 features d'ingénierie (créées sur Kaggle)
    df['Team_Manager_Exp'] = df['TeamExp'] * df['ManagerExp']
    df['Trans_Entities'] = df['Transactions'] * df['Entities']
    df['Points_Per_Transaction'] = df['PointsAjust'] / (df['Transactions'] + 1)
    df['Complexity_Score'] = (df['Transactions'] + df['Entities']) * df['Team_Manager_Exp']
    df['Length_Per_Point'] = df['Length'] / (df['PointsAjust'] + 1)
    
    return df

# ============================================
# ROUTES DE L'API
# ============================================

@app.get("/")
def home():
    """Route racine - Informations sur l'API"""
    return {
        "name": "Smart PM - AI Estimation API",
        "version": "1.0.0",
        "status": "running",
        "model": "Random Forest",
        "dataset": "Desharnais (81 projets historiques)",
        "features_input": 8,
        "features_total": 13,
        "endpoints": {
            "/": "Informations sur l'API",
            "/health": "Vérification de l'état du service",
            "/predict": "Estimation d'effort (POST)",
            "/docs": "Documentation Swagger interactive",
            "/redoc": "Documentation ReDoc"
        }
    }

@app.get("/health", response_model=HealthResponse)
def health_check():
    """Vérification de l'état du service"""
    return HealthResponse(
        status="healthy",
        model_loaded=model is not None,
        scaler_loaded=scaler is not None,
        model_type="RandomForestRegressor",
        features_count=13
    )

@app.post("/predict", response_model=PredictionResponse)
def predict_effort(features: TaskFeatures):
    """
    Estime l'effort de développement d'une tâche en heures.
    
    Pipeline complet :
    1. L'utilisateur envoie 8 features
    2. L'API crée automatiquement les 5 features d'ingénierie (13 au total)
    3. Normalisation avec RobustScaler
    4. Prédiction du modèle (en log-heures)
    5. Transformation inverse (log → heures réelles)
    """
    try:
        # 1. Créer les 13 features (8 originales + 5 d'ingénierie)
        df_features = create_all_features(features)
        
        # 2. Normaliser avec le RobustScaler (attend 13 features)
        input_scaled = scaler.transform(df_features)
        
        # 3. Faire la prédiction (le modèle prédit en log-heures)
        prediction_log = model.predict(input_scaled)[0]
        
        # 4. ⭐ TRANSFORMATION INVERSE : log(Effort) → Effort en heures
        # np.expm1(x) = exp(x) - 1  (inverse de np.log1p)
        # Car sur Kaggle : y_log = np.log1p(y)
        effort_hours = np.expm1(prediction_log)
        
        # 5. S'assurer que l'effort n'est pas négatif
        effort_hours = max(0, float(effort_hours))
        
        return PredictionResponse(
            success=True,
            predicted_effort_hours=round(effort_hours, 2),
            model_used="Random Forest",
            features_used=13
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500, 
            detail=f"Erreur lors de la prédiction : {str(e)}"
        )

# ============================================
# LANCEMENT DU SERVEUR
# ============================================
if __name__ == "__main__":
    import uvicorn
    print("\n🚀 Démarrage du serveur FastAPI...")
    print("📖 Documentation disponible sur : http://localhost:8000/docs")
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
