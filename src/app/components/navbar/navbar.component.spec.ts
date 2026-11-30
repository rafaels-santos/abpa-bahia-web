import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { NavbarComponent } from './navbar.component';

@Component({
  standalone: true,
  template: '',
})
class DummyRouteComponent {}

describe('NavbarComponent', () => {
  beforeEach(async () => {
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true, writable: true });
    Object.defineProperty(window, 'innerWidth', { value: 375, configurable: true, writable: true });
    document.body.style.removeProperty('overflow');

    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([
          { path: '', component: DummyRouteComponent },
          { path: 'sobre', component: DummyRouteComponent },
        ]),
      ],
    }).compileComponents();
  });

  afterEach(() => {
    document.body.style.removeProperty('overflow');
    vi.restoreAllMocks();
  });

  it('should start unscrolled with mobile menu closed', async () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    await fixture.whenStable();

    const header = fixture.nativeElement.querySelector('header.navbar') as HTMLElement;
    const toggle = fixture.nativeElement.querySelector('.mobile-toggle') as HTMLButtonElement;
    const mobileNav = fixture.nativeElement.querySelector('#mobile-nav') as HTMLElement;

    expect(header.classList.contains('scrolled')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(mobileNav.classList.contains('open')).toBe(false);
    expect(mobileNav.hasAttribute('inert')).toBe(true);
  });

  it('should toggle scrolled class based on window.scrollY', async () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    await fixture.whenStable();

    const header = fixture.nativeElement.querySelector('header.navbar') as HTMLElement;

    Object.defineProperty(window, 'scrollY', { value: 80, configurable: true, writable: true });
    window.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(header.classList.contains('scrolled')).toBe(true);

    Object.defineProperty(window, 'scrollY', { value: 10, configurable: true, writable: true });
    window.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();
    expect(header.classList.contains('scrolled')).toBe(false);
  });

  it('should lock body scroll when opening menu and remove inline overflow when closing', async () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    await fixture.whenStable();

    const toggle = fixture.nativeElement.querySelector('.mobile-toggle') as HTMLButtonElement;
    const mobileNav = fixture.nativeElement.querySelector('#mobile-nav') as HTMLElement;

    toggle.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.isMenuOpen()).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(mobileNav.hasAttribute('inert')).toBe(false);

    toggle.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.isMenuOpen()).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(mobileNav.hasAttribute('inert')).toBe(true);
  });

  it('should close mobile menu and unlock scroll on Escape key', async () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    await fixture.whenStable();

    fixture.componentInstance.toggleMenu();
    await fixture.whenStable();
    expect(document.body.style.overflow).toBe('hidden');

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(fixture.componentInstance.isMenuOpen()).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('should close mobile menu and unlock scroll when resizing above mobile breakpoint', async () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    await fixture.whenStable();

    fixture.componentInstance.toggleMenu();
    await fixture.whenStable();
    expect(document.body.style.overflow).toBe('hidden');

    Object.defineProperty(window, 'innerWidth', {
      value: 1024,
      configurable: true,
      writable: true,
    });
    window.dispatchEvent(new Event('resize'));
    await fixture.whenStable();

    expect(fixture.componentInstance.isMenuOpen()).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('should close mobile menu and unlock scroll on route navigation', async () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    const router = TestBed.inject(Router);
    await fixture.whenStable();

    fixture.componentInstance.toggleMenu();
    await fixture.whenStable();
    expect(document.body.style.overflow).toBe('hidden');

    await router.navigateByUrl('/sobre');
    await fixture.whenStable();

    expect(fixture.componentInstance.isMenuOpen()).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('should unlock body scroll when component is destroyed while menu is open', async () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    await fixture.whenStable();

    fixture.componentInstance.toggleMenu();
    expect(document.body.style.overflow).toBe('hidden');

    fixture.destroy();
    expect(document.body.style.overflow).toBe('');
  });
});
