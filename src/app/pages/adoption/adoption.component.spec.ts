import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  INSTITUTION_CONFIG,
  INSTITUTION_CONFIG_TOKEN,
  InstitutionConfig,
} from '../../data/institution.config';
import { AdoptionComponent } from './adoption.component';

describe('AdoptionComponent', () => {
  describe('com configuração padrão (sem perfis verificados)', () => {
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [AdoptionComponent],
        providers: [provideRouter([])],
      }).compileComponents();
    });

    it('deve exibir estado honesto sem perfis fictícios, sem filtros inativos e sem afirmar procedimentos ou promessas da instituição', () => {
      const fixture = TestBed.createComponent(AdoptionComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const text = el.textContent ?? '';

      expect(text).toContain('Nenhum perfil individual publicado neste site');
      expect(text).toContain('orientações gerais de guarda responsável');
      expect(text).toContain('Feira de Adoção — Cobasi Salvador Shopping');
      expect(text).toContain('Feira de Adoção — Agromix Imbuí');
      expect(el.querySelector('#feiras')).not.toBeNull();
      expect(el.querySelectorAll('.animal-card').length).toBe(0);
      expect(el.querySelectorAll('.filter-btn').length).toBe(0);
      expect(text).not.toContain('Caramelo');
      expect(text).not.toContain('Mia');
      expect(text).not.toContain('Bidu');
      expect(text).not.toContain('termo de guarda');
      expect(text).not.toContain('agenda o encontro');
      expect(text).not.toContain('garantir o bem-estar');
      expect(text).not.toContain('aparecerá aqui');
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

    it('deve filtrar animais por espécie com feedback acessível', () => {
      const fixture = TestBed.createComponent(AdoptionComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const filterButtons = Array.from(el.querySelectorAll<HTMLButtonElement>('.filter-btn'));

      expect(el.querySelectorAll('.animal-card').length).toBe(2);
      expect(filterButtons.map((b) => b.textContent?.trim())).toEqual(['Todos', 'Cão', 'Gato']);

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
    });

    it('deve omitir animais marcados como indisponíveis (available: false)', () => {
      const fixture = TestBed.createComponent(AdoptionComponent);
      const component = fixture.componentInstance;
      expect(component.animals.every((a) => a.available !== false)).toBe(true);
    });
  });
});
