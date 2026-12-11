import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { StatusNoticeComponent } from '../../components/status-notice/status-notice.component';
import {
  AnimalSpecies,
  EventItem,
  getActiveEvents,
  getAvailableAnimals,
  INSTITUTION_CONFIG_TOKEN,
  isSafePublicUrl,
} from '../../data/institution.config';
import { ADOPTION_DEMO_ANIMALS } from '../../data/adoption-demo.data';

type SpeciesFilter = 'Todos' | AnimalSpecies;

interface ChecklistItem {
  id: string;
  label: string;
  detail: string;
}

@Component({
  selector: 'app-adoption',
  imports: [RouterLink, PageHeaderComponent, StatusNoticeComponent],
  template: `
    <app-page-header
      eyebrow="Adoção responsável"
      title="Orientações gerais para adotar com consciência"
      subtitle="Referências práticas de guarda responsável e situação atual do catálogo neste site."
    />

    <section class="section" aria-labelledby="steps-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Guia geral</span>
          <h2 id="steps-title">O que considerar antes de adotar</h2>
          <p>
            Os pontos abaixo são orientações gerais de guarda responsável — não representam etapas,
            critérios ou documentos oficiais da ABPA Bahia, que dependem de confirmação
            institucional.
          </p>
        </div>

        <ol class="steps-grid">
          <li class="card step-card">
            <span class="step-index" aria-hidden="true">1</span>
            <h3>Segurança do ambiente</h3>
            <p>
              Avalie proteções como telas em janelas para gatos, portões fechados para cães e espaço
              adequado com abrigo de sol e chuva.
            </p>
          </li>
          <li class="card step-card">
            <span class="step-index" aria-hidden="true">2</span>
            <h3>Rotina e convivência</h3>
            <p>
              Considere o tempo diário disponível, a concordância de todos os moradores e a
              convivência com crianças ou outros animais.
            </p>
          </li>
          <li class="card step-card">
            <span class="step-index" aria-hidden="true">3</span>
            <h3>Cuidados contínuos</h3>
            <p>
              Planeje alimentação adequada, prevenção de doenças e acompanhamento veterinário ao
              longo de toda a vida do animal.
            </p>
          </li>
          <li class="card step-card">
            <span class="step-index" aria-hidden="true">4</span>
            <h3>Tempo de adaptação</h3>
            <p>
              A chegada a um novo lar costuma exigir paciência, rotina previsível e atenção ao ritmo
              de cada animal.
            </p>
          </li>
        </ol>
      </div>
    </section>

    <section class="section section-muted" aria-labelledby="catalog-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Disponibilidade</span>
          <h2 id="catalog-title">Animais para adoção</h2>
        </div>

        @if (demoMode()) {
          <div class="demo-banner" role="status">
            <strong>Demonstração — dados fictícios.</strong> Bento e Nina são exemplos de interface;
            não representam animais disponíveis na ABPA. Acesse esta prévia com
            <code>?demo=animais</code> para testar os filtros e perfis.
          </div>
        }

        @if (animals().length > 0) {
          @if (!demoMode()) {
            <div class="verified-banner" role="status">
              <strong>Seleção parcial e datada para a feira de 12/12/2026 (até 13h):</strong> os
              perfis exibidos representam parte dos animais acompanhados pela ABPA Bahia. Como a
              disponibilidade pode mudar, confirme pelos canais oficiais antes de seguir.
            </div>
          }

          <div class="filters" role="group" aria-label="Filtrar animais por espécie">
            @for (option of filterOptions(); track option.id) {
              <button
                type="button"
                class="filter-btn"
                [class.active]="selectedFilter() === option.id"
                [attr.aria-pressed]="selectedFilter() === option.id"
                (click)="setFilter(option.id)"
              >
                {{ option.label }} ({{ option.count }})
              </button>
            }
          </div>

          <p class="catalog-status" aria-live="polite">
            Exibição filtrada por: <strong>{{ selectedFilterLabel() }}</strong>.
          </p>

          @if (filteredAnimals().length > 0) {
            <div class="grid-3">
              @for (animal of filteredAnimals(); track animal.id) {
                <article class="card animal-card">
                  <div class="animal-media" [class.no-photo]="!animal.imageUrl">
                    @if (animal.imageUrl) {
                      <img [src]="animal.imageUrl" [alt]="animal.imageAlt" loading="lazy" />
                    } @else {
                      <img
                        class="animal-placeholder"
                        [src]="placeholderUrl(animal.species)"
                        [alt]="placeholderAlt(animal.species)"
                        loading="lazy"
                      />
                    }
                    <span class="species-badge" [class.cat]="animal.species === 'Gato'">
                      {{ animal.species }}
                    </span>
                  </div>
                  <div class="animal-body">
                    <span class="status-pill" [class.status-pill-ok]="!demoMode()">
                      @if (demoMode()) { Exemplo fictício } @else { Disponível · {{ animal.verification.checkedAt }} }
                    </span>
                    <h3>{{ animal.name }}</h3>
                    <p class="animal-meta">
                      {{ animal.sex }} • {{ animal.ageStage }}
                      @if (animal.size) {
                        • Porte {{ animal.size }}
                      }
                    </p>
                    @if (animal.summary) {
                      <p class="animal-summary">{{ animal.summary }}</p>
                    }
                    <div class="animal-actions">
                      <a [routerLink]="['/adocao', animal.id]" [queryParams]="demoMode() ? { demo: 'animais' } : null" class="btn btn-primary animal-action">
                        Conhecer {{ animal.name }}
                      </a>
                      @if (!demoMode() && isSafeUrl(animal.verification.sourceUrl)) {
                        <a
                          [href]="animal.verification.sourceUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="text-link"
                        >
                          {{ animal.sourceLabel ?? ('Ver publicação oficial de ' + animal.name) }}
                        </a>
                      }
                    </div>
                  </div>
                </article>
              }
            </div>
          } @else {
            <p class="empty-filter">
              Nenhum animal desta categoria está publicado no momento.
            </p>
          }
        } @else {
          <app-status-notice
            title="Nenhum perfil individual publicado neste site"
            message="As fichas individuais seguem em curadoria institucional. Acompanhe as feiras presenciais confirmadas abaixo e as publicações do Instagram oficial @abpabahia para conhecer os animais disponíveis."
          >
            <div class="empty-actions">
              <a routerLink="/adocao" fragment="feiras" class="btn btn-primary">
                Ver feiras confirmadas
              </a>
              <a routerLink="/contato" class="btn btn-outline">Ver canais oficiais</a>
            </div>
          </app-status-notice>
        }
      </div>
    </section>

    <section id="feiras" class="section" aria-labelledby="fairs-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Agenda pública</span>
          <h2 id="fairs-title">Feiras de adoção confirmadas</h2>
          <p>
            Encontros presenciais em locais públicos distintos do abrigo e oficialmente divulgados.
          </p>
        </div>

        @if (activeEvents().length > 0) {
          <div class="grid-2">
            @for (event of activeEvents(); track event.id) {
              <article class="card fair-card">
                <span class="fair-date">{{ event.dateLabel }}</span>
                <h3>{{ event.title }}</h3>
                <p>{{ event.summary }}</p>
                @if (event.publicLocation) {
                  <p class="fair-location">
                    <strong>Local público:</strong> {{ event.publicLocation }}
                  </p>
                }
                <p class="fair-meta">
                  Validado por {{ event.verification.validatedBy }} em
                  {{ event.verification.checkedAt }}
                  @if (isSafeUrl(event.verification.sourceUrl)) {
                    —
                    <a
                      [href]="event.verification.sourceUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-link"
                    >
                      Publicação de origem
                    </a>
                  }
                </p>
              </article>
            }
          </div>
        } @else {
          <app-status-notice
            title="Nenhuma feira confirmada no momento"
            message="Novas datas serão publicadas aqui somente após confirmação institucional com local público distinto do abrigo. Acompanhe também o Instagram oficial @abpabahia."
          >
            @if (primarySocial) {
              <div class="empty-actions">
                <a
                  [href]="primarySocial.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-outline"
                >
                  Acompanhar {{ primarySocial.label }}{{ primarySocial.handle ? ' (' + primarySocial.handle + ')' : '' }}
                </a>
              </div>
            }
          </app-status-notice>
        }
      </div>
    </section>

    <section class="section" aria-labelledby="checklist-title">
      <div class="container">
        <div class="checklist-layout">
          <div class="section-heading">
            <span class="eyebrow">Autoavaliação local</span>
            <h2 id="checklist-title">Checklist geral de preparo para adoção</h2>
            <p>
              Use este guia prático para refletir antes de adotar. Trata-se de uma ferramenta geral
              de apoio: as marcações ficam apenas no seu navegador e não são enviadas para nenhum
              servidor.
            </p>
            <div class="checklist-progress card" aria-live="polite">
              <p class="progress-count">
                {{ checkedCount() }} de {{ checklistItems.length }} itens marcados
              </p>
              <p class="progress-message">{{ readinessFeedback() }}</p>
              @if (checkedCount() > 0) {
                <button type="button" class="btn-reset" (click)="resetChecklist()">
                  Limpar marcações
                </button>
              }
            </div>
          </div>

          <ul class="checklist">
            @for (item of checklistItems; track item.id) {
              <li class="card checklist-item">
                <label class="checklist-label">
                  <input
                    type="checkbox"
                    [checked]="isChecked(item.id)"
                    (change)="toggleChecklistItem(item.id)"
                  />
                  <span>
                    <strong>{{ item.label }}</strong>
                    <small>{{ item.detail }}</small>
                  </span>
                </label>
              </li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .steps-grid {
        list-style: none;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 1.25rem;
      }

      .step-card {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
      }

      .step-index {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: var(--brand-primary);
        color: var(--text-on-dark);
        font-family: var(--font-heading);
        font-weight: 800;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .verified-banner {
        background: var(--surface-card);
        border: 1px solid var(--border-subtle);
        border-left: 4px solid var(--brand-yellow);
        border-radius: var(--radius-sm);
        padding: 0.9rem 1.1rem;
        margin-bottom: 1.25rem;
        font-size: 0.95rem;
        color: var(--text-secondary);
      }

      .demo-banner {
        background: #fff4cc;
        border: 2px solid #8a5a00;
        border-radius: var(--radius-sm);
        color: #402800;
        padding: 1rem 1.1rem;
        margin-bottom: 1.25rem;
      }

      .verified-banner strong {
        color: var(--text-primary);
      }

      .filters {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .filter-btn {
        min-height: 44px;
        min-width: 44px;
        padding: 0.55rem 1.25rem;
        border-radius: var(--radius-full);
        border: 2px solid var(--brand-primary);
        background: var(--surface-card);
        color: var(--brand-primary);
        font-weight: 600;
      }

      .filter-btn.active,
      .filter-btn:hover {
        background: var(--brand-primary);
        color: var(--text-on-dark);
      }

      .catalog-status {
        margin-bottom: 1.5rem;
        font-size: 0.94rem;
        color: var(--text-secondary);
      }

      .animal-card {
        padding: 0;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }

      .animal-media {
        position: relative;
        height: 220px;
        background: var(--surface-warm);
      }

      .animal-media.no-photo {
        height: 150px;
        border-bottom: 1px solid var(--border-subtle);
      }

      .animal-media-fallback {
        width: 100%;
        height: 100%;
        display: grid;
        place-items: center;
        padding: 1rem;
        text-align: center;
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--text-secondary);
      }

      .animal-actions {
        margin-top: auto;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.4rem;
      }

      .animal-media img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .animal-media img.animal-placeholder {
        object-fit: contain;
        padding: 0.35rem;
      }

      .species-badge {
        position: absolute;
        top: 0.85rem;
        right: 0.85rem;
        padding: 0.25rem 0.75rem;
        border-radius: var(--radius-full);
        background: var(--brand-primary);
        color: var(--text-on-dark);
        font-family: var(--font-heading);
        font-size: 0.8rem;
        font-weight: 700;
      }

      .species-badge.cat {
        background: var(--brand-accent);
        color: var(--brand-primary);
      }

      .animal-body {
        padding: 1.4rem;
        display: flex;
        flex-direction: column;
        gap: 0.55rem;
        flex: 1;
      }

      .animal-meta {
        font-family: var(--font-heading);
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text-secondary);
      }

      .animal-summary {
        flex: 1;
      }

      .animal-action {
        margin-top: 0.75rem;
        width: 100%;
      }

      .empty-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
        margin-top: 1.1rem;
      }

      .empty-filter {
        padding: 1.5rem;
        background: var(--surface-card);
        border-radius: var(--radius-md);
        border: 1px solid var(--border-subtle);
      }

      .checklist-layout {
        display: grid;
        grid-template-columns: 0.9fr 1.1fr;
        gap: 2.25rem;
        align-items: start;
      }

      .checklist-progress {
        margin-top: 1.5rem;
        background: var(--surface-tint);
        border-color: var(--border-strong);
      }

      .progress-count {
        font-family: var(--font-heading);
        font-weight: 700;
        color: var(--brand-primary);
        margin-bottom: 0.35rem;
      }

      .progress-message {
        color: var(--text-primary);
        font-size: 0.95rem;
      }

      .btn-reset {
        margin-top: 0.85rem;
        background: transparent;
        border: none;
        color: var(--brand-primary);
        font-weight: 700;
        text-decoration: underline;
        text-underline-offset: 4px;
        padding: 0.25rem 0;
      }

      .checklist {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
      }

      .checklist-item {
        padding: 1.15rem 1.25rem;
      }

      .checklist-label {
        display: flex;
        align-items: flex-start;
        gap: 0.9rem;
        cursor: pointer;
      }

      .checklist-label input {
        width: 20px;
        height: 20px;
        margin-top: 3px;
        accent-color: var(--brand-primary);
        flex-shrink: 0;
      }

      .checklist-label strong {
        display: block;
        color: var(--text-primary);
        font-family: var(--font-heading);
        font-size: 0.98rem;
        margin-bottom: 0.2rem;
      }

      .checklist-label small {
        display: block;
        color: var(--text-secondary);
        font-size: 0.9rem;
      }

      @media (max-width: 960px) {
        .steps-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .checklist-layout {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 600px) {
        .steps-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class AdoptionComponent {
  private readonly config = inject(INSTITUTION_CONFIG_TOKEN);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly now = signal(new Date());
  readonly primarySocial = this.config.channels.socialLinks[0] ?? null;
  readonly demoMode = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('demo') === 'animais')),
    { initialValue: this.route.snapshot.queryParamMap.get('demo') === 'animais' }
  );

  readonly animals = computed(() =>
    this.demoMode() ? ADOPTION_DEMO_ANIMALS : getAvailableAnimals(this.config, this.now())
  );
  readonly activeEvents = computed<readonly EventItem[]>(() =>
    getActiveEvents(this.config, this.now())
  );

  constructor() {
    const timerId = setInterval(() => this.now.set(new Date()), 30_000);
    this.destroyRef.onDestroy(() => clearInterval(timerId));
  }
  readonly filterOptions = computed<
    ReadonlyArray<{ id: SpeciesFilter; label: string; count: number }>
  >(() => {
    const current = this.animals();
    return [
      { id: 'Todos', label: 'Todos', count: current.length },
      {
        id: 'Cão',
        label: 'Cães',
        count: current.filter((animal) => animal.species === 'Cão').length,
      },
      {
        id: 'Gato',
        label: 'Gatos',
        count: current.filter((animal) => animal.species === 'Gato').length,
      },
    ];
  });
  readonly selectedFilter = signal<SpeciesFilter>('Todos');

  readonly selectedFilterLabel = computed(() => {
    const active = this.selectedFilter();
    if (active === 'Cão') {
      return 'Cães';
    }
    if (active === 'Gato') {
      return 'Gatos';
    }
    return 'Todos';
  });

  readonly filteredAnimals = computed(() => {
    const active = this.selectedFilter();
    const current = this.animals();
    if (active === 'Todos') {
      return current;
    }
    return current.filter((animal) => animal.species === active);
  });

  readonly checklistItems: readonly ChecklistItem[] = [
    {
      id: 'ambiente',
      label: 'Ambiente seguro para o animal',
      detail: 'Janelas teladas para gatos, portões fechados para cães e espaço protegido de sol e chuva.',
    },
    {
      id: 'familia',
      label: 'Todos na residência estão de acordo',
      detail: 'A convivência saudável depende do consentimento e da participação de quem mora na casa.',
    },
    {
      id: 'tempo',
      label: 'Tempo disponível na rotina',
      detail: 'Espaço diário para alimentação, passeios, higiene, brincadeiras e atenção afetiva.',
    },
    {
      id: 'custos',
      label: 'Planejamento para alimentação e saúde',
      detail: 'Previsão de gastos com ração de qualidade, vacinas, vermífugos e consultas veterinárias.',
    },
    {
      id: 'compromisso',
      label: 'Compromisso de longo prazo',
      detail: 'Cães e gatos podem viver mais de 15 anos e precisam de cuidados em todas as fases da vida.',
    },
  ];

  private readonly checkedIds = signal<ReadonlySet<string>>(new Set());

  readonly checkedCount = computed(() => this.checkedIds().size);

  readonly readinessFeedback = computed(() => {
    const count = this.checkedCount();
    if (count === 0) {
      return 'Marque os pontos que já fazem parte da sua realidade para avaliar o preparo.';
    }
    if (count < this.checklistItems.length) {
      return 'Bom avanço. Vale revisar os itens ainda desmarcados antes de decidir pela adoção.';
    }
    return 'Todos os pontos deste guia geral foram marcados — uma boa base de reflexão antes de adotar.';
  });

  setFilter(option: SpeciesFilter): void {
    this.selectedFilter.set(option);
  }

  isChecked(id: string): boolean {
    return this.checkedIds().has(id);
  }

  toggleChecklistItem(id: string): void {
    const next = new Set(this.checkedIds());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.checkedIds.set(next);
  }

  resetChecklist(): void {
    this.checkedIds.set(new Set());
  }

  isSafeUrl(url: string): boolean {
    return isSafePublicUrl(url);
  }

  placeholderUrl(species: AnimalSpecies): string {
    return species === 'Gato'
      ? '/assets/adoption/cat-placeholder.png'
      : '/assets/adoption/dog-placeholder.png';
  }

  placeholderAlt(species: AnimalSpecies): string {
    return species === 'Gato'
      ? 'Ilustração acolhedora de gato usada como imagem provisória'
      : 'Ilustração acolhedora de cão usada como imagem provisória';
  }
}
