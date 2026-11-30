import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AboutComponent } from './about.component';

describe('AboutComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AboutComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('deve apresentar a página Sobre sem números não verificados e com caminhos claros', () => {
    const fixture = TestBed.createComponent(AboutComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent ?? '';

    expect(el.querySelector('h1')?.textContent).toContain('Sobre a ABPA Bahia');
    expect(text).toContain('Informações pendentes de validação institucional');
    expect(text).toContain('Referências gerais');
    expect(text).not.toContain('serão incorporados');
    expect(text).not.toContain('400 cães e gatos');
    expect(text).not.toContain('1939');
    expect(text).not.toContain('1949');
    expect(text).toContain('Abrigo São Francisco de Assis');
    expect(text).not.toContain('100% dos nossos abrigados');
    expect(el.querySelector('a[href="/adocao"]')).not.toBeNull();
    expect(el.querySelector('a[href="/doacoes"]')).not.toBeNull();
    expect(el.querySelector('a[href="/contato"]')).not.toBeNull();
  });
});
