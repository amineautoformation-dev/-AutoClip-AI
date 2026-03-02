import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JobRequest, JobStatus, LogEntry } from '../models/job.model';
import { JobResults } from '../models/results.model';
import { AppSettings } from '../models/settings.model';

/**
 * Central API service for all backend communication.
 * All endpoints are relative — configure proxy or base URL via interceptor/environment.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
    private http = inject(HttpClient);
    private readonly baseUrl = '/api';

    // ── Job Operations ──

    /** Launch a new clipping job */
    runJob(request: JobRequest): Observable<{ job_id: string }> {
        return this.http.post<{ job_id: string }>(`${this.baseUrl}/run`, request);
    }

    /** Get current status of a job */
    getJobStatus(jobId: string): Observable<JobStatus> {
        return this.http.get<JobStatus>(`${this.baseUrl}/status/${jobId}`);
    }

    /** Get logs for a job */
    getJobLogs(jobId: string): Observable<LogEntry[]> {
        return this.http.get<LogEntry[]>(`${this.baseUrl}/logs/${jobId}`);
    }

    /** Get final results of a completed job */
    getJobResults(jobId: string): Observable<JobResults> {
        return this.http.get<JobResults>(`${this.baseUrl}/results/${jobId}`);
    }

    // ── Settings Operations ──

    /** Fetch current settings */
    getSettings(): Observable<AppSettings> {
        return this.http.get<AppSettings>(`${this.baseUrl}/settings`);
    }

    /** Save updated settings */
    saveSettings(settings: AppSettings): Observable<AppSettings> {
        return this.http.post<AppSettings>(`${this.baseUrl}/settings`, settings);
    }
}
