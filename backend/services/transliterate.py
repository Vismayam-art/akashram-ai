
import re
import logging
from functools import lru_cache
from typing import Any

from ai4bharat.transliteration import XlitEngine

logger = logging.getLogger(__name__)


# --------------------------------------------------
# 1. LOAD INDICXLIT MODEL ONLY ONCE
# --------------------------------------------------

@lru_cache(maxsize=1)
def get_engine():
    logger.info("Loading IndicXlit Malayalam model...")

    engine = XlitEngine(
        "ml",
        beam_width=5,
        rescore=False
    )

    logger.info("IndicXlit Malayalam model loaded successfully.")

    return engine


# --------------------------------------------------
# 2. EXTRACT MALAYALAM PREDICTION
# --------------------------------------------------

def extract_prediction(result: Any, word: str) -> str:
    """
    Extract the best Malayalam prediction from
    different IndicXlit response formats.
    """

    predictions = None

    if isinstance(result, dict):

        # IndicXlit commonly returns predictions under 'ml'
        predictions = result.get("ml")

        # Support alternative response formats
        if not predictions:
            predictions = result.get(word)

        if not predictions:
            predictions = result.get(word.lower())

    else:
        predictions = result

    # Handle nested lists such as [['മലയാളം']]
    while isinstance(predictions, (list, tuple)):
        if not predictions:
            return ""

        predictions = predictions[0]

    if isinstance(predictions, str):
        return predictions.strip()

    return ""


# --------------------------------------------------
# 3. TRANSLITERATE INDIVIDUAL WORD
# --------------------------------------------------

def transliterate_word(word: str) -> str:
    """
    Convert an English-letter Manglish word
    into Malayalam script.
    """

    if not word or not word.strip():
        return word

    # Preserve uppercase abbreviations
    if word.isupper() and len(word) > 1:
        return word

    try:
        engine = get_engine()

        result = engine.translit_word(
            word,
            topk=1
        )

        converted = extract_prediction(result, word)

        if converted:
            logger.debug(
                "Transliterated '%s' -> '%s'",
                word,
                converted
            )

            return converted

        logger.warning(
            "No Malayalam prediction found for '%s'. Result: %r",
            word,
            result
        )

        # Preserve unknown words instead of producing empty text
        return word

    except Exception:
        logger.exception(
            "Failed to transliterate word: %s",
            word
        )
        raise


# --------------------------------------------------
# 4. COMPLETE MANGLISH SENTENCE CONVERSION
# --------------------------------------------------

def transliterate_manglish(text: str) -> str:
    """
    Convert Manglish sentences into Malayalam script.

    Uses AI4Bharat IndicXlit locally.
    Does not require Gemini API calls.
    """

    if not text or not text.strip():
        return ""

    text = text.strip()

    if len(text) > 5000:
        raise ValueError(
            "Maximum 5000 characters allowed"
        )

    try:

        # Split English words while preserving
        # spaces, punctuation and line breaks.
        tokens = re.findall(
            r"[A-Za-z]+(?:'[A-Za-z]+)?|[^A-Za-z]+",
            text
        )

        converted_tokens = []

        for token in tokens:

            # Convert Manglish words
            if re.fullmatch(
                r"[A-Za-z]+(?:'[A-Za-z]+)?",
                token
            ):

                converted = transliterate_word(token)

                converted_tokens.append(converted)

            else:

                # Keep punctuation and whitespace unchanged
                converted_tokens.append(token)

        converted_text = "".join(converted_tokens)

        if not converted_text.strip():
            raise RuntimeError(
                "Transliteration returned empty text"
            )

        logger.info(
            "Manglish conversion completed successfully."
        )

        return converted_text

    except ValueError:
        raise

    except Exception as error:

        logger.exception(
            "IndicXlit sentence transliteration failed."
        )

        raise RuntimeError(
            f"Malayalam transliteration failed: {error}"
        ) from error
if __name__ == "__main__":
    test_inputs = [
        "enikku",
        "enikku malayalam ishtamaanu",
        "ninte peru enthaanu",
        "nayan bakshanam kaichu",
    ]

    for item in test_inputs:
        print("INPUT :", item)
        print("OUTPUT:", transliterate_manglish(item))
        print("-" * 40)