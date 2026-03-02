import { Component, input } from '@angular/core';
import { JobStep } from '../../../models/job.model';

@Component({
    selector: 'app-status-badge',
    standalone: true,
    template: `
    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
          [class]="badgeClasses()">
      @if (status() === 'active') {
        <span class="w-2 h-2 rounded-full bg-current animate-pulse"></span>
      }
      {{ label() }}
    </span>
  `,
})
export class StatusBadgeComponent {
    status = input.required<JobStep['status']>();
    label = input('');

    badgeClasses() {
        switch (this.status()) {
            case 'completed': return 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20';
            case 'active': return 'bg-primary-500/15 text-primary-400 border border-primary-500/20';
            case 'error': return 'bg-red-500/15 text-red-400 border border-red-500/20';
            default: return 'bg-surface-700/30 text-surface-500 border border-surface-700/20';
        }
    }
}
