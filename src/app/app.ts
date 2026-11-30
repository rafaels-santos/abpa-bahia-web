import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  template: `
    <a class="skip-link" href="#conteudo-principal">Pular para o conteúdo principal</a>
    <app-navbar />
    <main id="conteudo-principal" class="main-content" tabindex="-1">
      <router-outlet />
    </main>
    <app-footer />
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
}
