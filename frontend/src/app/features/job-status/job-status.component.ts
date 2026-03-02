import { Component, inject, signal, computed, OnInit, OnDestroy, ElementRef, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JobStore } from '../../services/job.store';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';

@Component({
    selector: 'app-job-status',
    standalone: true,
    imports: [StatusBadgeComponent],
    template: `
    <div class="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-2xl font-bold mb-2">Processing Your Video</h1>
        <p class="text-surface-400">Sit back while our AI works its magic ✨</p>
      </div>

      <!-- Progress Bar -->
      <div class="card mb-8">
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm font-medium text-surface-300">Overall Progress</span>
          <span class="text-sm font-bold gradient-text">{{ jobStore.progress() }}%</span>
        </div>
        <div class="w-full h-3 rounded-full bg-white/5 overflow-hidden">
          <div class="h-full rounded-full gradient-primary transition-all duration-700 ease-out"
               [style.width.%]="jobStore.progress()">
          </div>
        </div>
      </div>

      <!-- Pipeline Steps -->
      <div class="card mb-8">
        <h2 class="text-lg font-semibold mb-6">Pipeline Steps</h2>
        <div class="space-y-1">
          @for (step of jobStore.steps(); track step.id; let i = $index; let last = $last) {
            <div class="flex items-center gap-4 p-3 rounded-xl transition-all duration-300"
                 [class]="step.status === 'active' ? 'bg-primary-500/10' : ''">
              <!-- Step indicator -->
              <div class="relative flex items-center justify-center w-10 h-10 rounded-xl flex-shrink-0"
                   [class]="getStepBg(step.status)">
                @if (step.status === 'completed') {
                  <svg class="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                } @else if (step.status === 'active') {
                  <svg class="w-5 h-5 text-primary-400 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                  </svg>
                } @else if (step.status === 'error') {
                  <svg class="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                } @else {
                  <span class="text-lg">{{ step.icon }}</span>
                }
              </div>

              <!-- Step info -->
              <div class="flex-1">
                <span class="text-sm font-medium"
                      [class]="step.status === 'pending' ? 'text-surface-500' : 'text-white'">
                  {{ step.label }}
                </span>
              </div>

              <!-- Status badge -->
              <app-status-badge [status]="step.status" [label]="step.status" />
            </div>

            @if (!last) {
              <div class="ml-[1.15rem] w-0.5 h-4 rounded-full"
                   [class]="step.status === 'completed' ? 'bg-emerald-500/30' : 'bg-white/5'"></div>
            }
          }
        </div>
      </div>

      <!-- Error State -->
      @if (jobStore.isFailed()) {
        <div class="card border-red-500/20 bg-red-500/5 mb-8">
          <div class="flex items-start gap-3">
            <span class="text-2xl">💥</span>
            <div>
              <h3 class="font-semibold text-red-400 mb-1">Processing Failed</h3>
              <p class="text-sm text-surface-400">{{ jobStore.error() }}</p>
              <button (click)="goBack()" class="btn-secondary mt-4 text-sm">
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Completed State -->
      @if (jobStore.isCompleted()) {
        <div class="card border-emerald-500/20 bg-emerald-500/5 mb-8">
          <div class="flex items-center gap-3">
            <span class="text-2xl">🎉</span>
            <div class="flex-1">
              <h3 class="font-semibold text-emerald-400">Processing Complete!</h3>
              <p class="text-sm text-surface-400">Your clips are ready.</p>
            </div>
            <button (click)="viewResults()" class="btn-primary text-sm">
              View Results →
            </button>
          </div>
        </div>
      }

      <!-- Live Logs -->
      <div class="card">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold">Live Logs</h2>
          <div class="flex items-center gap-2 text-xs text-surface-500">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Streaming</span>
          </div>
        </div>
        <div #logContainer
             class="bg-surface-950 rounded-xl p-4 max-h-64 overflow-y-auto font-mono text-xs
                    space-y-1 border border-white/5">
          @if (jobStore.logs().length === 0) {
            <p class="text-surface-600 italic">Waiting for logs...</p>
          }
          @for (log of jobStore.logs(); track $index) {
            <div class="flex gap-2"
                 [class]="log.level === 'error' ? 'text-red-400' :
                          log.level === 'warn' ? 'text-amber-400' : 'text-surface-400'">
              <span class="text-surface-600 flex-shrink-0">{{ log.timestamp }}</span>
              <span class="uppercase w-12 flex-shrink-0"
                    [class]="log.level === 'error' ? 'text-red-500' : log.level === 'warn' ? 'text-amber-500' : 'text-surface-600'">
                [{{ log.level }}]
              </span>
              <span>{{ log.message }}</span>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class JobStatusComponent {
    jobStore = inject(JobStore);
    private router = inject(Router);

    logContainer = viewChild<ElementRef>('logContainer');

    getStepBg(status: string): string {
        switch (status) {
            case 'completed': return 'bg-emerald-500/15';
            case 'active': return 'bg-primary-500/15';
            case 'error': return 'bg-red-500/15';
            default: return 'bg-white/5';
        }
    }

    goBack(): void {
        this.jobStore.reset();
        this.router.navigate(['/']);
    }

    viewResults(): void {
        const jobId = this.jobStore.jobId();
        if (jobId) {
            this.router.navigate(['/results', jobId]);
        }
    }
}
