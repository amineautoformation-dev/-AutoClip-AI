import os
import json
import time
import requests
from engines.base import AIEngine

class DeepSeekEngine(AIEngine):
    MAX_RETRIES = 3

    @property
    def name(self) -> str:
        return "DeepSeek"

    @property
    def env_key(self) -> str:
        return "DEEPSEEK_API_KEY"

    def is_available(self) -> bool:
        return bool(os.getenv(self.env_key))

    def call_json(self, prompt: str, system_prompt: str = "Tu es un expert.", temperature: float = 0.3) -> dict | None:
        api_key = os.getenv(self.env_key)
        if not api_key:
            return None

        url = "https://api.deepseek.com/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        
        full_system = f"{system_prompt}\nRÉPONDS UNIQUEMENT EN JSON VALIDE SANS BALISE MARKDOWN."
        
        data = {
            "model": "deepseek-chat",
            "messages": [
                {"role": "system", "content": full_system},
                {"role": "user", "content": prompt}
            ],
            "temperature": temperature,
            "response_format": {"type": "json_object"}
        }

        for attempt in range(1, self.MAX_RETRIES + 1):
            try:
                print(f"   📡 DeepSeek tentative {attempt}/{self.MAX_RETRIES} (timeout 180s)...")
                response = requests.post(url, headers=headers, json=data, timeout=180)
                response.raise_for_status()
                result_json = response.json()
                raw_text = result_json["choices"][0]["message"]["content"]
                
                cleaned = self._clean_json_response(raw_text)
                return json.loads(cleaned)

            except (requests.exceptions.Timeout, requests.exceptions.ConnectionError) as e:
                print(f"   ⏳ DeepSeek timeout/connexion (tentative {attempt}/{self.MAX_RETRIES}) : {e}")
                if attempt < self.MAX_RETRIES:
                    wait = 5 * attempt
                    print(f"   🔄 Nouvelle tentative dans {wait}s...")
                    time.sleep(wait)
                else:
                    print(f"❌ DeepSeek : échec après {self.MAX_RETRIES} tentatives.")
                    return None
            except requests.exceptions.HTTPError as e:
                print(f"❌ Erreur HTTP avec Deepseek : {e}")
                if e.response is not None:
                    print(f"Details : {e.response.text}")
                return None
            except Exception as e:
                print(f"❌ Erreur avec DeepSeek : {e}")
                return None
