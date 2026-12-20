
import os
import time

from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from prompts import SPELLCHECK_SYSTEM_PROMPT

load_dotenv()


# 1. Define spelling error structure
class SpellingError(BaseModel):
    original_word: str
    suggested_word: str
    manglish: str
    reason: str
    confidence: float = Field(ge=0, le=1)
    start_index: int = Field(ge=0)
    end_index: int = Field(ge=0)


# 2. Define complete response structure
class SpellCheckResult(BaseModel):
    errors: list[SpellingError]
    corrected_paragraph: str


# 3. Initialize Gemini client
_client = None

def get_gemini_client():
    global _client

    if _client is None:
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise RuntimeError("Gemini API key missing")

        _client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(
                timeout=20000,
                retry_options=types.HttpRetryOptions(
                    attempts=1
                )
            )
        )

    return _client


# 4. Validate word positions
def validate_positions(original_text, errors):
    valid_errors = []

    for error in errors:
        start = error.start_index
        end = error.end_index

        if original_text[start:end] != error.original_word:
            positions = []
            search_from = 0

            while True:
                position = original_text.find(
                    error.original_word,
                    search_from
                )

                if position == -1:
                    break

                positions.append(position)
                search_from = position + 1

            if not positions:
                continue

            start = min(
                positions,
                key=lambda p: abs(p - error.start_index)
            )
            end = start + len(error.original_word)

        valid_errors.append(
            error.model_copy(
                update={
                    "start_index": start,
                    "end_index": end
                }
            )
        )

    return valid_errors


# 5. Main Malayalam spelling checker
def check_malayalam_spelling(text: str):

    if not text or not text.strip():
        raise ValueError("Text cannot be empty")

    if len(text) > 5000:
        raise ValueError("Maximum 5000 characters allowed")

    client = get_gemini_client()

    model_name = os.getenv(
        "GEMINI_MODEL",
        "gemini-3.8-flash"
    )

    prompt = f"""
    {SPELLCHECK_SYSTEM_PROMPT}

    Analyze this Malayalam paragraph:

    {text}
    """

    # 6. Measure Gemini API response time
    start_time = time.perf_counter()

    print("Gemini request started...")

    try:
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.1,
                response_mime_type="application/json",
                response_schema=SpellCheckResult
            )
        )

    finally:
        elapsed_time = time.perf_counter() - start_time
        print(
            f"Gemini response time: {elapsed_time:.2f} seconds"
        )

    # 7. Parse Gemini response
    if response.parsed is not None:
        result = SpellCheckResult.model_validate(
            response.parsed
        )
    else:
        if not response.text:
            raise RuntimeError("Gemini returned empty response")

        result = SpellCheckResult.model_validate_json(
            response.text
        )

    # 8. Validate detected word positions
    result.errors = validate_positions(
        text,
        result.errors
    )

    # 9. Return results
    return {
        "success": True,
        "original_text": text,
        "corrected_text": result.corrected_paragraph,
        "errors": [
            error.model_dump()
            for error in result.errors
        ],
        "total_errors": len(result.errors),
        "model": model_name
    }
