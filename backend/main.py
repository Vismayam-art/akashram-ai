
import logging
from fastapi.responses import StreamingResponse
from services.tts import generate_malayalam_audio
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


from services.spellcheck import check_malayalam_spelling
from services.transliterate import transliterate_manglish


# Logging configuration
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# FastAPI application
app = FastAPI(
    title="Akashram AI",
    description="Malayalam AI Spell Checker",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request model
class TextRequest(BaseModel):
    text: str = Field(
        min_length=1,
        max_length=5000
    )


# Home endpoint
@app.get("/")
async def home():
    return {
        "message": "Akashram AI Backend is running!"
    }


# Health check endpoint
@app.get("/api/health")
async def health():
    return {
        "status": "healthy",
        "project": "Akashram AI"
    }


# Malayalam spelling checker
@app.post("/api/check")
async def check_spelling(request: TextRequest):
    try:
        result = check_malayalam_spelling(request.text)

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        logger.exception("Gemini spelling check failed")

        error_message = str(error)

        if "429" in error_message or "RESOURCE_EXHAUSTED" in error_message:
            raise HTTPException(
                status_code=429,
                detail="Gemini API quota exceeded. Please try again later."
            )

        raise HTTPException(
            status_code=502,
            detail="Spelling analysis failed"
        )


# Manglish to Malayalam transliteration
@app.post("/api/transliterate")
async def convert_manglish(request: TextRequest):
    try:
        converted_text = transliterate_manglish(request.text)

        if not converted_text:
            raise ValueError("Transliteration returned an empty result.")

        return {
            "success": True,
            "original_text": request.text,
            "converted_text": converted_text
        }

    except ValueError as error:
        logger.warning("Transliteration validation error: %s", error)

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        # Log the actual backend exception
        logger.exception("Manglish transliteration failed")

        error_message = str(error)

        if "429" in error_message or "RESOURCE_EXHAUSTED" in error_message:
            raise HTTPException(
                status_code=429,
                detail="Transliteration API quota exceeded. Please try again later."
            )

        raise HTTPException(
            status_code=502,
            detail="Manglish conversion failed. Check backend logs."
        )
@app.post("/api/tts")
async def generate_audio(request: TextRequest):

    try:
        audio = generate_malayalam_audio(request.text)

        return StreamingResponse(
            audio,
            media_type="audio/mpeg",
            headers={
                "Content-Disposition":
                    "inline; filename=malayalam_audio.mp3"
            }
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("TTS Error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Malayalam audio generation failed."
        )
