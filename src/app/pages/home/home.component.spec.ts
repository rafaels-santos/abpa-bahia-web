import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('deve apresentar caminhos claros para adoção, doações, sobre e contato', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('adoção responsável');
    expect(el.querySelector('a[href="/sobre"]')).not.toBeNull();
    expect(el.querySelector('a[href="/adocao"]')).not.toBeNull();
    expect(el.querySelector('a[href="/doacoes"]')).not.toBeNull();
    expect(el.querySelector('a[href="/adocao#feiras"]')).not.toBeNull();
    expect(el.querySelector('a[href="/galeria"]')).not.toBeNull();
    expect(el.querySelector('a[href="/contato"]')).not.toBeNull();
  });

  it('não deve exibir perfis fictícios ou números não verificados e deve exibir fotos locais autorizadas, Apoia.se e PIX oficial canônico', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent ?? '';
    const imgs = Array.from(el.querySelectorAll('img'));

    expect(imgs.length).toBeGreaterThan(0);
    expect(imgs.every((img) => img.getAttribute('src')?.startsWith('/assets/adoption/'))).toBe(true);
    expect(text).not.toContain('Caramelo');
    expect(text).not.toContain('Mia');
    expect(text).not.toContain('Thor');
    expect(text).not.toContain('~400');
    expect(text).not.toContain('mais de 400');
    expect(text).not.toContain('1939');
    expect(text).not.toContain('1949');
    expect(text).toContain('Apoia.se');
    expect(text).toContain('dindodinda@abpabahia.org.br');
    expect(el.querySelector('a[href="https://www.instagram.com/abpabahia/p/Dap0v70DMrn/"]')).not.toBeNull();
    expect(el.querySelector('a[href*="Dga5Swwt5I_"]')).toBeNull();
    expect(el.querySelector('a[href="/galeria"]')).not.toBeNull();
  });

  it('não deve aplicar margem negativa no topo da seção hero', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    const styles = Array.from(document.querySelectorAll('style'))
      .map((style) => style.textContent ?? '')
      .join('\n');

    expect(styles).not.toContain('margin-top: -80px');
  });

  it('deve remover a feira da Home já aberta no instante exato das 13h sem aguardar o ciclo de 30s', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-12T12:59:59.000-03:00'));
      const fixture = TestBed.createComponent(HomeComponent);
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).toContain(
        'Feira de Adoção — Cobasi Salvador Shopping (somente cães)'
      );

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).not.toContain(
        'Feira de Adoção — Cobasi Salvador Shopping'
      );
      expect(fixture.nativeElement.textContent).toContain('Nenhuma feira confirmada no momento');
    } finally {
      vi.useRealTimers();
    }
  });
});
