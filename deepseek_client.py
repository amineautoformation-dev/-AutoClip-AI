"""
Module client partagé pour l'API DeepSeek.
DeepSeek utilise un endpoint compatible OpenAI, ce qui le rend très simple à intégrer.
Modèle utilisé : deepseek-chat (DeepSeek-V3, 671B params)
"""
import os
import json
import requests


DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions"
DEEPSEEK_MODEL = "deepseek-chat"


def call_deepseek(prompt, system_prompt="Tu es un assistant expert. Réponds UNIQUEMENT en JSON valide.", temperature=0.3):
    """
    Appelle l'API DeepSeek (compatible OpenAI).
    Retourne le texte brut de la réponse, ou None en cas d'erreur.
    """
    api_key = os.getenv("DEEPSEEK_API_KEY")
    if not api_key:
        return None
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "model": DEEPSEEK_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt}
        ],
        "temperature": temperature,
        "response_format": {"type": "json_object"}
    }
    
    try:
        response = requests.post(DEEPSEEK_API_URL, headers=headers, json=payload, timeout=120)
        
        if response.status_code == 200:
            text = response.json().get("choices", [{}])[0].get("message", {}).get("content", "")
            return text
        else:
            print(f"❌ DeepSeek ({response.status_code}): {response.text[:200]}")
            return None
    except Exception as e:
        print(f"❌ Erreur DeepSeek : {e}")
        return None


def call_deepseek_json(prompt, system_prompt="Tu es un assistant expert. Réponds UNIQUEMENT en JSON valide.", temperature=0.3):
    """
    Appelle DeepSeek et parse la réponse en JSON.
    Retourne un dict ou None.
    """
    text = call_deepseek(prompt, system_prompt, temperature)
    if not text:
        return None
    
    # Nettoyage markdown
    if text.startswith("```json"):
        text = text.replace("```json", "", 1)
    if text.startswith("```"):
        text = text.replace("```", "", 1)
    if text.endswith("```"):
        text = text.rsplit("```", 1)[0]
    
    try:
        return json.loads(text.strip())
    except json.JSONDecodeError as e:
        print(f"❌ DeepSeek JSON invalide : {e}")
        return None
