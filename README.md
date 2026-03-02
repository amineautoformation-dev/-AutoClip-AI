<div align="center">
  <img src="https://raw.githubusercontent.com/tandpfun/skill-icons/main/icons/Python-Dark.svg" width="40" hspace="5">
  <img src="https://raw.githubusercontent.com/tandpfun/skill-icons/main/icons/Docker.svg" width="40" hspace="5">
  <img src="https://img.icons8.com/color/48/000000/ffmpeg.png" width="40" hspace="5">
  <h1>🎬 AutoClip-AI</h1>
  <p><strong>Transformez vos vidéos YouTube longues en Shorts viraux avec la puissance des LLMs.</strong></p>
  <p><em>Un pipeline complet 100% automatisé : Téléchargement → Transcription → Analyse IA (Hooks & Viralité) → Montage FFmpeg → Export Multi-Plateforme (TikTok, Reels, Shorts).</em></p>
</div>

<br>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.11+-blue.svg" alt="Python">
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED.svg?logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/Architecture-Modulaire-brightgreen.svg" alt="Architecture">
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License">
</p>

---

## 🔥 Pourquoi AutoClip-AI ?

Le montage de clips au format court nécessite un temps précieux de visionnage, d'identification des moments forts ("hooks"), de color-grading, et de placement des sous-titres dynamiques. 

