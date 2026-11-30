import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  INSTITUTION_CONFIG,
  INSTITUTION_CONFIG_TOKEN,
  InstitutionConfig,
} from '../../data/institution.config';
import { ContactComponent } from './contact.component';

describe('ContactComponent', () => {
  describe('com configuração padrão (sem canais verificados)', () => {
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ContactComponent],
        providers: [provideRouter([])],
      }).compileComponents();
    });

    it('não deve renderizar formulário simulado nem mapa ilustrativo e deve exibir estado honesto', () => {
      const fixture = TestBed.createComponent(ContactComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const text = el.textContent ?? '';

      expect(el.querySelector('form')).toBeNull();
      expect(el.querySelector('.map-placeholder')).toBeNull();
      expect(text).toContain('Canais oficiais ainda não publicados neste site');
      expect(text).not.toContain('serão exibidos aqui');
      expect(text).not.toContain('Abrir no Google Maps');
      expect(text).not.toContain('3346-6321');
      expect(text).not.toContain('contato@abpabahia.org.br');
    });

    it('deve alternar o guia de preparação por assunto com aria-pressed atualizado', () => {
      const fixture = TestBed.createComponent(ContactComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('.topic-btn'));

      expect(buttons.length).toBe(4);
      expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
      expect(el.querySelector('.guide-panel h3')?.textContent).toContain('adotar');

      buttons[2].click();
      fixture.detectChanges();

      expect(buttons[2].getAttribute('aria-pressed')).toBe('true');
      expect(buttons[0].getAttribute('aria-pressed')).toBe('false');
      expect(el.querySelector('.guide-panel h3')?.textContent).toContain('voluntário');
    });
  });

  describe('quando houver canais oficiais verificados', () => {
    const configWithChannels: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      channels: {
        email: 'atendimento@exemplo.org.br',
        phoneDisplay: '(71) 98888-7777',
        phoneHref: 'tel:+5571988887777',
        whatsappDisplay: '(71) 98888-7777',
        whatsappUrl: 'https://wa.me/5571988887777',
        address: 'Salvador - BA',
        visitingNotes: 'Visitas mediante agendamento prévio.',
        socialLinks: [
          {
            label: 'Instagram',
            url: 'https://www.instagram.com/exemplo/',
            handle: '@exemplo',
          },
        ],
      },
    };

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ContactComponent],
        providers: [
          provideRouter([]),
          { provide: INSTITUTION_CONFIG_TOKEN, useValue: configWithChannels },
        ],
      }).compileComponents();
    });

    it('deve renderizar links de contato clicáveis e seguros', () => {
      const fixture = TestBed.createComponent(ContactComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('a[href="mailto:atendimento@exemplo.org.br"]')).not.toBeNull();
      expect(el.querySelector('a[href="tel:+5571988887777"]')).not.toBeNull();

      const externalLinks = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]'));
      expect(externalLinks.length).toBe(2);
      for (const link of externalLinks) {
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      }
    });
  });
});
