import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { ToastComponent } from './shared/components/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, ToastComponent],
  template: `
    <app-navbar />
    <main class="pt-16 min-h-screen">
      <router-outlet />
    </main>
    <app-toast />
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class App { }
