import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import {
  INSTITUTION_CONFIG,
  INSTITUTION_CONFIG_TOKEN,
  InstitutionConfig,
} from '../../data/institution.config';
import { AnimalProfileComponent } from './animal-profile.component';

const verifiedDog = {
  id: 'cravo',
  name: 'Cravo',
  species: 'Cão' as const,
  sex: 'Macho' as const,
  ageStage: '5 meses',
  size: null,
  summary: 'Descrição verificada pela equipe.',
  imageUrl: null,
  imageAlt: 'Ilustração genérica de cão',
  sourceVerified: true as const,
  verification: {
    sourceUrl: 'https://www.instagram.com/abpabahia/',
    publishedAt: '2026-12-06',
    checkedAt: '2026-12-06',
    status: 'confirmed' as const,
    validatedBy: 'ABPA',
  },
};

describe('AnimalProfileComponent', () => {
  async function configure(config: InstitutionConfig, id = 'cravo') {
    await TestBed.configureTestingModule({
      imports: [AnimalProfileComponent],
      providers: [
        provideRouter([]),
        { provide: INSTITUTION_CONFIG_TOKEN, useValue: config },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ id }) },
            paramMap: of(convertToParamMap({ id })),
          },
        },
      ],
    }).compileComponents();
  }

  it('exibe os dados verificados, arte acolhedora sem foto, texto sugerido e link ao Direct', async () => {
    await configure({ ...INSTITUTION_CONFIG, adoptionAnimals: [verifiedDog] });
    const fixture = TestBed.createComponent(AnimalProfileComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Cravo');
    expect(el.textContent).toContain('5 meses');
    expect(el.textContent).toContain('Descrição verificada pela equipe.');
    expect(el.querySelector('.animal-placeholder')?.getAttribute('src')).toBe(
      '/assets/adoption/dog-placeholder.png'
    );
    expect(el.textContent).toContain(
      'Olá! Gostaria de saber mais informações sobre o cão Cravo. Tenho interesse em adotá-lo.'
    );
    const directLink = el.querySelector<HTMLAnchorElement>('.direct-link');
    expect(directLink?.href).toBe('https://ig.me/m/abpabahia');
    expect(directLink?.target).toBe('_blank');
  });

  it('não exibe perfil nem CTA quando o animal não está na seleção disponível', async () => {
    await configure({ ...INSTITUTION_CONFIG, adoptionAnimals: [] }, 'indisponivel');
    const fixture = TestBed.createComponent(AnimalProfileComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Este perfil não está disponível');
    expect(el.querySelector('.adoption-direct-link')).toBeNull();
    expect(el.querySelector('a[href="/adocao"]')).not.toBeNull();
  });

  it('compõe a mensagem de adoção no feminino para gatas', async () => {
    await configure(
      {
        ...INSTITUTION_CONFIG,
        adoptionAnimals: [
          {
            ...verifiedDog,
            id: 'pitanga',
            name: 'Pitanga',
            species: 'Gato',
            sex: 'Fêmea',
          },
        ],
      },
      'pitanga'
    );
    const fixture = TestBed.createComponent(AnimalProfileComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Olá! Gostaria de saber mais informações sobre a gata Pitanga. Tenho interesse em adotá-la.'
    );
  });
});
