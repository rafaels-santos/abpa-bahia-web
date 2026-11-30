import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { StatusNoticeComponent } from '../../components/status-notice/status-notice.component';
import { AnimalSpecies, INSTITUTION_CONFIG_TOKEN } from '../../data/institution.config';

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
      title="Adote com consciência e carinho"
      subtitle="Entenda as etapas da adoção, prepare sua casa e acompanhe a publicação de perfis reais verificados pela equipe."
    />

    <section class="section" aria-labelledby="steps-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Como funciona</span>
          <h2 id="steps-title">Etapas da adoção responsável</h2>
          <p>
            A adoção é um encontro planejado para garantir o bem-estar do animal e a tranquilidade
            da família adotante.
          </p>
        </div>

        <ol class="steps-grid">
          <li class="card step-card">
            <span class="step-index" aria-hidden="true">1</span>
            <h3>Preparação da casa</h3>
            <p>
              Avalie rotina, segurança de janelas/portões, orçamento para cuidados veterinários e o
              acordo de todos os moradores.
            </p>
          </li>
          <li class="card step-card">
            <span class="step-index" aria-hidden="true">2</span>
            <h3>Escolha orientada</h3>
            <p>
              Conheça o perfil real do animal nos canais oficiais, levando em conta porte, nível de
              energia e necessidades específicas.
            </p>
          </li>
          <li class="card step-card">
            <span class="step-index" aria-hidden="true">3</span>
            <h3>Conversa com a equipe</h3>
            <p>
              A equipe de proteção tira dúvidas, confirma a compatibilidade com o ambiente e agenda
              o encontro quando aplicável.
            </p>
          </li>
          <li class="card step-card">
            <span class="step-index" aria-hidden="true">4</span>
            <h3>Compromisso e adaptação</h3>
            <p>
              Com o termo de guarda responsável assinado, inicia-se o período de adaptação com
              paciência e acolhimento.
            </p>
          </li>
        </ol>
      </div>
    </section>

    <section class="section section-muted" aria-labelledby="catalog-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Catálogo oficial</span>
          <h2 id="catalog-title">Animais disponíveis para adoção</h2>
        </div>

        @if (animals.length > 0) {
          <div class="filters" role="group" aria-label="Filtrar animais por espécie">
            @for (option of filterOptions; track option) {
              <button
                type="button"
                class="filter-btn"
                [class.active]="selectedFilter() === option"
                [attr.aria-pressed]="selectedFilter() === option"
                (click)="setFilter(option)"
              >
                {{ option }}
              </button>
            }
          </div>

          <p class="catalog-count" aria-live="polite">
            Exibindo {{ filteredAnimals().length }}
            {{ filteredAnimals().length === 1 ? 'animal verificado' : 'animais verificados' }}.
          </p>

          @if (filteredAnimals().length > 0) {
            <div class="grid-3">
              @for (animal of filteredAnimals(); track animal.id) {
                <article class="card animal-card">
                  <div class="animal-media">
                    <img [src]="animal.imageUrl" [alt]="animal.imageAlt" loading="lazy" />
                    <span class="species-badge" [class.cat]="animal.species === 'Gato'">
                      {{ animal.species }}
                    </span>
                  </div>
                  <div class="animal-body">
                    <h3>{{ animal.name }}</h3>
                    <p class="animal-meta">
                      {{ animal.sex }} • {{ animal.ageStage }} • Porte {{ animal.size }}
                    </p>
                    <p class="animal-summary">{{ animal.summary }}</p>
                    <a routerLink="/contato" class="btn btn-primary animal-action">
                      Saber como adotar {{ animal.name }}
                    </a>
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
            title="Perfis reais em preparação"
            message="No momento, não há animais publicados neste site. Removemos os perfis ilustrativos anteriores para evitar informações fictícias — cada cão ou gato só aparecerá aqui após cadastro com foto autorizada e dados verificados pela equipe da ABPA Bahia."
          >
            <div class="empty-actions">
              <a routerLink="/contato" class="btn btn-primary">Ver status dos canais de contato</a>
              <a routerLink="/doacoes" class="btn btn-outline">Apoiar enquanto isso</a>
            </div>
          </app-status-notice>
        }
      </div>
    </section>

    <section class="section" aria-labelledby="checklist-title">
      <div class="container">
        <div class="checklist-layout">
          <div class="section-heading">
            <span class="eyebrow">Autoavaliação local</span>
            <h2 id="checklist-title">Você está pronto para adotar?</h2>
            <p>
              Use este guia prático para refletir antes da adoção. As marcações ficam apenas no seu
              navegador e não são enviadas para nenhum servidor.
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

      .filters {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .filter-btn {
        min-height: 44px;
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

      .catalog-count {
        margin-bottom: 1.5rem;
        font-weight: 600;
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
        background: var(--surface-muted);
      }

      .animal-media img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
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
        color: var(--brand-accent);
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

  readonly animals = this.config.adoptionAnimals;
  readonly filterOptions: readonly SpeciesFilter[] = ['Todos', 'Cão', 'Gato'];
  readonly selectedFilter = signal<SpeciesFilter>('Todos');

  readonly filteredAnimals = computed(() => {
    const active = this.selectedFilter();
    if (active === 'Todos') {
      return this.animals;
    }
    return this.animals.filter((animal) => animal.species === active);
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
      detail: 'Cães e gatos podem viver mais de 15 anos e contam com você em todas as fases da vida.',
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
      return 'Bom avanço. Vale revisar os itens ainda desmarcados antes de concluir uma adoção.';
    }
    return 'Todos os pontos essenciais foram considerados — ótima base para uma adoção responsável.';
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
}
