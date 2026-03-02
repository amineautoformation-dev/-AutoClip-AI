import { Injectable, signal, computed, effect } from '@angular/core';

export type Theme = 'dark' | 'light';

/**
 * Theme service with localStorage persistence.
 * Toggles the 'dark'/'light' class on <html> element.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
    private _theme = signal<Theme>(this.getStoredTheme());

    readonly theme = computed(() => this._theme());
    readonly isDark = computed(() => this._theme() === 'dark');

    constructor() {
        // Apply theme class when signal changes
        effect(() => {
            const theme = this._theme();
            const root = document.documentElement;
            root.classList.remove('dark', 'light');
            root.classList.add(theme);
            localStorage.setItem('autoclip-theme', theme);
        });
    }

    toggle(): void {
        this._theme.update(t => t === 'dark' ? 'light' : 'dark');
    }

    setTheme(theme: Theme): void {
        this._theme.set(theme);
    }

    private getStoredTheme(): Theme {
        if (typeof window === 'undefined') return 'dark';
        const stored = localStorage.getItem('autoclip-theme');
        if (stored === 'light' || stored === 'dark') return stored;
        return 'dark'; // Dark by default
    }
}
