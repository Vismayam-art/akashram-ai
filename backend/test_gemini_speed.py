
import os
import time
from dotenv import load_dotenv
from google import genai

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

models = [
    "gemini-2.5-flash-lite",
]

test_sentences = [
    # Correct Malayalam sentences
    "ഞാൻ എല്ലാ ദിവസവും പുസ്തകം വായിക്കുന്നു.",
    "അവൾ സ്കൂളിലേക്ക് പോയി.",
    "എന്റെ അമ്മ വളരെ സ്നേഹമുള്ളവളാണ്.",
    "ഇന്ന് കാലാവസ്ഥ വളരെ മനോഹരമാണ്.",
    "ഞങ്ങൾ ഇന്നലെ കടയിൽ പോയി.",
    "എനിക്ക് സുഖമാണ്, നന്ദി.",

    # Sentences with intentional spelling mistakes
    "എനിക്ക് മലയാളം എഴുതാൻ ഇഷ്ടമാണ.",
    "അവൻ സ്കൂളിൽ പോകുനു.",
    "ഞാൻ പുസ്തകം വയിക്കുന്നു.",
    "അവൾ ഭക്ഷണം കഴിക്കുനു.",
    "ഇന്ന് നല്ല മഴ പെയ്യുനു.",

    # Everyday conversational Malayalam
    "നാളെ നമ്മൾ ഒരുമിച്ച് യാത്ര പോകാം.",
    "നിനക്ക് ഇന്ന് കോളേജിൽ ക്ലാസ് ഉണ്ടോ?",
    "എനിക്ക് പുതിയ കാര്യങ്ങൾ പഠിക്കാൻ ഇഷ്ടമാണ്.",
    "അച്ഛൻ ജോലിക്ക് പോയിരിക്കുന്നു.",

    # Longer sentences
    "വിദ്യാഭ്യാസം മനുഷ്യന്റെ ജീവിതത്തിൽ വളരെ പ്രധാനപ്പെട്ട പങ്ക് വഹിക്കുന്നു.",
    "സാങ്കേതികവിദ്യ നമ്മുടെ ദൈനംദിന ജീവിതത്തെ വളരെയധികം മാറ്റിയിരിക്കുന്നു.",
    "പ്രകൃതിയെ സംരക്ഷിക്കുന്നത് ഓരോ മനുഷ്യന്റെയും ഉത്തരവാദിത്തമാണ്.",

    # Context and regional expressions
    "എന്താ വിശേഷം, സുഖമാണോ?",
    "നമ്മൾ വൈകുന്നേരം വീട്ടിൽ കാണാം.",
    "അവിടെ എല്ലാവരും സന്തോഷത്തോടെ ജീവിക്കുന്നു.",

    # Longer paragraph
    "മലയാളം വളരെ മനോഹരമായ ഭാഷയാണ്. കേരളത്തിന്റെ സംസ്കാരവും പാരമ്പര്യവും "
    "ഈ ഭാഷയിലൂടെ പ്രകടമാകുന്നു. ഓരോ ദിവസവും പുതിയ വാക്കുകൾ പഠിക്കുന്നത് "
    "നമ്മുടെ ഭാഷാപരിജ്ഞാനം മെച്ചപ്പെടുത്തുന്നു.",
]




with open("gemini_test_results.txt", "w", encoding="utf-8") as file:
    for model in models:
        print(f"\nTesting model: {model}")
        file.write(f"\n{'=' * 50}\nMODEL: {model}\n{'=' * 50}\n")

        for index, test_text in enumerate(test_sentences, start=1):
            time.sleep(7)
            prompt = f"""
Check this Malayalam sentence for genuine spelling mistakes.
Preserve its original meaning and regional expressions.
Return the corrected sentence only.

Sentence: {test_text}
"""

            print(f"\nSentence {index}: {test_text}")
            start = time.perf_counter()

            try:
                response = client.models.generate_content(
                    model=model,
                    contents=prompt
                )

                elapsed = time.perf_counter() - start
                result = response.text or ""

                print(f"Time: {elapsed:.2f} seconds")
                print("Result:", result)

                file.write(f"\nSentence {index}: {test_text}\n")
                file.write(f"Response: {result}\n")
                file.write(f"Time: {elapsed:.2f} seconds\n")

            except Exception as error:
                elapsed = time.perf_counter() - start
                print(f"Failed: {error}")
                file.write(f"\nSentence {index}: FAILED - {error}\n")
                file.write(f"Time: {elapsed:.2f} seconds\n")

print("\nTesting completed!")