**AutoClip-AI** délègue toutes ces décisions à une Intelligence Artificielle (DeepSeek, Gemini, Qwen ou Llama) qui agit comme un véritable **Directeur Artistique**. Le système génère automatiquement une "Energy Map" (Carte d'intensité) et l'applique au montage vidéo final via FFmpeg (Zooms, Tremblements, Color grading, SFX).

### 💡 Cas d'usage (Use Cases)

1. **Podcasteurs & Interviewers 🎙️** : 
   - *Problème :* Vous avez un épisode d'une heure. Trouver les 5 meilleures citations est long.
   - *Solution :* Entrez l'URL. AutoClip-AI détectera les meilleures punchlines, les isolera, centrera le visage de l'orateur, et ajoutera des sous-titres percutants.
2. **Créateurs de Contenu "React" & Actu 📰** : 
   - *Problème :* Faut sortir le clip avant tout le monde sur TikTok.
   - *Solution :* L'application génère un clip avec un "Flash" visuel sur le Hook (les 3 premières secondes) pour retenir l'attention, et ajoute un "Bass drop" sur la punchline finale.
3. **Agences Marketing / Community Managers 📢** : 
   - *Problème :* Vous devez publier sur TikTok, Instagram Reels ET Facebook Shorts. Chacun a ses règles de "Safe Zones" et ses descriptions SEO.
   - *Solution :* AutoClip-AI génère un rendu et un dossier SEO avec descriptions et `#hashtags` adaptés pour CHAQUE réseau, avec 3 exports vidéos différents optimisés (Loudness -14 LUFS).

---

## ✨ Fonctionnalités Clés

*   🤖 **Moteurs IA Auto-Fallbacks** : Le cœur de l'analyse est abstrait. Demandez à Gemini. S'il atteint son quota, le système bascule de façon transparente sur DeepSeek (V3), puis sur Alibaba Qwen, puis sur Groq Llama 3.3.
*   📐 **Face Tracking Intelligent (MediaPipe)** : Détecte l'orateur principal dans une vidéo paysage (16:9) pour garantir que le crop vertical (9:16) le conserve parfaitement au centre sans "tête coupée".
*   🎬 **Montage "Hormozi-Style" Automatisé** :
    - Sous-titres immenses (.ASS) de 2 à 4 mots max par ligne.
    - Transitions cut-rapides.
    - Sound Effects (Whoosh, Riser, Bass Drops) placés dynamiquement via IA.
    - Normalisation Audio Pro (Broadcasting Loudnorm -14 LUFS).
*   ⚙️ **Zéro Hardcode (`settings.yaml`)** : Personnalisez les durées de vos clips, la saturation de la vidéo, ou désactivez une plateforme TikTok sans toucher au code python de la pipeline.

---

## 🚀 Démarrage Rapide

### 1. Prérequis
- [Docker Desktop](https://docs.docker.com/get-docker/) installé et **démarré**.
- [Node.js](https://nodejs.org/) (v18+) pour le frontend Angular.

### 2. Installation
```bash
git clone https://github.com/votre_profil/AutoClip-AI.git
cd AutoClip-AI
cp .env.example .env
```
👉 *Ouvrez le fichier `.env` et renseignez au moins **une** clé API (ex: `DEEPSEEK_API_KEY`). Nous recommandons d'ajouter `GROQ_API_KEY` pour que la transcription Whisper soit ultra-rapide.*

### 3. Lancement (Mode Web UI — Recommandé)

**Backend** (API FastAPI via Docker) :
```bash
docker-compose up --build -d
```
Le serveur API sera accessible sur `http://localhost:8000` (docs Swagger : `http://localhost:8000/docs`).

**Frontend** (Angular) :
```bash
cd frontend
npm install
npm start
```
L'interface web sera accessible sur **`http://localhost:4200`**.

> 💡 Le proxy Angular (`proxy.conf.json`) redirige automatiquement les appels `/api` vers le backend Docker sur le port 8000.

### 4. Lancement (Mode CLI)

Si vous préférez la ligne de commande sans interface graphique :
```bash
# Lancement classique (moteur par défaut depuis settings.yaml)
python manage.py run clipping-env --url "https://youtube.com/watch?v=VOTRE_VIDEO"

# Forcer un moteur IA spécifique
python manage.py run clipping-env --url "https://youtube.com/watch?v=..." --engine deepseek
```

### 5. Arrêt
```bash
# Arrêter le backend Docker
docker-compose down

# Arrêter le frontend (Ctrl+C dans le terminal, ou)
# Fermer le terminal qui exécute npm start
```

---

## 📂 Structure du résultat (Vos Clips)

L'application crée à la racine un dossier `downloads/` au nom de votre vidéo. Vous y trouverez vos chefs-d'œuvre prêts à publier, classés intelligemment :

```text
downloads/Titre_De_La_Video/
├── tiktok/
│   ├── 1_Part_1_Titre_Choc.mp4
│   └── 1_Part_1_Titre_Choc.txt   <-- [Contient la Description UI + Hashtags TikTok générés par l'IA]
├── reels/
│   ├── 1_Part_1_Titre_Choc.mp4
│   └── 1_Part_1_Titre_Choc.txt   <-- [SEO ciblé pour l'algo Instagram]
└── facebook/
    ├── 1_Part_1_Titre_Choc.mp4
    └── 1_Part_1_Titre_Choc.txt
```

---

## 🛠️ Architecture Technique (Pour les Devs)

Ce projet est architecturé autour de la résilience et de la validation stricte via **Pydantic**. Chaque retour LLM est un JSON parsé rigoureusement (`schemas.py`) pour interdire la corruption du montage FFmpeg.

1. **Acquisition (`downloader.py`)** : Bypass des DRM et extraction du `.mp4` 1080p et de la piste `.mp3` (48kbps mono, optimisé requêtes API).
2. **Transcription (`transcriber.py`)** : Transcription Verbose JSON avec timecodes millimétrés (via Groq Whisper).
3. **Engine Manager (`engines/`)** : Orchestrateur abstrait de classes IA avec logique de Rate-Limits et Failovers immédiats.
4. **Analyzer & Director (`analyzer.py` / `effects_director.py`)** : Interrogation du LLM pour segmenter thématiquement la vidéo (Hooks de 3s, climax) et attribution du modèle de colorimétrie dynamique.
5. **Clipper FFmpeg (`clipper.py`)** : Le cœur nucléaire. Construit des filtres complexes (Complex filters map) pour incruster les sous-titres, mixer les pistes SFX contextuelles, lisser le volume LRA et exporter dans les 3 formats en parallèle.

---

## 🤝 Contribuer

Les Pull Requests sont plus que bienvenues ! Que ce soit pour :
- Implémenter le support d'une nouvelle IA (Grok 3, Anthropic Claude) dans le module `engines/`.
- Ajouter de nouveaux effets vidéos innovants dans `effects_director.py` (Glitch effects, blur cut, overlay etc.).

Veuillez créer une issue pour discuter de l'apport architectural avant la soumission.

## 📄 Licence
Ce projet est sous licence **MIT**. Vous êtes libre de l'utiliser, y compris commercialement. Voir le fichier `LICENSE` pour plus de détails.
