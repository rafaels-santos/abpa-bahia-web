import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  beforeEach(async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render hero heading and primary action links', async () => {
    const fixture = TestBed.createComponent(HomeComponent);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.hero h1')?.textContent).toContain(
      'Amor e Proteção para quem mais precisa',
    );
    expect(compiled.querySelector('.hero-buttons a[href="/adocao"]')).not.toBeNull();
    expect(compiled.querySelector('.hero-buttons a[href="/doacoes"]')).not.toBeNull();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('should not apply negative top margin to the hero section', async () => {
    const fixture = TestBed.createComponent(HomeComponent);
    await fixture.whenStable();

    const styles = Array.from(document.querySelectorAll('style'))
      .map((style) => style.textContent ?? '')
      .join('\n');

    expect(styles).not.toContain('margin-top: -80px');
  });
});
