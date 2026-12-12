
import requests
import json


class LLMService:

    def __init__(
        self,
        model="qwen2.5:3b",
        base_url="http://localhost:11434"
    ):
        self.model = model
        self.base_url = base_url

    def generate_response(self, prompt):

        response = requests.post(
            f"{self.base_url}/api/generate",
            json={
                "model": self.model,
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.2
                }
            },
            timeout=180
        )

        response.raise_for_status()

        return response.json()["response"].strip()

    def generate_stream(self, prompt):

        response = requests.post(
            f"{self.base_url}/api/generate",
            json={
                "model": self.model,
                "prompt": prompt,
                "stream": True,
                "options": {
                    "temperature": 0.2
                }
            },
            stream=True,
            timeout=(10, 180)
        )

        response.raise_for_status()

        try:
            for line in response.iter_lines():

                if not line:
                    continue

                data = json.loads(line)

                if data.get("response"):
                    yield data["response"]

                if data.get("done"):
                    break

        finally:
            response.close()
