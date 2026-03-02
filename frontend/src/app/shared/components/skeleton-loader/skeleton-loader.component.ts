import { Component, input } from '@angular/core';

@Component({
    selector: 'app-skeleton',
    standalone: true,
    template: `
    <div class="animate-pulse rounded-xl bg-white/5"
         [style.width]="width()"
         [style.height]="height()">
    </div>
  `,
})
export class SkeletonLoaderComponent {
    width = input('100%');
    height = input('20px');
}
