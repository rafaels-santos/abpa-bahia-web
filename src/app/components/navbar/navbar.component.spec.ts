import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarComponent>;
  let component: NavbarComponent;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([
          { path: '', component: NavbarComponent },
          { path: 'sobre', component: NavbarComponent },
        ]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    document.body.style.removeProperty('overflow');
  });

  it('deve renderizar links claros para todas as páginas e iniciar com menu mobile fechado e inerte', () => {
    const el = fixture.nativeElement as HTMLElement;
    const links = Array.from(el.querySelectorAll('.desktop-nav a')).map((a) =>
      a.getAttribute('href')
    );
    const toggle = el.querySelector<HTMLButtonElement>('.mobile-toggle');
    const mobileNav = el.querySelector<HTMLElement>('#mobile-menu');

    expect(links).toEqual(['/', '/sobre', '/adocao', '/galeria', '/contato', '/doacoes']);
    expect(toggle?.getAttribute('aria-expanded')).toBe('false');
    expect(toggle?.getAttribute('aria-controls')).toBe('mobile-menu');
    expect(mobileNav?.hasAttribute('inert')).toBe(true);
  });

  it('deve abrir e fechar o menu mobile travando e restaurando o scroll do body corretamente', () => {
    const el = fixture.nativeElement as HTMLElement;
    const toggle = el.querySelector<HTMLButtonElement>('.mobile-toggle')!;
    const mobileNav = el.querySelector<HTMLElement>('#mobile-menu')!;

    toggle.click();
    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(mobileNav.hasAttribute('inert')).toBe(false);
    expect(document.body.style.overflow).toBe('hidden');

    toggle.click();
    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(mobileNav.hasAttribute('inert')).toBe(true);
    expect(document.body.style.overflow).toBe('');
  });

  it('deve fechar o menu ao pressionar Escape devolvendo o foco ao botão, ao redimensionar para desktop e ao navegar de rota', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const toggle = el.querySelector<HTMLButtonElement>('.mobile-toggle')!;
    const focusSpy = vi.spyOn(toggle, 'focus');

    component.toggleMenu();
    fixture.detectChanges();
    expect(component.isMenuOpen()).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(component.isMenuOpen()).toBe(false);
    expect(document.body.style.overflow).toBe('');
    expect(focusSpy).toHaveBeenCalledTimes(1);

    component.toggleMenu();
    fixture.detectChanges();
    const menuLinks = Array.from(el.querySelectorAll<HTMLAnchorElement>('#mobile-menu a[href]'));
    const lastLink = menuLinks[menuLinks.length - 1];
    const lastLinkFocusSpy = vi.spyOn(lastLink, 'focus');

    lastLink.focus();
    const tabEvent = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    document.dispatchEvent(tabEvent);
    expect(tabEvent.defaultPrevented).toBe(true);
    expect(focusSpy).toHaveBeenCalledTimes(2);

    toggle.focus();
    const shiftTabEvent = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      cancelable: true,
    });
    document.dispatchEvent(shiftTabEvent);
    expect(shiftTabEvent.defaultPrevented).toBe(true);
    expect(lastLinkFocusSpy).toHaveBeenCalledTimes(2);
    component.closeMenu();

    component.toggleMenu();
    fixture.detectChanges();
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    window.dispatchEvent(new Event('resize'));
    fixture.detectChanges();
    expect(component.isMenuOpen()).toBe(false);

    component.toggleMenu();
    fixture.detectChanges();
    await router.navigateByUrl('/sobre');
    fixture.detectChanges();
    expect(component.isMenuOpen()).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('deve atualizar classe scrolled ao rolar e limpar overflow ao destruir o componente', () => {
    Object.defineProperty(window, 'scrollY', { value: 120, configurable: true });
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    expect(component.isScrolled()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).querySelector('header.scrolled')).not.toBeNull();

    component.toggleMenu();
    expect(document.body.style.overflow).toBe('hidden');

    fixture.destroy();
    expect(document.body.style.overflow).toBe('');
  });
});
