import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { JobStore } from '../../services/job.store';
import { EngineType, ENGINE_OPTIONS } from '../../models/job.model';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [FormsModule],
    template: `
    <div class="min-h-[calc(100vh-4rem)] flex flex-col">
      <!-- Hero Section -->
      <section class="relative flex-1 flex items-center justify-center px-4 py-20 overflow-hidden">
        <!-- Background effects -->
        <div class="absolute inset-0 -z-10">
          <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl"></div>
          <div class="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl"></div>
          <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px]
                      bg-gradient-to-br from-primary-500/5 to-accent-500/5 rounded-full blur-3xl"></div>
        </div>

        <div class="max-w-3xl mx-auto text-center animate-fade-in">
          <!-- Badge -->
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm
                      text-surface-300 mb-8">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>AI-Powered Video Clipping</span>
          </div>

          <!-- Title -->
          <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
            Transform YouTube into
            <span class="gradient-text block sm:inline"> Viral Clips</span>
          </h1>

          <!-- Subtitle -->
          <p class="text-lg text-surface-400 max-w-xl mx-auto mb-12 leading-relaxed">
            Paste a YouTube URL and let AI create optimized clips for
            <span class="text-white font-medium">TikTok</span>,
            <span class="text-white font-medium">Reels</span>, and
            <span class="text-white font-medium">Facebook</span> — in minutes.
          </p>

          <!-- Input Card -->
          <div class="card max-w-2xl mx-auto animate-pulse-glow">
            <!-- URL Input -->
            <div class="relative mb-4">
              <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg class="w-5 h-5 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-1.102-4.243a4 4 0 015.656 0l4 4a4 4 0 01-5.656 5.656l-1.1-1.1" />
                </svg>
              </div>
              <input type="url"
                     [(ngModel)]="url"
                     placeholder="Paste your YouTube URL here..."
                     class="input-field pl-12 text-base h-14"
                     id="youtube-url-input"
                     (keydown.enter)="onSubmit()">
            </div>

            <!-- Engine Selection -->
            <div class="grid grid-cols-5 gap-2 mb-6">
              @for (engine of engineOptions; track engine.value) {
                <button (click)="selectedEngine.set(engine.value)"
                        [class]="selectedEngine() === engine.value
                          ? 'bg-primary-500/20 border-primary-500/50 text-white'
                          : 'bg-white/5 border-white/10 text-surface-400 hover:bg-white/10 hover:text-white'"
                        class="flex flex-col items-center gap-1 p-3 rounded-xl border
                               transition-all duration-200 text-center">
                  <span class="text-lg">{{ engine.icon }}</span>
                  <span class="text-xs font-medium">{{ engine.label }}</span>
                </button>
              }
            </div>

            <!-- Submit Button -->
            <button (click)="onSubmit()"
                    [disabled]="!url() || jobStore.isSubmitting()"
                    class="btn-primary w-full h-14 text-base flex items-center justify-center gap-2"
                    id="generate-clips-btn">
              @if (jobStore.isSubmitting()) {
                <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                <span>Starting...</span>
              } @else {
                <span>✂️</span>
                <span>Generate Clips</span>
              }
            </button>
          </div>

          <!-- Quota indicator -->
          <div class="mt-8 flex items-center justify-center gap-6 text-sm text-surface-500">
            <div class="flex items-center gap-2">
              <div class="w-32 h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div class="h-full rounded-full gradient-primary" style="width: 70%"></div>
              </div>
              <span>7/10 credits</span>
            </div>
            <span class="text-surface-700">|</span>
            <span>~3 min processing</span>
          </div>

          <!-- Feature pills -->
          <div class="mt-10 flex flex-wrap items-center justify-center gap-3">
            @for (feature of features; track feature) {
              <span class="px-3 py-1.5 rounded-full bg-white/5 text-xs text-surface-400 border border-white/5">
                {{ feature }}
              </span>
            }
          </div>
        </div>
      </section>
    </div>
  `,
})
export class DashboardComponent {
    jobStore = inject(JobStore);
    private router = inject(Router);

    url = signal('');
    selectedEngine = signal<EngineType>('auto');
    engineOptions = ENGINE_OPTIONS;

    features = [
        '🤖 Multi-AI Analysis',
        '🎬 3 Platform Exports',
        '📝 SEO Descriptions',
        '🎵 Smart Audio Effects',
        '⚡ Auto Face Tracking',
        '📊 Energy Mapping',
    ];

    onSubmit(): void {
        const urlVal = this.url().trim();
        if (!urlVal) return;

        this.jobStore.submitJob(urlVal, this.selectedEngine());
        this.router.navigate(['/processing']);
    }
}
