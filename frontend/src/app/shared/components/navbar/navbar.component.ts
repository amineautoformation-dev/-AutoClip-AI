import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <!-- Logo -->
          <a routerLink="/" class="flex items-center gap-3 group">
            <div class="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center
                        shadow-lg shadow-primary-500/25 group-hover:shadow-primary-500/40
                        transition-shadow duration-300">
              <span class="text-lg">✂️</span>
            </div>
            <div>
              <span class="text-lg font-bold tracking-tight text-white">
                Auto<span class="gradient-text">Clip</span>
              </span>
              <span class="hidden sm:inline ml-1 text-xs font-medium text-surface-500 uppercase tracking-wider">AI</span>
            </div>
          </a>

          <!-- Navigation Links -->
          <div class="hidden sm:flex items-center gap-1">
            <a routerLink="/"
               routerLinkActive="bg-white/10 text-white"
               [routerLinkActiveOptions]="{ exact: true }"
               class="px-4 py-2 rounded-lg text-sm font-medium text-surface-400
                      hover:text-white hover:bg-white/5 transition-all duration-200">
              Dashboard
            </a>
            <a routerLink="/settings"
               routerLinkActive="bg-white/10 text-white"
               class="px-4 py-2 rounded-lg text-sm font-medium text-surface-400
                      hover:text-white hover:bg-white/5 transition-all duration-200">
              Settings
            </a>
          </div>

          <!-- Right side -->
          <div class="flex items-center gap-3">
            <!-- Theme Toggle -->
            <button (click)="theme.toggle()"
                    class="p-2 rounded-lg text-surface-400 hover:text-white
                           hover:bg-white/5 transition-all duration-200"
                    [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'">
              @if (theme.isDark()) {
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              } @else {
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              }
            </button>

            <!-- Mobile menu button -->
            <button (click)="mobileMenuOpen = !mobileMenuOpen"
                    class="sm:hidden p-2 rounded-lg text-surface-400 hover:text-white
                           hover:bg-white/5 transition-all duration-200">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Mobile menu -->
        @if (mobileMenuOpen) {
          <div class="sm:hidden pb-3 animate-slide-up">
            <a routerLink="/" (click)="mobileMenuOpen = false"
               class="block px-4 py-2 rounded-lg text-sm text-surface-300 hover:text-white hover:bg-white/5">
              Dashboard
            </a>
            <a routerLink="/settings" (click)="mobileMenuOpen = false"
               class="block px-4 py-2 rounded-lg text-sm text-surface-300 hover:text-white hover:bg-white/5">
              Settings
            </a>
          </div>
        }
      </div>
    </nav>
  `,
})
export class NavbarComponent {
  theme = inject(ThemeService);
  mobileMenuOpen = false;
}
