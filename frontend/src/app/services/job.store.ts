import { Injectable, signal, computed, inject, DestroyRef } from '@angular/core';
import { ApiService } from './api.service';
import { JobStatus, JobStepId, LogEntry, PIPELINE_STEPS, JobStep, EngineType } from '../models/job.model';
import { JobResults } from '../models/results.model';
import { ToastService } from '../core/services/toast.service';

/**
 * Signal-based state store for job processing.
 * Manages the current job lifecycle: submission → polling → results.
 */
@Injectable({ providedIn: 'root' })
export class JobStore {
    private api = inject(ApiService);
    private toast = inject(ToastService);
    private destroyRef = inject(DestroyRef);
    private pollingInterval: ReturnType<typeof setInterval> | null = null;

    // ── State Signals ──
    private _jobId = signal<string | null>(null);
    private _status = signal<JobStatus | null>(null);
    private _logs = signal<LogEntry[]>([]);
    private _results = signal<JobResults | null>(null);
    private _isSubmitting = signal(false);
    private _error = signal<string | null>(null);

    // ── Public Selectors ──
    readonly jobId = computed(() => this._jobId());
    readonly status = computed(() => this._status());
    readonly logs = computed(() => this._logs());
    readonly results = computed(() => this._results());
    readonly isSubmitting = computed(() => this._isSubmitting());
    readonly error = computed(() => this._error());

    readonly isProcessing = computed(() => {
        const s = this._status();
        return s?.status === 'processing' || s?.status === 'queued';
    });

    readonly isCompleted = computed(() => this._status()?.status === 'completed');
    readonly isFailed = computed(() => this._status()?.status === 'failed');

    readonly progress = computed(() => this._status()?.progress ?? 0);

    /** Current pipeline steps with statuses derived from job status */
    readonly steps = computed<JobStep[]>(() => {
        const status = this._status();
        if (!status) return PIPELINE_STEPS.map(s => ({ ...s, status: 'pending' as const }));

        const stepOrder: JobStepId[] = ['downloading', 'transcribing', 'analyzing', 'effects', 'editing', 'exporting'];
        const currentIdx = stepOrder.indexOf(status.current_step);

        return PIPELINE_STEPS.map((step, idx) => ({
            ...step,
            status: status.status === 'failed' && idx === currentIdx
                ? 'error' as const
                : idx < currentIdx
                    ? 'completed' as const
                    : idx === currentIdx
                        ? 'active' as const
                        : 'pending' as const,
        }));
    });

    constructor() {
        this.destroyRef.onDestroy(() => this.stopPolling());
    }

    // ── Actions ──

    /** Submit a new job and start polling */
    submitJob(url: string, engine: EngineType): void {
        this._isSubmitting.set(true);
        this._error.set(null);
        this._results.set(null);
        this._logs.set([]);
        this._status.set(null);

        this.api.runJob({ url, engine }).subscribe({
            next: (response) => {
                this._jobId.set(response.job_id);
                this._isSubmitting.set(false);
                this.toast.show('Job started successfully!', 'success');
                this.startPolling(response.job_id);
            },
            error: (err) => {
                this._isSubmitting.set(false);
                this._error.set(err.message || 'Failed to start job');
                this.toast.show('Failed to start job. Please try again.', 'error');
            },
        });
    }

    /** Load results for the current job */
    loadResults(jobId: string): void {
        this.api.getJobResults(jobId).subscribe({
            next: (results) => this._results.set(results),
            error: () => this.toast.show('Failed to load results.', 'error'),
        });
    }

    /** Start polling for job status and logs */
    startPolling(jobId: string): void {
        this.stopPolling();

        const poll = () => {
            this.api.getJobStatus(jobId).subscribe({
                next: (status) => {
                    this._status.set(status);

                    if (status.status === 'completed') {
                        this.stopPolling();
                        this.loadResults(jobId);
                        this.toast.show('Clips generated successfully! 🎉', 'success');
                    } else if (status.status === 'failed') {
                        this.stopPolling();
                        this._error.set(status.error || 'Job failed');
                        this.toast.show('Job failed. Check logs for details.', 'error');
                    }
                },
                error: () => { /* silently retry on next poll */ },
            });

            this.api.getJobLogs(jobId).subscribe({
                next: (logs) => this._logs.set(logs),
                error: () => { /* silently retry */ },
            });
        };

        // Initial poll immediately
        poll();
        this.pollingInterval = setInterval(poll, 2000);
    }

    /** Stop polling */
    stopPolling(): void {
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }
    }

    /** Reset the store */
    reset(): void {
        this.stopPolling();
        this._jobId.set(null);
        this._status.set(null);
        this._logs.set([]);
        this._results.set(null);
        this._isSubmitting.set(false);
        this._error.set(null);
    }
}
