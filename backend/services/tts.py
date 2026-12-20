
import logging
from io import BytesIO

from gtts import gTTS
from fastapi import HTTPException

logger = logging.getLogger(__name__)


def generate_malayalam_audio(text: str) -> BytesIO:
    """
    Generate Malayalam speech audio using Google TTS.
    Returns an in-memory MP3 file.
    """

    if not isinstance(text, str):
        raise ValueError("Text must be a string")

    text = text.strip()

    if not text:
        raise ValueError("Please provide Malayalam text for audio generation.")

    if len(text) > 5000:
        raise ValueError("Maximum 5000 characters allowed")

    try:
        audio_buffer = BytesIO()

        tts = gTTS(
            text=text,
            lang="ml",
            slow=False
        )

        tts.write_to_fp(audio_buffer)
        audio_buffer.seek(0)

        return audio_buffer

    except Exception as error:
        logger.exception("Malayalam TTS generation failed")
        raise RuntimeError(
            f"Malayalam audio generation failed: {error}"
        ) from error
