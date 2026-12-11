import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  INSTITUTION_CONFIG,
  INSTITUTION_CONFIG_TOKEN,
  InstitutionConfig,
} from '../../data/institution.config';
import { GalleryComponent } from './gallery.component';

describe('GalleryComponent', () => {
  it('renderiza as quatro categorias com estados vazios honestos quando não há mídia ou eventos autorizados', async () => {
    await TestBed.configureTestingModule({
      imports: [GalleryComponent],
      providers: [
        provideRouter([]),
        {
          provide: INSTITUTION_CONFIG_TOKEN,
          useValue: { ...INSTITUTION_CONFIG, adoptionAnimals: [], events: [] },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(GalleryComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('section[aria-labelledby]').length).toBe(4);
    expect(el.querySelector('#cotidiano-title')?.textContent).toContain('Cotidiano do abrigo');
    expect(el.querySelector('#feiras-title')?.textContent).toContain('Feiras e eventos');
    expect(el.querySelector('#animais-title')?.textContent).toContain('Animais disponíveis');
    expect(el.querySelector('#acoes-title')?.textContent).toContain('Ações');
    expect(el.querySelectorAll('img').length).toBe(0);
    expect(el.querySelector('a[href="/adocao"]')).not.toBeNull();

    const anchorHrefs = Array.from(
      el.querySelectorAll<HTMLAnchorElement>('.gallery-anchors a')
    ).map((a) => a.getAttribute('href'));
    expect(anchorHrefs).toEqual([
      '/galeria#cotidiano',
      '/galeria#feiras-eventos',
      '/galeria#animais-disponiveis',
      '/galeria#acoes',
    ]);
  });

  it('deve remover a feira da Galeria já aberta no instante exato das 13h sem aguardar o ciclo de 30s', async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-12T12:59:59.000-03:00'));
      await TestBed.configureTestingModule({
        imports: [GalleryComponent],
        providers: [provideRouter([])],
      }).compileComponents();

      const fixture = TestBed.createComponent(GalleryComponent);
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).toContain(
        'Feira de Adoção — Cobasi Salvador Shopping (somente cães)'
      );

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).not.toContain(
        'Feira de Adoção — Cobasi Salvador Shopping'
      );
      expect(fixture.nativeElement.textContent).toContain(
        'Nenhum evento ou registro de feira confirmado no momento'
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('exibe somente mídia autorizada local, eventos ativos com local público distinto e animais disponíveis ligados à adoção', async () => {
    const futureConfig: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      adoptionAnimals: [],
      events: [
        {
          id: 'evt-public',
          title: 'Feira de Adoção no Parque',
          dateLabel: '15/12/2099, 09h às 13h',
          startsAt: '2099-12-15T09:00:00-03:00',
          endsAt: '2099-12-15T13:00:00-03:00',
          publicLocation: 'Parque Público da Cidade — Salvador',
          distinctFromShelter: true,
          summary: 'Encontro presencial em espaço público confirmado.',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-30',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'evt-hidden-shelter',
          title: 'Evento Ambíguo',
          dateLabel: '16/12/2099',
          startsAt: '2099-12-16T09:00:00-03:00',
          endsAt: null,
          publicLocation: 'SYNTHETIC_SHELTER_ADDRESS_MARKER',
          distinctFromShelter: false,
          summary: 'Não deve renderizar.',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-30',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
      ],
      galleryMedia: [
        {
          id: 'img-routine',
          category: 'shelter-routine',
          title: 'Cuidados matinais',
          caption: 'Registro autorizado.',
          imageUrl: 'assets/images/rotina.jpg',
          imageAlt: 'Cuidados matinais com cães',
          width: 800,
          height: 600,
          reusableConsent: true,
          consentReference: 'Autorização CMO 2026-11-30',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'img-blocked',
          category: 'actions',
          title: 'Imagem sem consentimento',
          caption: 'Não deve aparecer.',
          imageUrl: 'assets/images/sem-consentimento.jpg',
          imageAlt: 'Imagem bloqueada',
          width: 800,
          height: 600,
          reusableConsent: false,
          consentReference: null,
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
      ],
    };

    await TestBed.configureTestingModule({
      imports: [GalleryComponent],
      providers: [
        provideRouter([]),
        { provide: INSTITUTION_CONFIG_TOKEN, useValue: futureConfig },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(GalleryComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent ?? '';
    expect(text).toContain('Feira de Adoção no Parque');
    expect(text).toContain('Parque Público da Cidade — Salvador');
    expect(text).not.toContain('SYNTHETIC_SHELTER_ADDRESS_MARKER');
    expect(text).not.toContain('Imagem sem consentimento');

    const imgs = el.querySelectorAll('img');
    expect(imgs.length).toBe(1);
    expect(imgs[0].getAttribute('alt')).toBe('Cuidados matinais com cães');
    expect(imgs[0].getAttribute('width')).toBe('800');
    expect(imgs[0].getAttribute('height')).toBe('600');
    expect(el.querySelectorAll('.section-muted').length).toBe(3);
  });

  it('oculta automaticamente um evento expirado enquanto a página permanece aberta', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-05T12:59:45-03:00'));

    const expiringConfig: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      events: [
        {
          id: 'evt-expiring',
          title: 'Feira em Encerramento',
          dateLabel: '05/12/2026, 10h às 13h',
          startsAt: '2026-12-05T10:00:00-03:00',
          endsAt: '2026-12-05T13:00:00-03:00',
          publicLocation: 'Praça Pública — Salvador',
          distinctFromShelter: true,
          summary: 'Evento ativo que expira em 15 segundos.',
          verification: {
            sourceUrl: 'https://www.instagram.com/p/DgBJVb5BqZ-/',
            publishedAt: '2026-11-21',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
      ],
    };

    try {
      await TestBed.configureTestingModule({
        imports: [GalleryComponent],
        providers: [
          provideRouter([]),
          { provide: INSTITUTION_CONFIG_TOKEN, useValue: expiringConfig },
        ],
      }).compileComponents();

      const fixture = TestBed.createComponent(GalleryComponent);
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).textContent).toContain('Feira em Encerramento');

      vi.advanceTimersByTime(30_000);
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).textContent).not.toContain(
        'Feira em Encerramento'
      );
    } finally {
      vi.useRealTimers();
    }
  });
});
