import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import {
  INSTITUTION_CONFIG,
  INSTITUTION_CONFIG_TOKEN,
  InstitutionConfig,
} from '../../data/institution.config';
import { AdoptionComponent } from './adoption.component';

describe('AdoptionComponent', () => {
  describe('com configuração padrão (feira 12/12/2026 — somente cães)', () => {
    beforeEach(async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-12-11T12:00:00-03:00'));
      await TestBed.configureTestingModule({
        imports: [AdoptionComponent],
        providers: [provideRouter([])],
      }).compileComponents();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('deve exibir os 6 cães da feira de 12/12 na Cobasi com placeholder local, sem gatos e sem alegações não verificadas', () => {
      const fixture = TestBed.createComponent(AdoptionComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const text = el.textContent ?? '';
      const filterButtons = Array.from(el.querySelectorAll<HTMLButtonElement>('.filter-btn'));

      expect(text).toContain('orientações gerais de guarda responsável');
      expect(text).toContain('Seleção parcial:');
      expect(text).not.toContain('datada para a feira');
      expect(text).toContain('Feira de Adoção — Cobasi Salvador Shopping (somente cães)');
      expect(text).not.toContain('Agromix Imbuí');
      expect(el.querySelector('#feiras')).not.toBeNull();
      expect(el.querySelectorAll('.animal-card').length).toBe(6);
      expect(filterButtons.map((b) => b.textContent?.trim())).toEqual([
        'Todos (6)',
        'Cães (6)',
        'Gatos (0)',
      ]);
      for (const name of ['Martha', 'Xote', 'Cravo', 'Margarida', 'Baião', 'Dandara']) {
        expect(text).toContain(name);
      }
      expect(
        Array.from(el.querySelectorAll<HTMLImageElement>('.animal-media img')).map((img) =>
          img.getAttribute('src')
        )
      ).toEqual([
        '/assets/adoption/martha.jpg',
        '/assets/adoption/xote.jpg',
        '/assets/adoption/cravo.jpg',
        '/assets/adoption/margarida.jpg',
        '/assets/adoption/baiao.jpg',
        '/assets/adoption/dandara.jpg',
      ]);
      expect(
        el.querySelectorAll('a[href="https://www.instagram.com/abpabahia/p/DgyE5qNBoGZ/"]').length
      ).toBeGreaterThanOrEqual(7);
      expect(text).not.toContain('Disponível ·');
      expect(text).not.toContain('Porte');
      expect(text).not.toContain('Caramelo');
      expect(text).not.toContain('Mia');
      expect(text).not.toContain('Bidu');
      expect(text).not.toContain('termo de guarda');
      expect(text).not.toContain('agenda o encontro');
      expect(text).not.toContain('garantir o bem-estar');
    });

    it('deve remover a feira da tela já aberta no instante exato das 13h sem aguardar o ciclo de 30s', () => {
      vi.setSystemTime(new Date('2026-12-12T12:59:59.000-03:00'));
      const fixture = TestBed.createComponent(AdoptionComponent);
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).toContain(
        'Feira de Adoção — Cobasi Salvador Shopping (somente cães)'
      );

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.textContent).not.toContain('Feira de Adoção — Cobasi Salvador Shopping');
      expect(el.textContent).toContain('Nenhuma feira confirmada no momento');
      expect(el.querySelectorAll('.animal-card').length).toBe(6);
    });

    it('deve manter os 6 cães disponíveis após o término da feira às 13h de 12/12/2026 enquanto o evento expira no limite exato', () => {
      vi.setSystemTime(new Date('2026-12-12T12:59:59.999-03:00'));
      const beforeFixture = TestBed.createComponent(AdoptionComponent);
      beforeFixture.detectChanges();
      expect(beforeFixture.nativeElement.textContent).toContain(
        'Feira de Adoção — Cobasi Salvador Shopping (somente cães)'
      );
      beforeFixture.destroy();

      vi.setSystemTime(new Date('2026-12-12T13:00:00.000-03:00'));
      const fixture = TestBed.createComponent(AdoptionComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('.animal-card').length).toBe(6);
      expect(el.querySelectorAll('.filter-btn').length).toBe(3);
      expect(el.textContent).not.toContain('Feira de Adoção — Cobasi Salvador Shopping');
      expect(el.textContent).toContain('Nenhuma feira confirmada no momento');
    });

    it('deve atualizar o checklist local de preparo para adoção e permitir limpar marcações', () => {
      const fixture = TestBed.createComponent(AdoptionComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const checkboxes = Array.from(el.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'));

      expect(checkboxes.length).toBe(5);
      expect(el.querySelector('.progress-count')?.textContent).toContain('0 de 5');

      checkboxes[0].click();
      checkboxes[1].click();
      fixture.detectChanges();
      expect(el.querySelector('.progress-count')?.textContent).toContain('2 de 5');

      checkboxes[2].click();
      checkboxes[3].click();
      checkboxes[4].click();
      fixture.detectChanges();
      expect(el.querySelector('.progress-count')?.textContent).toContain('5 de 5');
      expect(el.querySelector('.progress-message')?.textContent).toContain('boa base');

      const resetButton = el.querySelector<HTMLButtonElement>('.btn-reset');
      expect(resetButton).not.toBeNull();
      resetButton?.click();
      fixture.detectChanges();

      expect(el.querySelector('.progress-count')?.textContent).toContain('0 de 5');
    });
  });

  it('mostra cão e gato fictícios apenas no modo de demonstração e mantém o aviso explícito', async () => {
    await TestBed.configureTestingModule({
      imports: [AdoptionComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { queryParamMap: convertToParamMap({ demo: 'animais' }) },
            queryParamMap: of(convertToParamMap({ demo: 'animais' })),
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AdoptionComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelectorAll('.animal-card').length).toBe(2);
    expect(el.textContent).toContain('Demonstração — dados fictícios');
    expect(el.textContent).toContain('Exemplo fictício');
    expect(el.textContent).not.toContain('Disponível ·');
    expect(el.querySelectorAll('.filter-btn').length).toBe(3);
    expect(el.querySelector<HTMLAnchorElement>('.animal-action')?.search).toContain('demo=animais');
  });

  describe('quando houver animais verificados no catálogo', () => {
    const configWithVerifiedAnimals: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      adoptionAnimals: [
        {
          id: 'cao-1',
          name: 'Sol',
          species: 'Cão',
          sex: 'Fêmea',
          ageStage: 'Adulta',
          size: 'Médio',
          summary: 'Dócil e acostumada a passeios tranquilos.',
          imageUrl: '/assets/sol.webp',
          imageAlt: 'Cadela Sol no abrigo',
          sourceVerified: true,
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'gato-1',
          name: 'Caju',
          species: 'Gato',
          sex: 'Macho',
          ageStage: 'Jovem',
          size: 'Pequeno',
          summary: 'Curioso e tranquilo em ambientes telados.',
          imageUrl: '/assets/caju.webp',
          imageAlt: 'Gato Caju descansando',
          sourceVerified: true,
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

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [AdoptionComponent],
        providers: [
          provideRouter([]),
          { provide: INSTITUTION_CONFIG_TOKEN, useValue: configWithVerifiedAnimals },
        ],
      }).compileComponents();
    });

    it('deve filtrar animais por espécie com feedback acessível e contagens apenas nos filtros', () => {
      const fixture = TestBed.createComponent(AdoptionComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const filterButtons = Array.from(el.querySelectorAll<HTMLButtonElement>('.filter-btn'));

      expect(el.querySelectorAll('.animal-card').length).toBe(2);
      expect(el.querySelector<HTMLAnchorElement>('.animal-action')?.getAttribute('href')).toBe(
        '/adocao/cao-1'
      );
      expect(el.querySelector('.verified-banner')?.textContent).toContain('Seleção parcial');
      expect(filterButtons.map((b) => b.textContent?.trim())).toEqual([
        'Todos (2)',
        'Cães (1)',
        'Gatos (1)',
      ]);
      expect(el.querySelector('.catalog-status')?.textContent).not.toContain('2');

      filterButtons[1].click();
      fixture.detectChanges();
      expect(el.querySelectorAll('.animal-card').length).toBe(1);
      expect(el.textContent).toContain('Sol');
      expect(el.textContent).not.toContain('Caju');
      expect(filterButtons[1].getAttribute('aria-pressed')).toBe('true');

      filterButtons[2].click();
      fixture.detectChanges();
      expect(el.querySelectorAll('.animal-card').length).toBe(1);
      expect(el.textContent).toContain('Caju');
      expect(el.textContent).not.toContain('Sol');
      expect(filterButtons[2].getAttribute('aria-pressed')).toBe('true');
    });

    it('deve omitir animais marcados como indisponíveis (available: false)', () => {
      const fixture = TestBed.createComponent(AdoptionComponent);
      const component = fixture.componentInstance;
      expect(component.animals().every((a) => a.available !== false)).toBe(true);
    });
  });

  describe('fallback sem foto e sem campos opcionais sem fonte', () => {
    const configWithoutPhoto: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      events: [],
      adoptionAnimals: [
        {
          id: 'ani-no-photo',
          name: 'Margarida',
          species: 'Cão',
          sex: 'Fêmea',
          ageStage: '5 meses',
          size: null,
          summary: null,
          imageUrl: null,
          imageAlt: '',
          sourceVerified: true,
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-12-06',
            checkedAt: '2026-12-06',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
      ],
    };

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [AdoptionComponent],
        providers: [
          provideRouter([]),
          { provide: INSTITUTION_CONFIG_TOKEN, useValue: configWithoutPhoto },
        ],
      }).compileComponents();
    });

    it('deve renderizar fallback sem imagem, omitir Porte quando nulo e exibir estado vazio de feiras', () => {
      const fixture = TestBed.createComponent(AdoptionComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const placeholder = el.querySelector<HTMLImageElement>('.animal-card img.animal-placeholder');
      expect(placeholder?.getAttribute('src')).toBe('/assets/adoption/dog-placeholder.png');
      expect(placeholder?.alt).toContain('Ilustração acolhedora de cão');
      expect(el.textContent).not.toContain('Porte');
      expect(el.textContent).toContain('Nenhuma feira confirmada no momento');
      expect(el.querySelector('a[href="https://www.instagram.com/abpabahia/"]')).not.toBeNull();
    });
  });
});
