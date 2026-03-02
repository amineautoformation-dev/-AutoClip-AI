"""
AutoClip-AI — FastAPI Server
Wraps the existing CLI pipeline into REST API endpoints
consumed by the Angular frontend.

Endpoints:
  POST /api/run           → Start a new clipping job
  GET  /api/status/{id}   → Get job status + progress
  GET  /api/logs/{id}     → Get job logs
  GET  /api/results/{id}  → Get final results (clips + SEO)
  GET  /api/settings      → Get current settings
  POST /api/settings      → Update settings

Run:
  pip install fastapi uvicorn python-multipart
  python api_server.py
"""

import os
import sys
import json
import uuid
import re
import threading
import time
import traceback
from datetime import datetime
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# ── Load env ──
load_dotenv(override=True)

# ── App ──
app = FastAPI(
    title="AutoClip-AI API",
    description="Transform YouTube videos into viral short-form clips",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://localhost:4201"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory job store ──
jobs: dict[str, dict] = {}

# ── Pydantic request/response models ──

class RunRequest(BaseModel):
    url: str
    engine: str = "auto"


class JobStatusResponse(BaseModel):
    job_id: str
    status: str  # queued | processing | completed | failed
    current_step: str = "downloading"
    progress: int = 0
    error: Optional[str] = None


class LogEntry(BaseModel):
    timestamp: str
    level: str
    message: str


# ── Helper: sanitize title ──
def _sanitize_title(title, default="video_clips"):
    if not title:
        return default
    title = title.replace(" ", "_").replace("/", "_").replace("\\", "_")
    title = re.sub(r'[^\w\-]', '', title, flags=re.UNICODE)
    return title[:100] if title else default


def _log(job_id: str, message: str, level: str = "info"):
    """Append a log entry to the job."""
    if job_id in jobs:
        jobs[job_id]["logs"].append({
            "timestamp": datetime.now().strftime("%H:%M:%S"),
            "level": level,
            "message": message,
        })


def _set_step(job_id: str, step: str, progress: int):
    """Update job current step and progress."""
    if job_id in jobs:
        jobs[job_id]["current_step"] = step
        jobs[job_id]["progress"] = progress


# ── Pipeline runner (runs in background thread) ──

def run_pipeline(job_id: str, url: str, engine: str):
    """Execute the full clipping pipeline in a background thread."""
    try:
        jobs[job_id]["status"] = "processing"
        _log(job_id, f"Starting pipeline for: {url}")
        _log(job_id, f"Engine: {engine}")

        # Reload config to pick up latest settings saved by the user
        from core.config import load_config
        import core.config as cfg_module
        cfg_module.settings = load_config()
        from core.config import settings

        preferred_engine = engine if engine != "auto" else settings.pipeline.engine

        # Log active settings for transparency
        active_platforms = [p for p, c in settings.platforms.items() if c.enabled]
        _log(job_id, f"⚙️ Settings: {settings.pipeline.min_clips}-{settings.pipeline.max_clips} clips, "
             f"{settings.pipeline.clip_duration.min}-{settings.pipeline.clip_duration.max}s, "
             f"platforms: {', '.join(active_platforms)}")

        # Create a log function that clipper/other modules can call
        def log_fn(message: str, level: str = "info"):
            _log(job_id, message, level)

        # Check API keys
        groq_api_key = os.getenv("GROQ_API_KEY")
        gemini_api_key = os.getenv("GEMINI_API_KEY")
        deepseek_api_key = os.getenv("DEEPSEEK_API_KEY")
        alibaba_api_key = os.getenv("ALIBABA_API_KEY")

        if not any([groq_api_key, gemini_api_key, deepseek_api_key, alibaba_api_key]):
            raise RuntimeError("No API keys configured (GEMINI / DEEPSEEK / ALIBABA / GROQ)")

        # ── STEP 1: Download ──
        _set_step(job_id, "downloading", 5)
        _log(job_id, "📥 Downloading video...")

        import downloader
        video_metadata = downloader.get_video_metadata(url)
        video_title = video_metadata.get("title", "video") if video_metadata else "video"
        _log(job_id, f"Video: {video_title}")

        video_file = downloader.download_video(url)
        if not video_file:
            raise RuntimeError("Download failed")

        audio_file = downloader.extract_audio(video_file)
        if not audio_file:
            raise RuntimeError("Audio extraction failed")

        _set_step(job_id, "downloading", 15)
        _log(job_id, "✅ Download complete")

        # Derive paths
        safe_folder_name = _sanitize_title(video_title)
        video_id = os.path.splitext(os.path.basename(video_file))[0]
        base_output_dir = f"downloads/{safe_folder_name}"
        os.makedirs(base_output_dir, exist_ok=True)

        transcription_json = f"{base_output_dir}/{video_id}_transcription.json"
        viral_json = f"{base_output_dir}/{video_id}_viral_moments.json"
        effects_json = f"{base_output_dir}/{video_id}_effects.json"
        seo_json = f"{base_output_dir}/{video_id}_seo.json"
        clips_dir = base_output_dir

        # ── STEP 2: Transcribe ──
        _set_step(job_id, "transcribing", 20)
        _log(job_id, "📝 Transcribing audio...")

        import transcriber
        transcription = transcriber.transcribe_audio(audio_file, groq_api_key, transcription_json)
        if not transcription:
            raise RuntimeError("Transcription failed")

        _set_step(job_id, "transcribing", 35)
        _log(job_id, "✅ Transcription complete")

        # ── STEP 3: AI Analysis ──
        _set_step(job_id, "analyzing", 40)
        _log(job_id, f"🧠 Analyzing viral moments (engine: {preferred_engine})...")

        import analyzer
        analysis = analyzer.analyze_transcription(
            transcription_json, viral_json, preferred_engine=preferred_engine
        )
        if not analysis:
            raise RuntimeError("AI analysis failed")

        # ── ENFORCE SETTINGS: clip count & duration ──
        clips_raw = analysis.get("clips", [])
        min_d = settings.pipeline.clip_duration.min
        max_d = settings.pipeline.clip_duration.max
        max_clips = settings.pipeline.max_clips

        _log(job_id, f"🤖 AI returned {len(clips_raw)} clips — enforcing settings...")

        # Filter by duration
        valid_clips = []
        for c in clips_raw:
            dur = float(c.get("end", 0)) - float(c.get("start", 0))
            if dur < min_d:
                _log(job_id, f"   ⏭️ Clip '{c.get('title', '?')}' skipped ({dur:.0f}s < {min_d}s min)")
            elif dur > max_d:
                # Trim the clip to max_d instead of skipping
                c["end"] = float(c["start"]) + max_d
                _log(job_id, f"   ✂️ Clip '{c.get('title', '?')}' trimmed to {max_d}s (was {dur:.0f}s)")
                valid_clips.append(c)
            else:
                valid_clips.append(c)

        # Sort by viral_score descending + limit to max_clips
        valid_clips.sort(key=lambda c: c.get("viral_score", 0), reverse=True)
        final_clips = valid_clips[:max_clips]
        # Re-sort by chronological order for proper sequencing
        final_clips.sort(key=lambda c: float(c.get("start", 0)))
        # Reindex
        for idx, c in enumerate(final_clips):
            c["clip_index"] = idx + 1

        analysis["clips"] = final_clips
        # Save the enforced version back to the JSON
        with open(viral_json, "w", encoding="utf-8") as f:
            json.dump(analysis, f, indent=4, ensure_ascii=False)

        n_clips = len(final_clips)
        _set_step(job_id, "analyzing", 55)
        _log(job_id, f"✅ {n_clips} clip(s) retained after enforcement")

        # ── STEP 4: Effects ──
        _set_step(job_id, "effects", 60)
        _log(job_id, "🎨 Generating effects plan...")

        import effects_director
        effects_plan = effects_director.generate_effects_plan(
            viral_json, effects_json, preferred_engine=preferred_engine
        )

        _set_step(job_id, "effects", 70)
        _log(job_id, "✅ Effects plan ready")

        # ── STEP 5: Editing ──
        _set_step(job_id, "editing", 75)
        _log(job_id, f"✂️ Editing {n_clips} clip(s) for {len(active_platforms)} platform(s)...")

        import clipper
        clipper.process_clips(video_file, viral_json, transcription_json, clips_dir, effects_plan, log_fn=log_fn)

        _set_step(job_id, "editing", 85)
        _log(job_id, "✅ Clips edited")

        # ── STEP 6: SEO / Export ──
        _set_step(job_id, "exporting", 90)
        _log(job_id, "🔍 Generating SEO descriptions...")

        import seo_generator
        seo_result = seo_generator.generate_seo(
            url, video_metadata, viral_json, transcription_json,
            seo_json, clips_dir, preferred_engine=preferred_engine
        )

        _set_step(job_id, "exporting", 100)
        _log(job_id, "✅ SEO descriptions generated")

        # ── Store results ──
        jobs[job_id]["status"] = "completed"
        jobs[job_id]["results"] = {
            "video_title": video_title,
            "clips_dir": clips_dir,
            "seo_json": seo_json,
            "viral_json": viral_json,
            "effects_json": effects_json,
        }
        _log(job_id, "🎉 Pipeline complete!")

    except Exception as e:
        jobs[job_id]["status"] = "failed"
        jobs[job_id]["error"] = str(e)
        _log(job_id, f"💥 Error: {e}", "error")
        traceback.print_exc()


# ── API Endpoints ──

@app.post("/api/run")
def start_job(request: RunRequest):
    """Start a new clipping job."""
    job_id = str(uuid.uuid4())[:8]
    jobs[job_id] = {
        "job_id": job_id,
        "url": request.url,
        "engine": request.engine,
        "status": "queued",
        "current_step": "downloading",
        "progress": 0,
        "error": None,
        "logs": [],
        "results": None,
    }

    # Run pipeline in background thread
    thread = threading.Thread(target=run_pipeline, args=(job_id, request.url, request.engine))
    thread.daemon = True
    thread.start()

    return {"job_id": job_id}


@app.get("/api/status/{job_id}")
def get_status(job_id: str):
    """Get current status of a job."""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    job = jobs[job_id]
    return JobStatusResponse(
        job_id=job_id,
        status=job["status"],
        current_step=job["current_step"],
        progress=job["progress"],
        error=job.get("error"),
    )


@app.get("/api/logs/{job_id}")
def get_logs(job_id: str):
    """Get logs for a job."""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    return jobs[job_id]["logs"]


@app.get("/api/results/{job_id}")
def get_results(job_id: str):
    """Get results for a completed job."""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    job = jobs[job_id]
    if job["status"] != "completed":
        raise HTTPException(status_code=400, detail="Job not yet completed")

    result_meta = job["results"]
    clips_dir = result_meta["clips_dir"]
    seo_json = result_meta["seo_json"]

    # Reload settings to get enabled platforms
    from core.config import settings
    enabled_platforms = [p for p, c in settings.platforms.items() if c.enabled]

    # Load SEO data
    seo_data = {}
    if os.path.exists(seo_json):
        with open(seo_json, "r", encoding="utf-8") as f:
            seo_data = json.load(f)

    # Also load viral_moments for actual duration/score
    viral_data = {}
    viral_json = result_meta.get("viral_json", "")
    if os.path.exists(viral_json):
        with open(viral_json, "r", encoding="utf-8") as f:
            viral_data = json.load(f)
    viral_clips = {c.get("clip_index"): c for c in viral_data.get("clips", [])}

    # Build clips list with per-platform data
    clips = []
    for clip_seo in seo_data.get("clips", []):
        clip_index = clip_seo.get("clip_index", 1)
        platforms = {}

        # Only include enabled platforms
        for platform in enabled_platforms:
            platform_dir = os.path.join(clips_dir, platform)
            # Find the video file for this clip/platform
            video_url = ""
            download_url = ""
            if os.path.isdir(platform_dir):
                for fname in os.listdir(platform_dir):
                    if fname.endswith((".mp4", ".webm")) and fname.startswith(f"{clip_index}_"):
                        video_url = f"/api/download/{job_id}/{platform}/{fname}"
                        download_url = f"/api/download/{job_id}/{platform}/{fname}"
                        break

            p_seo = clip_seo.get("platforms", {}).get(platform, {})
            platforms[platform] = {
                "video_url": video_url,
                "download_url": download_url,
                "seo": {
                    "title": p_seo.get("title", ""),
                    "description": p_seo.get("description", ""),
                    "hashtags": p_seo.get("hashtags", ""),
                },
            }

        # Get actual duration and score from viral_moments
        vc = viral_clips.get(clip_index, {})
        actual_duration = float(vc.get("end", 0)) - float(vc.get("start", 0)) if vc else 30

        clips.append({
            "clip_index": clip_index,
            "original_title": clip_seo.get("original_title", f"Clip {clip_index}"),
            "viral_score": vc.get("viral_score", 8),
            "duration": round(actual_duration, 1),
            "platforms": platforms,
        })

    return {
        "job_id": job_id,
        "video_title": result_meta["video_title"],
        "total_clips": len(clips),
        "enabled_platforms": enabled_platforms,
        "clips": clips,
    }


@app.get("/api/download/{job_id}/{platform}/{filename}")
def download_file(job_id: str, platform: str, filename: str):
    """Serve a clip video file for download."""
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")

    job = jobs[job_id]
    if job["status"] != "completed" or not job.get("results"):
        raise HTTPException(status_code=400, detail="Job not yet completed")

    clips_dir = job["results"]["clips_dir"]
    file_path = os.path.join(clips_dir, platform, filename)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail=f"File not found: {platform}/{filename}")

    return FileResponse(
        path=file_path,
        media_type="video/mp4",
        filename=filename,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.get("/api/settings")
def get_settings():
    """Get current pipeline settings."""
    from core.config import settings
    return {
        "pipeline": {
            "engine": settings.pipeline.engine,
            "min_clips": settings.pipeline.min_clips,
            "max_clips": settings.pipeline.max_clips,
            "clip_duration": {
                "min": settings.pipeline.clip_duration.min,
                "max": settings.pipeline.clip_duration.max,
            },
            "structure": settings.pipeline.structure,
        },
        "video": {
            "output_quality": settings.video.output_quality,
            "max_saturation": settings.video.max_saturation,
            "max_contrast": settings.video.max_contrast,
            "face_tracking": settings.video.face_tracking,
            "subtitles": settings.video.subtitles,
        },
        "platforms": {
            name: {
                "enabled": p.enabled,
                "resolution": p.resolution,
                "color_style": p.color_style,
            }
            for name, p in settings.platforms.items()
        },
        "effects": {
            "visual": {
                "zoom_on_hook": settings.effects.visual.zoom_on_hook,
                "zoom_on_climax": settings.effects.visual.zoom_on_climax,
                "shake_on_impact": settings.effects.visual.shake_on_impact,
                "vignette": settings.effects.visual.vignette,
            },
            "audio": {
                "sfx_enabled": settings.effects.audio.sfx_enabled,
                "bass_drop_on_punchline": settings.effects.audio.bass_drop_on_punchline,
                "whoosh_on_transition": settings.effects.audio.whoosh_on_transition,
                "riser_before_hook": settings.effects.audio.riser_before_hook,
            },
            "transitions": {
                "style": settings.effects.transitions.style,
                "duration": settings.effects.transitions.duration,
            },
        },
    }


@app.post("/api/settings")
def save_settings(data: dict):
    """Save settings to config/settings.yaml."""
    import yaml
    config_path = "config/settings.yaml"
    try:
        with open(config_path, "w", encoding="utf-8") as f:
            yaml.dump(data, f, default_flow_style=False, allow_unicode=True)

        # Reload config
        from core.config import load_config
        import core.config as cfg_module
        cfg_module.settings = load_config()

        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save settings: {e}")


# ── Entry point ──
if __name__ == "__main__":
    import uvicorn

    print("=" * 50)
    print("🚀 AutoClip-AI API Server")
    print("=" * 50)
    print("  📡  http://localhost:8000")
    print("  📚  http://localhost:8000/docs")
    print("=" * 50)

    uvicorn.run(app, host="0.0.0.0", port=8000)
