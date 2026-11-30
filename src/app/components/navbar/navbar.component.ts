import { Component, DestroyRef, HostListener, OnInit, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';

const MOBILE_BREAKPOINT_PX = 768;

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar" [class.scrolled]="isScrolled()">
      <div class="container nav-container">
        <a routerLink="/" class="logo" (click)="closeMenu()">
          <div class="logo-icon" aria-hidden="true">🐾</div>
          <div class="logo-text">
            <span class="logo-title">ABPA</span>
            <span class="logo-subtitle">Bahia</span>
          </div>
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
            <li><a routerLink="/sobre" routerLinkActive="active">Quem Somos</a></li>
            <li><a routerLink="/adocao" routerLinkActive="active">Adoção</a></li>
            <li><a routerLink="/contato" routerLinkActive="active">Contato</a></li>
          </ul>
          <a routerLink="/doacoes" class="btn btn-accent nav-btn">Doe Agora ❤️</a>
        </nav>

        <button
          type="button"
          class="mobile-toggle"
          (click)="toggleMenu()"
          [class.active]="isMenuOpen()"
          [attr.aria-expanded]="isMenuOpen()"
          aria-controls="mobile-nav"
          aria-label="Alternar menu de navegação"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      <!-- Mobile Menu -->
      <div
        id="mobile-nav"
        class="mobile-nav"
        [class.open]="isMenuOpen()"
        [attr.inert]="!isMenuOpen() ? '' : null"
      >
        <ul class="mobile-links">
          <li><a routerLink="/" (click)="closeMenu()">Início</a></li>
          <li><a routerLink="/sobre" (click)="closeMenu()">Quem Somos</a></li>
          <li><a routerLink="/adocao" (click)="closeMenu()">Adoção</a></li>
          <li>
            <a routerLink="/doacoes" (click)="closeMenu()" class="mobile-donate">Doe Agora ❤️</a>
          </li>
          <li><a routerLink="/contato" (click)="closeMenu()">Contato</a></li>
        </ul>
      </div>
    </header>
  `,
  styles: [
    `
      .navbar {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        background: transparent;
        padding: 1.5rem 0;
        z-index: 1000;
        transition: all var(--transition-normal);
      }

      .navbar.scrolled {
        background: rgba(255, 255, 255, 0.92);
        backdrop-filter: var(--glass-blur);
        -webkit-backdrop-filter: var(--glass-blur);
        box-shadow: var(--shadow-sm);
        padding: 1rem 0;
      }

      .nav-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .logo {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .logo-icon {
        font-size: 2.5rem;
        color: var(--text-light);
      }

      .navbar.scrolled .logo-icon {
        color: var(--primary-color);
      }

      .logo-text {
        display: flex;
        flex-direction: column;
        line-height: 1;
      }

      .logo-title {
        font-family: var(--font-heading);
        font-weight: 800;
        font-size: 1.5rem;
        color: var(--text-light);
        transition: color var(--transition-fast);
      }

      .navbar.scrolled .logo-title {
        color: var(--primary-dark);
      }

      .logo-subtitle {
        font-family: var(--font-body);
        font-size: 0.9rem;
        color: var(--secondary-light);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        transition: color var(--transition-fast);
      }

      .navbar.scrolled .logo-subtitle {
        color: var(--secondary-color);
      }

      .desktop-nav {
        display: flex;
        align-items: center;
        gap: 2rem;
      }

      .nav-links {
        display: flex;
        list-style: none;
        gap: 1.5rem;
      }

      .nav-links a {
        font-weight: 600;
        color: var(--text-light);
        position: relative;
        padding: 0.5rem 0;
      }

      .navbar.scrolled .nav-links a {
        color: var(--text-main);
      }

      .nav-links a::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        width: 0;
        height: 3px;
        background: var(--secondary-light);
        border-radius: 2px;
        transition: width var(--transition-normal);
      }

      .navbar.scrolled .nav-links a::after {
        background: var(--secondary-color);
      }

      .nav-links a:hover::after,
      .nav-links a.active::after {
        width: 100%;
      }

      .nav-links a.active {
        color: var(--secondary-light);
      }

      .navbar.scrolled .nav-links a.active {
        color: var(--primary-color);
      }

      /* Mobile Toggle */
      .mobile-toggle {
        display: none;
        flex-direction: column;
        justify-content: space-between;
        width: 30px;
        height: 21px;
        background: transparent;
        border: none;
        cursor: pointer;
        z-index: 1001;
      }

      .mobile-toggle span {
        display: block;
        width: 100%;
        height: 3px;
        background-color: var(--text-light);
        border-radius: 3px;
        transition: all 0.3s ease;
      }

      .navbar.scrolled .mobile-toggle span,
      .mobile-toggle.active span {
        background-color: var(--primary-dark);
      }

      .mobile-toggle.active span:nth-child(1) {
        transform: translateY(9px) rotate(45deg);
      }

      .mobile-toggle.active span:nth-child(2) {
        opacity: 0;
      }

      .mobile-toggle.active span:nth-child(3) {
        transform: translateY(-9px) rotate(-45deg);
      }

      /* Mobile Nav */
      .mobile-nav {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100vh;
        background: var(--bg-color);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        transform: translateY(-100%);
        visibility: hidden;
        transition:
          transform 0.4s cubic-bezier(0.77, 0, 0.175, 1),
          visibility 0.4s ease;
        z-index: 999;
      }

      .mobile-nav.open {
        transform: translateY(0);
        visibility: visible;
      }

      .mobile-links {
        list-style: none;
        text-align: center;
        display: flex;
        flex-direction: column;
        gap: 2rem;
      }

      .mobile-links a {
        font-family: var(--font-heading);
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--primary-dark);
      }

      .mobile-donate {
        color: var(--accent-color) !important;
      }

      @media (max-width: 768px) {
        .desktop-nav {
          display: none;
        }
        .mobile-toggle {
          display: flex;
        }
        .navbar {
          padding: 1rem 0;
        }
      }
    `,
  ],
})
export class NavbarComponent implements OnInit {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly isScrolled = signal(false);
  readonly isMenuOpen = signal(false);

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationStart => event instanceof NavigationStart),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        if (this.isMenuOpen()) {
          this.closeMenu();
        }
      });

    this.destroyRef.onDestroy(() => {
      this.unlockBodyScroll();
    });
  }

  ngOnInit(): void {
    this.onWindowScroll();
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    const scrolled = window.scrollY > 50;
    if (scrolled !== this.isScrolled()) {
      this.isScrolled.set(scrolled);
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (this.isMenuOpen() && window.innerWidth > MOBILE_BREAKPOINT_PX) {
      this.closeMenu();
    }
  }

  @HostListener('window:keydown.escape')
  onEscapeKey(): void {
    if (this.isMenuOpen()) {
      this.closeMenu();
    }
  }

  toggleMenu(): void {
    const nextOpen = !this.isMenuOpen();
    this.isMenuOpen.set(nextOpen);
    if (nextOpen) {
      this.document.body.style.overflow = 'hidden';
    } else {
      this.unlockBodyScroll();
    }
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
    this.unlockBodyScroll();
  }

  private unlockBodyScroll(): void {
    this.document.body.style.removeProperty('overflow');
  }
}
