import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { JobResults, ClipResult, PlatformType, PlatformClip, PLATFORM_TABS, PlatformTab } from '../../models/results.model';
import { PlatformSEO } from '../../models/results.model';
import { TruncatePipe } from '../../shared/pipes/truncate.pipe';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [TruncatePipe, SkeletonLoaderComponent],
  template: `
    <div class="max-w-5xl mx-auto px-4 py-8 animate-fade-in">
      @if (loading()) {
        <!-- Skeleton State -->
        <div class="space-y-6">
          <app-skeleton height="40px" width="60%" />
          <app-skeleton height="24px" width="40%" />
          <div class="grid grid-cols-3 gap-4 mt-8">
            <app-skeleton height="48px" />
            <app-skeleton height="48px" />
            <app-skeleton height="48px" />
          </div>
          <app-skeleton height="400px" />
        </div>
      } @else if (!results()) {
        <!-- Empty State -->
        <div class="flex flex-col items-center justify-center py-24 text-center">
          <span class="text-6xl mb-6">📭</span>
          <h2 class="text-2xl font-bold mb-2">No Results Found</h2>
          <p class="text-surface-400 max-w-md">
            The job may still be processing or the results have expired.
          </p>
        </div>
      } @else {
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center gap-3 mb-2">
            <span class="text-2xl">🎬</span>
            <h1 class="text-2xl font-bold">{{ results()!.video_title }}</h1>
          </div>
          <p class="text-surface-400">
            {{ results()!.total_clips }} clips generated
            @if (dynamicTabs().length > 0) {
              across {{ dynamicTabs().length }} platform(s)
            }
          </p>
        </div>

        <!-- Platform Tabs -->
        @if (dynamicTabs().length > 1) {
          <div class="flex gap-2 mb-8">
            @for (tab of dynamicTabs(); track tab.id) {
              <button (click)="activePlatform.set(tab.id)"
                      [class]="activePlatform() === tab.id
                        ? 'bg-white/10 text-white border-primary-500/50'
                        : 'bg-white/5 text-surface-400 border-white/5 hover:bg-white/10 hover:text-white'"
                      class="flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm
                             border transition-all duration-200">
                <span>{{ tab.icon }}</span>
                <span>{{ tab.label }}</span>
              </button>
            }
          </div>
        }

        <!-- Clips Grid -->
        <div class="space-y-6">
          @for (clip of results()!.clips; track clip.clip_index) {
            <div class="card animate-slide-up">
              <div class="flex items-start gap-2 mb-4">
                <span class="px-2.5 py-0.5 rounded-lg bg-primary-500/15 text-primary-400 text-xs font-bold">
                  Clip {{ clip.clip_index }}
                </span>
                <h3 class="font-semibold text-lg">{{ clip.original_title }}</h3>
              </div>

              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Video Player -->
                <div class="aspect-[9/16] max-h-[480px] bg-surface-900 rounded-xl overflow-hidden
                            border border-white/5 flex items-center justify-center">
                  @if (getClipPlatform(clip, activePlatform())?.video_url) {
                    <video controls
                           class="w-full h-full object-contain"
                           [src]="getClipPlatform(clip, activePlatform())!.video_url">
                    </video>
                  } @else {
                    <div class="text-center text-surface-500">
                      <span class="text-4xl block mb-2">🎬</span>
                      <p class="text-sm">Video preview unavailable</p>
                    </div>
                  }
                </div>

                <!-- SEO & Actions -->
                <div class="space-y-4">
                  <!-- Download Button -->
                  <a [href]="getClipPlatform(clip, activePlatform())?.download_url || '#'"
                     class="btn-primary inline-flex items-center gap-2 text-sm"
                     download>
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download {{ activePlatform() | truncate : 10 }}
                  </a>

                  <!-- Viral Score -->
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-surface-500 uppercase tracking-wider">Viral Score</span>
                    <div class="flex gap-0.5">
                      @for (star of getScoreStars(clip.viral_score); track $index) {
                        <span class="text-sm" [class]="star ? 'text-amber-400' : 'text-surface-700'">★</span>
                      }
                    </div>
                    <span class="text-xs font-bold text-amber-400">{{ clip.viral_score }}/10</span>
                  </div>

                  <!-- SEO Title -->
                  @if (getClipSeo(clip, activePlatform())?.title) {
                    <div>
                      <label class="block text-xs text-surface-500 uppercase tracking-wider mb-1.5">Title</label>
                      <div class="bg-surface-900 rounded-xl p-3 border border-white/5">
                        <p class="text-sm text-surface-200">{{ getClipSeo(clip, activePlatform())?.title }}</p>
                      </div>
                    </div>
                  }

                  <!-- SEO Description -->
                  @if (getClipSeo(clip, activePlatform())?.description) {
                    <div>
                      <div class="flex items-center justify-between mb-1.5">
                        <label class="text-xs text-surface-500 uppercase tracking-wider">Description</label>
                        <button (click)="copyText(getClipSeo(clip, activePlatform())!.description)"
                                class="text-xs text-primary-400 hover:text-primary-300 transition-colors">
                          📋 Copy
                        </button>
                      </div>
                      <div class="bg-surface-900 rounded-xl p-3 border border-white/5">
                        <p class="text-sm text-surface-300 leading-relaxed whitespace-pre-wrap">
                          {{ getClipSeo(clip, activePlatform())?.description }}
                        </p>
                      </div>
                    </div>
                  }

                  <!-- Hashtags -->
                  @if (getClipSeo(clip, activePlatform())?.hashtags) {
                    <div>
                      <div class="flex items-center justify-between mb-1.5">
                        <label class="text-xs text-surface-500 uppercase tracking-wider">Hashtags</label>
                        <button (click)="copyText(getClipSeo(clip, activePlatform())!.hashtags)"
                                class="text-xs text-primary-400 hover:text-primary-300 transition-colors">
                          📋 Copy
                        </button>
                      </div>
                      <div class="flex flex-wrap gap-1.5">
                        @for (tag of parseHashtags(getClipSeo(clip, activePlatform())?.hashtags || ''); track tag) {
                          <span class="px-2.5 py-1 rounded-lg bg-primary-500/10 text-primary-300 text-xs font-medium
                                       border border-primary-500/20">
                            {{ tag }}
                          </span>
                        }
                      </div>
                    </div>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ResultsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private toast = inject(ToastService);

  results = signal<JobResults | null>(null);
  loading = signal(true);
  activePlatform = signal<PlatformType>('tiktok');
  dynamicTabs = signal<PlatformTab[]>([]);

  ngOnInit(): void {
    const jobId = this.route.snapshot.paramMap.get('jobId');
    if (jobId) {
      this.api.getJobResults(jobId).subscribe({
        next: (res) => {
          this.results.set(res);
          // Build dynamic tabs from enabled_platforms
          const enabled = res.enabled_platforms || ['tiktok', 'reels', 'facebook'];
          const tabs = PLATFORM_TABS.filter(t => enabled.includes(t.id));
          this.dynamicTabs.set(tabs);
          // Default to first enabled platform
          if (tabs.length > 0) {
            this.activePlatform.set(tabs[0].id);
          }
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
    } else {
      this.loading.set(false);
    }
  }

  getClipPlatform(clip: ClipResult, platform: PlatformType): PlatformClip | null {
    return clip.platforms?.[platform] ?? null;
  }

  getClipSeo(clip: ClipResult, platform: PlatformType): PlatformSEO | null {
    return clip.platforms?.[platform]?.seo ?? null;
  }

  getScoreStars(score: number): boolean[] {
    return Array.from({ length: 10 }, (_, i) => i < score);
  }

  parseHashtags(raw: string): string[] {
    return raw.split(/\s+/).filter(t => t.startsWith('#'));
  }

  copyText(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      this.toast.show('Copied to clipboard!', 'success', 2000);
    });
  }
}
