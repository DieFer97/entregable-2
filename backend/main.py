from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from deepface import DeepFace
from pydantic import BaseModel
import tempfile
import shutil

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class FaceAnalysisResponse(BaseModel):
    age: int
    gender: str
    emotion: str
    emotion_scores: dict | None = None

@app.post("/analyze-face", response_model=FaceAnalysisResponse)
async def analyze_face(file: UploadFile = File(...)):
    if file.content_type is None or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="El archivo debe ser una imagen")

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name
    finally:
        file.file.close()

    try:
        result = DeepFace.analyze(
            img_path=tmp_path,
            actions=["age", "gender", "emotion"],
            enforce_detection=False,
        )

        if isinstance(result, list):
            result = result[0]

        age = int(result.get("age", 0))

        raw_gender = result.get("gender", "Man")
        if isinstance(raw_gender, dict):
            gender = max(raw_gender, key=raw_gender.get)
        else:
            gender = str(raw_gender)

        raw_emotions = result.get("emotion", {}) or {}

        emotion_scores = {
            str(k): float(v) for k, v in raw_emotions.items()
        }

        dominant_emotion = result.get("dominant_emotion") or (
            max(emotion_scores, key=emotion_scores.get) if emotion_scores else "neutral"
        )

        return FaceAnalysisResponse(
            age=age,
            gender=gender,
            emotion=dominant_emotion,
            emotion_scores=emotion_scores,
        )
    except Exception as e:
        print("Error analizando la imagen:", e)
        raise HTTPException(status_code=500, detail="Error analizando la imagen")