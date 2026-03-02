/** Mirrors core/config.py AppConfig / settings.yaml */

export interface ClipDuration {
    min: number;
    max: number;
}

export interface PipelineSettings {
    engine: string;
    min_clips: number;
    max_clips: number;
    clip_duration: ClipDuration;
    structure: string;
}

export interface VideoSettings {
    output_quality: string;
    max_saturation: number;
    max_contrast: number;
    face_tracking: boolean;
    subtitles: boolean;
}

export interface PlatformSettings {
    enabled: boolean;
    resolution: string;
    color_style: string;
}

export interface VisualEffects {
    zoom_on_hook: boolean;
    zoom_on_climax: boolean;
    shake_on_impact: boolean;
    vignette: boolean;
}

export interface AudioEffects {
    sfx_enabled: boolean;
    bass_drop_on_punchline: boolean;
    whoosh_on_transition: boolean;
    riser_before_hook: boolean;
}

export interface TransitionSettings {
    style: string;
    duration: number;
}

export interface EffectsSettings {
    visual: VisualEffects;
    audio: AudioEffects;
    transitions: TransitionSettings;
}

export interface AppSettings {
    pipeline: PipelineSettings;
    video: VideoSettings;
    platforms: Record<string, PlatformSettings>;
    effects: EffectsSettings;
}

/** Default settings matching settings.yaml */
export const DEFAULT_SETTINGS: AppSettings = {
    pipeline: {
        engine: 'auto',
        min_clips: 3,
        max_clips: 7,
        clip_duration: { min: 15, max: 60 },
        structure: 'episodic',
    },
    video: {
        output_quality: 'high',
        max_saturation: 1.2,
        max_contrast: 1.1,
        face_tracking: true,
        subtitles: true,
    },
    platforms: {
        tiktok: { enabled: true, resolution: '1080x1920', color_style: 'vibrant' },
        reels: { enabled: true, resolution: '1080x1920', color_style: 'warm' },
        facebook: { enabled: true, resolution: '1080x1350', color_style: 'cinematic' },
    },
    effects: {
        visual: {
            zoom_on_hook: true,
            zoom_on_climax: true,
            shake_on_impact: true,
            vignette: true,
        },
        audio: {
            sfx_enabled: true,
            bass_drop_on_punchline: true,
            whoosh_on_transition: true,
            riser_before_hook: true,
        },
        transitions: {
            style: 'crossfade',
            duration: 0.3,
        },
    },
};
