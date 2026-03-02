/** Represents a request to start a new clipping job */
export interface JobRequest {
  url: string;
  engine: EngineType;
}

/** Available AI engines */
export type EngineType = 'auto' | 'gemini' | 'deepseek' | 'qwen' | 'groq';

/** Engine display metadata */
export interface EngineOption {
  value: EngineType;
  label: string;
  description: string;
  icon: string;
}

/** All available engine options for the UI */
export const ENGINE_OPTIONS: EngineOption[] = [
  { value: 'auto', label: 'Auto', description: 'Smart fallback: Gemini → DeepSeek → Qwen → Groq', icon: '⚡' },
  { value: 'gemini', label: 'Gemini', description: 'Google Gemini 2.0 Flash', icon: '💎' },
  { value: 'deepseek', label: 'DeepSeek', description: 'DeepSeek V3', icon: '🔮' },
  { value: 'qwen', label: 'Qwen', description: 'Alibaba Qwen Plus', icon: '🐉' },
  { value: 'groq', label: 'Groq (Llama)', description: 'Groq Llama 3.3 70B', icon: '🦙' },
];

/** Current pipeline step in the processing */
export type JobStepId =
  | 'downloading'
  | 'transcribing'
  | 'analyzing'
  | 'effects'
  | 'editing'
  | 'exporting';

/** Visual representation of a pipeline step */
export interface JobStep {
  id: JobStepId;
  label: string;
  icon: string;
  status: 'pending' | 'active' | 'completed' | 'error';
}

/** Default pipeline steps */
export const PIPELINE_STEPS: JobStep[] = [
  { id: 'downloading', label: 'Downloading', icon: '📥', status: 'pending' },
  { id: 'transcribing', label: 'Transcribing', icon: '📝', status: 'pending' },
  { id: 'analyzing', label: 'AI Analysis', icon: '🧠', status: 'pending' },
  { id: 'effects', label: 'Effects', icon: '🎨', status: 'pending' },
  { id: 'editing', label: 'Editing', icon: '✂️', status: 'pending' },
  { id: 'exporting', label: 'Exporting', icon: '📦', status: 'pending' },
];

/** Job status returned by the API */
export type JobStatusType = 'queued' | 'processing' | 'completed' | 'failed';

/** Full job status response */
export interface JobStatus {
  job_id: string;
  status: JobStatusType;
  current_step: JobStepId;
  progress: number; // 0-100
  error?: string;
}

/** A single log entry */
export interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
}
