import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  OnDestroy,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs/operators';

const MOBILE_BREAKPOINT = 860;

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar" [class.scrolled]="isScrolled()">
      <div class="container nav-inner">
        <a routerLink="/" class="brand" (click)="closeMenu()" aria-label="ABPA Bahia — Página inicial">
          <span class="brand-seal" aria-hidden="true">
            <span class="brand-seal-main">ABPA</span>
            <span class="brand-seal-sub">BAHIA</span>
          </span>
        </a>

        <nav class="desktop-nav" aria-label="Navegação principal">
          <ul class="nav-links">
            <li>
              <a
                routerLink="/"
                routerLinkActive="active"
                [routerLinkActiveOptions]="{ exact: true }"
              >
                Início
              </a>
            </li>
            <li><a routerLink="/sobre" routerLinkActive="active">Sobre</a></li>
            <li><a routerLink="/adocao" routerLinkActive="active">Adoção</a></li>
            <li><a routerLink="/galeria" routerLinkActive="active">Galeria</a></li>
            <li><a routerLink="/contato" routerLinkActive="active">Contato</a></li>
          </ul>
          <a routerLink="/doacoes" routerLinkActive="active-cta" class="btn btn-accent nav-cta">
            Como Ajudar
          </a>
        </nav>

        <button
          #mobileToggle
          type="button"
          class="mobile-toggle"
          [class.active]="isMenuOpen()"
          [attr.aria-expanded]="isMenuOpen()"
          aria-controls="mobile-menu"
          [attr.aria-label]="isMenuOpen() ? 'Fechar menu de navegação' : 'Abrir menu de navegação'"
          (click)="toggleMenu()"
        >
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
        </button>
      </div>
    </header>

    <nav
      id="mobile-menu"
      class="mobile-nav"
      [class.open]="isMenuOpen()"
      [attr.inert]="isMenuOpen() ? null : ''"
      aria-label="Navegação móvel"
    >
      <ul class="mobile-links">
        <li>
          <a
            routerLink="/"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            (click)="closeMenu()"
          >
            Início
          </a>
        </li>
        <li><a routerLink="/sobre" routerLinkActive="active" (click)="closeMenu()">Sobre</a></li>
        <li><a routerLink="/adocao" routerLinkActive="active" (click)="closeMenu()">Adoção</a></li>
        <li><a routerLink="/galeria" routerLinkActive="active" (click)="closeMenu()">Galeria</a></li>
        <li>
          <a routerLink="/doacoes" routerLinkActive="active" (click)="closeMenu()" class="mobile-cta">
            Como Ajudar e Doações
          </a>
        </li>
        <li><a routerLink="/contato" routerLinkActive="active" (click)="closeMenu()">Contato</a></li>
      </ul>
    </nav>
  `,
  styles: [
    `
      .navbar {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: var(--navbar-height);
        display: flex;
        align-items: center;
        background: rgba(252, 251, 247, 0.96);
        border-bottom: 1px solid var(--border-subtle);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        z-index: 1000;
        transition: box-shadow var(--transition-fast), background-color var(--transition-fast);
      }

      .navbar.scrolled {
        background: rgba(255, 255, 255, 0.98);
        box-shadow: var(--shadow-sm);
      }

      .nav-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1.5rem;
      }

      .brand {
        display: inline-flex;
        align-items: center;
        gap: 0.65rem;
        color: var(--text-primary);
      }

      .brand-seal {
        display: inline-flex;
        align-items: center;
        border-radius: 10px;
        overflow: hidden;
        border: 2px solid var(--brand-primary);
        min-height: 44px;
        font-family: var(--font-heading);
        font-weight: 800;
        letter-spacing: 0.04em;
      }

      .brand-seal-main {
        background: var(--brand-primary);
        color: var(--text-on-dark);
        padding: 0.45rem 0.65rem;
        font-size: 1.02rem;
        line-height: 1;
      }

      .brand-seal-sub {
        background: var(--brand-yellow);
        color: var(--brand-primary);
        padding: 0.45rem 0.65rem;
        font-size: 0.85rem;
        line-height: 1;
      }

      .desktop-nav {
        display: flex;
        align-items: center;
        gap: 1.75rem;
      }

      .nav-links {
        display: flex;
        align-items: center;
        list-style: none;
        gap: 0.4rem;
      }

      .nav-links a {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        padding: 0.5rem 0.85rem;
        border-radius: var(--radius-full);
        font-family: var(--font-heading);
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--text-primary);
      }

      .nav-links a:hover {
        background: var(--surface-tint);
        color: var(--brand-primary);
      }

      .nav-links a.active {
        background: var(--surface-tint);
        color: var(--brand-primary);
      }

      .nav-cta {
        padding: 0.6rem 1.25rem;
        font-size: 0.92rem;
      }

      .nav-cta.active-cta {
        box-shadow: 0 0 0 3px rgba(184, 74, 20, 0.25);
      }

      .mobile-toggle {
        display: none;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        gap: 5px;
        width: 44px;
        height: 44px;
        border-radius: var(--radius-sm);
        border: 1px solid var(--border-subtle);
        background: var(--surface-card);
        z-index: 1002;
      }

      .mobile-toggle span {
        display: block;
        width: 22px;
        height: 2.5px;
        border-radius: 2px;
        background: var(--surface-dark);
        transition: transform var(--transition-fast), opacity var(--transition-fast);
      }

      .mobile-toggle.active span:nth-child(1) {
        transform: translateY(7.5px) rotate(45deg);
      }

      .mobile-toggle.active span:nth-child(2) {
        opacity: 0;
      }

      .mobile-toggle.active span:nth-child(3) {
        transform: translateY(-7.5px) rotate(-45deg);
      }

      .mobile-nav {
        display: none;
        position: fixed;
        top: var(--navbar-height);
        left: 0;
        width: 100%;
        height: calc(100vh - var(--navbar-height));
        background: var(--surface-canvas);
        border-top: 1px solid var(--border-subtle);
        padding: 2rem 1.5rem;
        z-index: 999;
        overflow-y: auto;
      }

      .mobile-nav.open {
        display: block;
      }

      .mobile-links {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        max-width: 420px;
        margin: 0 auto;
      }

      .mobile-links a {
        display: block;
        padding: 0.95rem 1.2rem;
        border-radius: var(--radius-md);
        font-family: var(--font-heading);
        font-size: 1.125rem;
        font-weight: 700;
        color: var(--text-primary);
        background: var(--surface-card);
        border: 1px solid var(--border-subtle);
      }

      .mobile-links a.active {
        border-color: var(--brand-primary);
        background: var(--surface-tint);
        color: var(--brand-primary);
      }

      .mobile-links a.mobile-cta {
        background: var(--brand-accent);
        border-color: var(--brand-accent);
        color: var(--brand-primary);
        text-align: center;
      }

      @media (max-width: 860px) {
        .desktop-nav {
          display: none;
        }
        .mobile-toggle {
          display: inline-flex;
        }
      }
    `,
  ],
})
export class NavbarComponent implements OnDestroy {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private readonly mobileToggle = viewChild<ElementRef<HTMLButtonElement>>('mobileToggle');

  readonly menuOpenChange = output<boolean>();
  readonly isScrolled = signal(false);
  readonly isMenuOpen = signal(false);

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationStart),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.closeMenu();
      });
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    const scrolled = window.scrollY > 16;
    if (this.isScrolled() !== scrolled) {
      this.isScrolled.set(scrolled);
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (window.innerWidth > MOBILE_BREAKPOINT && this.isMenuOpen()) {
      this.closeMenu();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isMenuOpen()) {
      this.closeMenu();
      this.mobileToggle()?.nativeElement.focus();
    }
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: Event): void {
    if (!this.isMenuOpen() || !(event instanceof KeyboardEvent) || event.key !== 'Tab') {
      return;
    }
    const toggle = this.mobileToggle()?.nativeElement;
    const menuLinks = Array.from(
      this.hostRef.nativeElement.querySelectorAll('#mobile-menu a[href]')
    ) as HTMLElement[];
    const focusables = toggle ? [toggle, ...menuLinks] : menuLinks;
    if (focusables.length === 0) {
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (event.shiftKey) {
      if (!active || active === first || !focusables.includes(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (!active || active === last || !focusables.includes(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  toggleMenu(): void {
    const nextState = !this.isMenuOpen();
    this.isMenuOpen.set(nextState);
    this.menuOpenChange.emit(nextState);
    this.syncBodyScroll(nextState);
  }

  closeMenu(): void {
    if (this.isMenuOpen()) {
      this.isMenuOpen.set(false);
      this.menuOpenChange.emit(false);
    }
    this.syncBodyScroll(false);
  }

  ngOnDestroy(): void {
    this.syncBodyScroll(false);
  }

  private syncBodyScroll(lock: boolean): void {
    if (lock) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.removeProperty('overflow');
    }
  }
}
