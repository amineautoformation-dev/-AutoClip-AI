import { Component, inject } from '@angular/core';
import { ToastService, Toast } from '../../../core/services/toast.service';

@Component({
    selector: 'app-toast',
    standalone: true,
    template: `
    <div class="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="animate-slide-in-right rounded-xl px-5 py-3.5 shadow-2xl backdrop-blur-xl border
                    flex items-start gap-3 cursor-pointer"
             [class]="getToastClasses(toast)"
             (click)="toastService.dismiss(toast.id)">
          <span class="text-lg mt-0.5">{{ getIcon(toast.type) }}</span>
          <p class="text-sm font-medium leading-relaxed">{{ toast.message }}</p>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
    toastService = inject(ToastService);

    getIcon(type: Toast['type']): string {
        switch (type) {
            case 'success': return '✅';
            case 'error': return '❌';
            case 'warning': return '⚠️';
            case 'info': return 'ℹ️';
        }
    }

    getToastClasses(toast: Toast): string {
        const base = 'text-white';
        switch (toast.type) {
            case 'success': return `${base} bg-emerald-500/90 border-emerald-400/30`;
            case 'error': return `${base} bg-red-500/90 border-red-400/30`;
            case 'warning': return `${base} bg-amber-500/90 border-amber-400/30`;
            case 'info': return `${base} bg-primary-500/90 border-primary-400/30`;
        }
    }
}
