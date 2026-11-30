import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  INSTITUTION_CONFIG,
  INSTITUTION_CONFIG_TOKEN,
  InstitutionConfig,
} from '../../data/institution.config';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  it('deve exibir estado honesto sem contatos, PIX ou redes não verificados na configuração padrão', async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent ?? '';
    expect(text).toContain('Instagram oficial');
    expect(text).not.toContain('serão publicados');
    expect(text).not.toContain('dindodinda@abpabahia.org.br');
    expect(text).not.toContain('3346-6321');
    expect(text).not.toContain('Marques de Olinda');
    expect(text).not.toContain('1939');
    expect(el.querySelector('a[href="https://www.instagram.com/abpabahia/"]')).not.toBeNull();
    expect(el.querySelector('a[href="/galeria"]')).not.toBeNull();
  });

  it('deve renderizar links clicáveis e seguros quando canais verificados forem fornecidos', async () => {
    const verifiedConfig: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      channels: {
        email: 'oficial@exemplo.org.br',
        phoneDisplay: '(71) 99999-0000',
        phoneHref: 'tel:+5571999990000',
        whatsappDisplay: null,
        whatsappUrl: null,
        socialLinks: [{ label: 'Instagram oficial', url: 'https://instagram.com/exemplo' }],
      },
    };

    await TestBed.configureTestingModule({
      imports: [FooterComponent],
      providers: [
        provideRouter([]),
        { provide: INSTITUTION_CONFIG_TOKEN, useValue: verifiedConfig },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const mailLink = el.querySelector<HTMLAnchorElement>('a[href="mailto:oficial@exemplo.org.br"]');
    const phoneLink = el.querySelector<HTMLAnchorElement>('a[href="tel:+5571999990000"]');
    const socialLink = el.querySelector<HTMLAnchorElement>('a[target="_blank"]');

    expect(mailLink).not.toBeNull();
    expect(phoneLink).not.toBeNull();
    expect(socialLink?.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
