import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  template: `
    <a class="skip-link" href="#conteudo-principal" (click)="skipToMain($event)">
      Pular para o conteúdo principal
    </a>
    <app-navbar (menuOpenChange)="isMenuOpen.set($event)" />
    <main
      id="conteudo-principal"
      class="main-content"
      tabindex="-1"
      [attr.inert]="isMenuOpen() ? '' : null"
    >
      <router-outlet />
    </main>
    <app-footer [attr.inert]="isMenuOpen() ? '' : null" />
  `,
  styles: [
    `
      .main-content {
        min-height: calc(100vh - 320px);
        padding-top: var(--navbar-height);
      }

      .main-content:focus {
        outline: none;
      }
    `,
  ],
})
export class AppComponent {
  readonly title = 'ABPA Bahia';
  readonly isMenuOpen = signal(false);

  skipToMain(event: Event): void {
    event.preventDefault();
    const main = document.getElementById('conteudo-principal');
    if (main) {
      main.focus();
      main.scrollIntoView?.();
    }
  }
}
