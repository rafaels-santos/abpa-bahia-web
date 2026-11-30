import { TestBed } from '@angular/core/testing';
import { PageHeaderComponent } from './page-header.component';

describe('PageHeaderComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageHeaderComponent],
    }).compileComponents();
  });

  it('deve renderizar título, eyebrow e subtítulo quando informados', () => {
    const fixture = TestBed.createComponent(PageHeaderComponent);
    fixture.componentRef.setInput('eyebrow', 'Seção');
    fixture.componentRef.setInput('title', 'Título da Página');
    fixture.componentRef.setInput('subtitle', 'Subtítulo claro e acolhedor.');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.header-eyebrow')?.textContent?.trim()).toBe('Seção');
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Título da Página');
    expect(el.querySelector('.header-subtitle')?.textContent?.trim()).toBe(
      'Subtítulo claro e acolhedor.'
    );
  });

  it('deve omitir eyebrow e subtítulo quando não informados', () => {
    const fixture = TestBed.createComponent(PageHeaderComponent);
    fixture.componentRef.setInput('title', 'Apenas Título');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.header-eyebrow')).toBeNull();
    expect(el.querySelector('.header-subtitle')).toBeNull();
  });
});
