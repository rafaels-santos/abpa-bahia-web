import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import {
  INSTITUTION_CONFIG,
  INSTITUTION_CONFIG_TOKEN,
  InstitutionConfig,
} from '../../data/institution.config';
import { ADOPTION_DEMO_ANIMALS } from '../../data/adoption-demo.data';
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
  async function configure(config: InstitutionConfig, id = 'cravo', demo = false) {
    const queryParamMap = convertToParamMap(demo ? { demo: 'animais' } : {});
    await TestBed.configureTestingModule({
      imports: [AnimalProfileComponent],
      providers: [
        provideRouter([]),
        { provide: INSTITUTION_CONFIG_TOKEN, useValue: config },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ id }), queryParamMap },
            paramMap: of(convertToParamMap({ id })),
            queryParamMap: of(queryParamMap),
          },
        },
      ],
    }).compileComponents();
  }

  it('mostra perfil de demonstração claramente fictício e não ativa contato externo', async () => {
    const demoDog = ADOPTION_DEMO_ANIMALS[0];
    await configure({ ...INSTITUTION_CONFIG, adoptionAnimals: [] }, demoDog.id, true);
    const fixture = TestBed.createComponent(AnimalProfileComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toBe('Bento (exemplo)');
    expect(el.textContent).toContain('Dados fictícios para testar a tela');
    expect(el.textContent).toContain('não representa uma oferta real de adoção');
    expect(el.querySelector<HTMLButtonElement>('.direct-link')?.disabled).toBe(true);
    expect(el.querySelector('a.direct-link')).toBeNull();
    expect(el.querySelector('.source-link')).toBeNull();
    expect(el.querySelector('.copy-message')?.textContent).toContain('mensagem de exemplo');
  });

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
    expect(directLink?.getAttribute('aria-label')).toBeNull();
    expect(directLink?.textContent).toContain('Quero adotar o Cravo');
    expect(el.textContent).not.toContain('Disponibilidade confirmada em');
    expect(el.textContent).not.toContain('Fotos e vídeos serão exibidos');
    expect(el.textContent).not.toContain('Disponível ·');
    expect(directLink?.getAttribute('aria-describedby')).toBe('direct-note');
    expect(el.querySelector('#direct-note')?.textContent).toContain('nova aba');
  });

  it('não exibe perfil nem CTA quando o animal não está na seleção disponível', async () => {
    await configure({ ...INSTITUTION_CONFIG, adoptionAnimals: [] }, 'indisponivel');
    const fixture = TestBed.createComponent(AnimalProfileComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Este perfil não está disponível');
    expect(el.querySelector('.direct-link')).toBeNull();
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

  it('limpa o feedback de cópia quando o parâmetro :id da rota muda', async () => {
    const paramSubject = new BehaviorSubject(convertToParamMap({ id: 'cravo' }));
    await TestBed.configureTestingModule({
      imports: [AnimalProfileComponent],
      providers: [
        provideRouter([]),
        {
          provide: INSTITUTION_CONFIG_TOKEN,
          useValue: {
            ...INSTITUTION_CONFIG,
            adoptionAnimals: [
              verifiedDog,
              {
                ...verifiedDog,
                id: 'pitanga',
                name: 'Pitanga',
                species: 'Gato',
                sex: 'Fêmea',
              },
            ],
          },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: paramSubject.value,
              queryParamMap: convertToParamMap({}),
            },
            paramMap: paramSubject.asObservable(),
            queryParamMap: of(convertToParamMap({})),
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AnimalProfileComponent);
    fixture.detectChanges();

    await fixture.componentInstance.copyMessage();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.copy-status')?.textContent?.trim()).not.toBe('');

    paramSubject.next(convertToParamMap({ id: 'pitanga' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.copy-status')?.textContent?.trim()).toBe('');
  });

  it('descarta resultado de cópia pendente (sucesso ou falha) iniciada antes de trocar :id', async () => {
    const paramSubject = new BehaviorSubject(convertToParamMap({ id: 'cravo' }));
    let resolveCopy!: () => void;
    let rejectCopy!: (err: unknown) => void;
    const writeTextSpy = vi
      .fn<(text: string) => Promise<void>>()
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            resolveCopy = resolve;
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise<void>((_, reject) => {
            rejectCopy = reject;
          })
      );
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextSpy },
      configurable: true,
    });

    await TestBed.configureTestingModule({
      imports: [AnimalProfileComponent],
      providers: [
        provideRouter([]),
        {
          provide: INSTITUTION_CONFIG_TOKEN,
          useValue: {
            ...INSTITUTION_CONFIG,
            adoptionAnimals: [
              verifiedDog,
              {
                ...verifiedDog,
                id: 'pitanga',
                name: 'Pitanga',
                species: 'Gato',
                sex: 'Fêmea',
              },
            ],
          },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: paramSubject.value,
              queryParamMap: convertToParamMap({}),
            },
            paramMap: paramSubject.asObservable(),
            queryParamMap: of(convertToParamMap({})),
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AnimalProfileComponent);
    fixture.detectChanges();

    const pendingSuccess = fixture.componentInstance.copyMessage();
    paramSubject.next(convertToParamMap({ id: 'pitanga' }));
    fixture.detectChanges();
    resolveCopy();
    await pendingSuccess;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.copy-status')?.textContent?.trim()).toBe('');

    const pendingFailure = fixture.componentInstance.copyMessage();
    paramSubject.next(convertToParamMap({ id: 'cravo' }));
    fixture.detectChanges();
    rejectCopy(new Error('clipboard blocked'));
    await pendingFailure;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.copy-status')?.textContent?.trim()).toBe('');
  });
});
