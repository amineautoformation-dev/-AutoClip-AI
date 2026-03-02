import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { ThemeService } from '../../core/services/theme.service';
import { AppSettings, DEFAULT_SETTINGS } from '../../models/settings.model';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';

@Component({
    selector: 'app-settings',
    standalone: true,
    imports: [FormsModule, SkeletonLoaderComponent],
    template: `
    <div class="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <div class="mb-8">
        <h1 class="text-2xl font-bold mb-2">Settings</h1>
        <p class="text-surface-400">Configure your clipping pipeline preferences.</p>
      </div>

      @if (loading()) {
        <div class="space-y-6">
          @for (i of [1,2,3,4]; track i) {
            <app-skeleton height="200px" />
          }
        </div>
      } @else {
        <div class="space-y-6">

          <!-- Appearance -->
          <div class="card">
            <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
              <span>🎨</span> Appearance
            </h2>
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium">Theme</p>
                <p class="text-sm text-surface-400">Switch between dark and light mode</p>
              </div>
              <button (click)="theme.toggle()"
                      class="relative w-14 h-7 rounded-full transition-colors duration-300"
                      [class]="theme.isDark() ? 'bg-primary-500' : 'bg-surface-300'">
                <div class="absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform duration-300"
                     [class]="theme.isDark() ? 'translate-x-7' : 'translate-x-0.5'"></div>
              </button>
            </div>
          </div>

          <!-- Pipeline Settings -->
          <div class="card">
            <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
              <span>⚡</span> Pipeline
            </h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-surface-300 mb-1.5">Default Engine</label>
                <select [(ngModel)]="settings().pipeline.engine"
                        class="input-field">
                  <option value="auto">Auto (Smart Fallback)</option>
                  <option value="gemini">Gemini</option>
                  <option value="deepseek">DeepSeek</option>
                  <option value="qwen">Qwen</option>
                  <option value="groq">Groq (Llama)</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-surface-300 mb-1.5">Structure</label>
                <select [(ngModel)]="settings().pipeline.structure"
                        class="input-field">
                  <option value="episodic">Episodic</option>
                  <option value="highlight">Highlight</option>
                  <option value="narrative">Narrative</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-surface-300 mb-1.5">Min Clip Duration (s)</label>
                <input type="number" [(ngModel)]="settings().pipeline.clip_duration.min"
                       class="input-field" min="5" max="120">
              </div>
              <div>
                <label class="block text-sm font-medium text-surface-300 mb-1.5">Max Clip Duration (s)</label>
                <input type="number" [(ngModel)]="settings().pipeline.clip_duration.max"
                       class="input-field" min="10" max="180">
              </div>
              <div>
                <label class="block text-sm font-medium text-surface-300 mb-1.5">Min Clips</label>
                <input type="number" [(ngModel)]="settings().pipeline.min_clips"
                       class="input-field" min="1" max="20">
              </div>
              <div>
                <label class="block text-sm font-medium text-surface-300 mb-1.5">Max Clips</label>
                <input type="number" [(ngModel)]="settings().pipeline.max_clips"
                       class="input-field" min="1" max="20">
              </div>
            </div>
          </div>

          <!-- Video Settings -->
          <div class="card">
            <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
              <span>🎬</span> Video
            </h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-surface-300 mb-1.5">
                  Max Saturation: {{ settings().video.max_saturation }}
                </label>
                <input type="range" [(ngModel)]="settings().video.max_saturation"
                       min="0.5" max="2.0" step="0.1"
                       class="w-full accent-primary-500">
              </div>
              <div>
                <label class="block text-sm font-medium text-surface-300 mb-1.5">
                  Max Contrast: {{ settings().video.max_contrast }}
                </label>
                <input type="range" [(ngModel)]="settings().video.max_contrast"
                       min="0.5" max="2.0" step="0.1"
                       class="w-full accent-primary-500">
              </div>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="settings().video.face_tracking"
                       class="w-5 h-5 rounded accent-primary-500">
                <span class="text-sm">Face Tracking</span>
              </label>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="settings().video.subtitles"
                       class="w-5 h-5 rounded accent-primary-500">
                <span class="text-sm">Auto Subtitles</span>
              </label>
            </div>
          </div>

          <!-- Platform Settings -->
          <div class="card">
            <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
              <span>📱</span> Platforms
            </h2>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              @for (platform of ['tiktok', 'reels', 'facebook']; track platform) {
                <div class="rounded-xl p-4 border transition-all duration-200"
                     [class]="settings().platforms[platform]?.enabled
                       ? 'bg-primary-500/5 border-primary-500/20'
                       : 'bg-white/5 border-white/5 opacity-50'">
                  <label class="flex items-center gap-3 cursor-pointer mb-3">
                    <input type="checkbox"
                           [ngModel]="settings().platforms[platform]?.enabled"
                           (ngModelChange)="togglePlatform(platform, $event)"
                           class="w-5 h-5 rounded accent-primary-500">
                    <span class="font-medium capitalize">{{ platform }}</span>
                  </label>
                  <div class="text-xs text-surface-500">
                    {{ settings().platforms[platform]?.resolution || '1080x1920' }}
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Effects Settings -->
          <div class="card">
            <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
              <span>✨</span> Effects
            </h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
              <h3 class="text-sm font-medium text-surface-400 uppercase tracking-wider sm:col-span-2">Visual</h3>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="settings().effects.visual.zoom_on_hook"
                       class="w-5 h-5 rounded accent-primary-500">
                <span class="text-sm">Zoom on Hook</span>
              </label>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="settings().effects.visual.zoom_on_climax"
                       class="w-5 h-5 rounded accent-primary-500">
                <span class="text-sm">Zoom on Climax</span>
              </label>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="settings().effects.visual.shake_on_impact"
                       class="w-5 h-5 rounded accent-primary-500">
                <span class="text-sm">Shake on Impact</span>
              </label>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="settings().effects.visual.vignette"
                       class="w-5 h-5 rounded accent-primary-500">
                <span class="text-sm">Vignette</span>
              </label>

              <h3 class="text-sm font-medium text-surface-400 uppercase tracking-wider sm:col-span-2 mt-4">Audio</h3>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="settings().effects.audio.sfx_enabled"
                       class="w-5 h-5 rounded accent-primary-500">
                <span class="text-sm">Sound Effects</span>
              </label>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="settings().effects.audio.bass_drop_on_punchline"
                       class="w-5 h-5 rounded accent-primary-500">
                <span class="text-sm">Bass Drop on Punchline</span>
              </label>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="settings().effects.audio.whoosh_on_transition"
                       class="w-5 h-5 rounded accent-primary-500">
                <span class="text-sm">Whoosh on Transition</span>
              </label>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="settings().effects.audio.riser_before_hook"
                       class="w-5 h-5 rounded accent-primary-500">
                <span class="text-sm">Riser Before Hook</span>
              </label>

              <h3 class="text-sm font-medium text-surface-400 uppercase tracking-wider sm:col-span-2 mt-4">Transitions</h3>
              <div>
                <label class="block text-sm text-surface-300 mb-1.5">Style</label>
                <select [(ngModel)]="settings().effects.transitions.style"
                        class="input-field">
                  <option value="crossfade">Crossfade</option>
                  <option value="cut">Cut</option>
                  <option value="wipe">Wipe</option>
                  <option value="zoom">Zoom</option>
                </select>
              </div>
              <div>
                <label class="block text-sm text-surface-300 mb-1.5">
                  Duration: {{ settings().effects.transitions.duration }}s
                </label>
                <input type="range" [(ngModel)]="settings().effects.transitions.duration"
                       min="0.1" max="1.0" step="0.1"
                       class="w-full accent-primary-500">
              </div>
            </div>
          </div>

          <!-- Save Button -->
          <div class="flex justify-end">
            <button (click)="saveSettings()" [disabled]="saving()"
                    class="btn-primary flex items-center gap-2"
                    id="save-settings-btn">
              @if (saving()) {
                <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                <span>Saving...</span>
              } @else {
                <span>💾</span>
                <span>Save Settings</span>
              }
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class SettingsComponent implements OnInit {
    private api = inject(ApiService);
    private toast = inject(ToastService);
    theme = inject(ThemeService);

    settings = signal<AppSettings>(structuredClone(DEFAULT_SETTINGS));
    loading = signal(true);
    saving = signal(false);

    ngOnInit(): void {
        this.api.getSettings().subscribe({
            next: (s) => {
                this.settings.set(s);
                this.loading.set(false);
            },
            error: () => {
                // Use defaults on error
                this.settings.set(structuredClone(DEFAULT_SETTINGS));
                this.loading.set(false);
            },
        });
    }

    togglePlatform(platform: string, enabled: boolean): void {
        const current = this.settings();
        if (current.platforms[platform]) {
            current.platforms[platform].enabled = enabled;
            this.settings.set({ ...current });
        }
    }

    saveSettings(): void {
        this.saving.set(true);
        this.api.saveSettings(this.settings()).subscribe({
            next: () => {
                this.saving.set(false);
                this.toast.show('Settings saved successfully!', 'success');
            },
            error: () => {
                this.saving.set(false);
            },
        });
    }
}
