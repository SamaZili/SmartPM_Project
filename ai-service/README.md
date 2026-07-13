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
    Basé sur les variables du dataset Desharnais.
    """
    TeamExp: int = Field(..., description="Expérience de l'équipe (années)")
    ManagerExp: int = Field(..., description="Expérience du chef de projet (années)")
    Transactions: int = Field(..., ge=0, description="Nombre de transactions")
    Entities: int = Field(..., ge=0, description="Nombre d'entités")

    class Config:
        json_schema_extra = {
            "example": {
                "TeamExp": 2,
                "ManagerExp": 3,
                "Transactions": 250,
                "Entities": 120
            }
        }

class PredictionResponse(BaseModel):
    """Réponse de la prédiction d'effort"""
    success: bool
    predicted_effort_hours: float = Field(..., description="Effort estimé en heures")
    model_used: str = Field(default="Random Forest", description="Modèle utilisé")
    features_used: list = Field(default=["TeamExp", "ManagerExp", "Transactions", "Entities"])

class HealthResponse(BaseModel):
    """Réponse du health check"""
    status: str
    model_loaded: bool
    scaler_loaded: bool
    model_type: str
    features_count: int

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
        "features": ["TeamExp", "ManagerExp", "Transactions", "Entities"],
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
        features_count=4
    )

@app.post("/predict", response_model=PredictionResponse)
def predict_effort(features: TaskFeatures):
    """
    Estime l'effort de développement d'une tâche en heures.
    
    Utilise le modèle Random Forest entraîné sur le dataset Desharnais.
    Les features doivent correspondre exactement à celles utilisées
    lors de l'entraînement du modèle.
    """
    try:
        # 1. Préparer les données dans l'ordre exact des features
        input_data = np.array([[
            features.TeamExp,
            features.ManagerExp,
            features.Transactions,
            features.Entities
        ]])
        
        # 2. Normaliser avec le scaler (StandardScaler)
        input_scaled = scaler.transform(input_data)
        
        # 3. Faire la prédiction
        prediction = model.predict(input_scaled)[0]
        
        # 4. S'assurer que l'effort n'est pas négatif
        effort = max(0, float(prediction))
        
        return PredictionResponse(
            success=True,
            predicted_effort_hours=round(effort, 2),
            model_used="Random Forest",
            features_used=["TeamExp", "ManagerExp", "Transactions", "Entities"]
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
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)