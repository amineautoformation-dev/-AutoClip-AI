/** Platform types supported */
export type PlatformType = 'tiktok' | 'reels' | 'facebook';

/** SEO data for a single platform clip */
export interface PlatformSEO {
    title: string;
    description: string;
    hashtags: string;
}

/** A single clip with per-platform data */
export interface ClipResult {
    clip_index: number;
    original_title: string;
    viral_score: number;
    duration: number;
    platforms: Partial<Record<PlatformType, PlatformClip>>;
}

/** Platform-specific clip data */
export interface PlatformClip {
    video_url: string;
    download_url: string;
    seo: PlatformSEO;
}

/** Full results response from the API */
export interface JobResults {
    job_id: string;
    video_title: string;
    total_clips: number;
    enabled_platforms?: PlatformType[];
    clips: ClipResult[];
}

/** Platform display metadata */
export interface PlatformTab {
    id: PlatformType;
    label: string;
    icon: string;
    color: string;
}

export const PLATFORM_TABS: PlatformTab[] = [
    { id: 'tiktok', label: 'TikTok', icon: '🎵', color: '#ff0050' },
    { id: 'reels', label: 'Reels', icon: '📸', color: '#e1306c' },
    { id: 'facebook', label: 'Facebook', icon: '📘', color: '#1877f2' },
];
