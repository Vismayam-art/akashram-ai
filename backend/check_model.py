
import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

model_name = os.getenv("GEMINI_MODEL")

try:
    model = client.models.get(model=model_name)

    print("Model verification successful!")
    print("Model name:", model.name)
    print("Display name:", model.display_name)

except Exception as error:
    print("Model verification failed:")
    print(error)
