"""
Module client partagé pour l'API Alibaba Cloud Model Studio (DashScope).
DashScope utilise un endpoint compatible OpenAI.
Modèle utilisé : qwen-plus (Qwen, Region Singapore)
"""
import os
import json
import requests


ALIBABA_API_URL = "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions"
ALIBABA_MODEL = "qwen-plus"


def call_alibaba(prompt, system_prompt="Tu es un assistant expert. Réponds UNIQUEMENT en JSON valide.", temperature=0.3):
    """
    Appelle l'API Alibaba Cloud Model Studio (compatible OpenAI).
    Retourne le texte brut de la réponse, ou None en cas d'erreur.
    """
    api_key = os.getenv("ALIBABA_API_KEY")
    if not api_key:
        return None
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "model": ALIBABA_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt}
        ],
        "temperature": temperature,
        "response_format": {"type": "json_object"}
    }
    
    try:
        response = requests.post(ALIBABA_API_URL, headers=headers, json=payload, timeout=120)
        
        if response.status_code == 200:
            text = response.json().get("choices", [{}])[0].get("message", {}).get("content", "")
            return text
        else:
            print(f"❌ Alibaba Qwen ({response.status_code}): {response.text[:200]}")
            return None
    except Exception as e:
        print(f"❌ Erreur Alibaba Qwen : {e}")
        return None


def call_alibaba_json(prompt, system_prompt="Tu es un assistant expert. Réponds UNIQUEMENT en JSON valide.", temperature=0.3):
    """
    Appelle Alibaba Qwen et parse la réponse en JSON.
    Retourne un dict ou None.
    """
    text = call_alibaba(prompt, system_prompt, temperature)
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
        print(f"❌ Alibaba Qwen JSON invalide : {e}")
        return None
