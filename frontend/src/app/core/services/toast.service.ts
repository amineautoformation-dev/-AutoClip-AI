import { Injectable, signal, computed } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
    id: number;
    message: string;
    type: ToastType;
}

/**
 * Signal-based toast notification service.
 * Auto-dismisses after a configurable duration.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
    private _toasts = signal<Toast[]>([]);
    private nextId = 0;

    readonly toasts = computed(() => this._toasts());

    /** Show a toast notification */
    show(message: string, type: ToastType = 'info', duration = 4000): void {
        const id = this.nextId++;
        const toast: Toast = { id, message, type };

        this._toasts.update(list => [...list, toast]);

        setTimeout(() => this.dismiss(id), duration);
    }

    /** Dismiss a specific toast */
    dismiss(id: number): void {
        this._toasts.update(list => list.filter(t => t.id !== id));
    }
}
