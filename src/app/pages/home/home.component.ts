import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatusNoticeComponent } from '../../components/status-notice/status-notice.component';
import {
  AdoptionAnimal,
  EventItem,
  INSTITUTION_CONFIG_TOKEN,
  getActiveEvents,
  getAvailableAnimals,
  isSafePublicUrl,
  scheduleExpirationRefresh,
} from '../../data/institution.config';

@Component({
  selector: 'app-home',
  imports: [RouterLink, StatusNoticeComponent],
  template: `
    <section class="hero" aria-labelledby="hero-title">
      <div class="container hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">Proteção animal · {{ config.region }}</p>
          <h1 id="hero-title">Proteção animal, cuidado e adoção responsável</h1>
          <p class="hero-lead">
            {{ config.fullName }}, mantenedora do Abrigo São Francisco de Assis em Salvador. Veja
            orientações para adoção responsável, acompanhe feiras públicas e conheça as formas
            oficiais de apoio.
          </p>
          <div class="hero-actions">
            <a routerLink="/adocao" class="btn btn-accent">Quero adotar</a>
            <a routerLink="/doacoes" class="btn btn-primary">Como apoiar</a>
          </div>
          <div class="hero-guardrail">
            <strong>Para proteger os animais,</strong> o endereço do abrigo é reservado e não há
            visitas espontâneas. Para conhecê-los pessoalmente, acompanhe os encontros públicos
            divulgados pela ABPA.
          </div>
          <div class="notice-actions">
            <a routerLink="/sobre" class="text-link">Sobre a ABPA Bahia</a>
            <a routerLink="/contato" class="text-link">Canais oficiais e contato</a>
          </div>
        </div>

        @if (mosaicAnimals().length > 0) {
          <div class="hero-mosaic" aria-label="Fotos autorizadas de animais que aguardam adoção">
            @for (animal of mosaicAnimals(); track animal.id; let isFirst = $first) {
              <figure class="mosaic-card" [class.featured]="isFirst" [class.small]="!isFirst">
                <img [src]="animal.imageUrl!" [alt]="animal.imageAlt" loading="eager" />
                <figcaption class="mosaic-caption">
                  <strong>{{ animal.name }}</strong> · {{ animal.ageStage }} · {{ animal.sex }}
                  @if (isFirst) {
                    · Disponível ({{ animal.verification.checkedAt }})
                  }
                </figcaption>
              </figure>
            }
          </div>
        } @else {
          <aside class="hero-panel" aria-label="Acesso rápido às páginas do site">
            <p class="panel-eyebrow">ABPA Bahia · Acesso direto</p>
            <ul class="quick-list">
              <li>
                <a routerLink="/sobre" class="quick-link">
                  <span class="quick-num" aria-hidden="true">01</span>
                  <span>
                    <strong>Sobre a instituição</strong>
                    <small>Atuação em Salvador e transparência editorial</small>
                  </span>
                </a>
              </li>
              <li>
                <a routerLink="/adocao" class="quick-link">
                  <span class="quick-num" aria-hidden="true">02</span>
                  <span>
                    <strong>Adoção responsável</strong>
                    <small>Guia de preparo, catálogo verificado e checklist</small>
                  </span>
                </a>
              </li>
              <li>
                <a routerLink="/galeria" class="quick-link">
                  <span class="quick-num" aria-hidden="true">03</span>
                  <span>
                    <strong>Galeria e ações</strong>
                    <small>Registros autorizados e frentes de trabalho</small>
                  </span>
                </a>
              </li>
              <li>
                <a routerLink="/contato" class="quick-link">
                  <span class="quick-num" aria-hidden="true">04</span>
                  <span>
                    <strong>Canais oficiais</strong>
                    <small>Contato verificado e orientações por assunto</small>
                  </span>
                </a>
              </li>
            </ul>
          </aside>
        }
      </div>
    </section>

    <section class="section" aria-labelledby="home-fairs-title">
      <div class="container">
        <div class="section-head">
          <div class="section-heading">
            <span class="eyebrow">Agenda confirmada</span>
            <h2 id="home-fairs-title">Próximas feiras em locais públicos</h2>
            <p>
              Eventos presenciais em espaços públicos parceiros, distintos do abrigo e com
              publicação oficial verificada.
            </p>
          </div>
          <a routerLink="/adocao" fragment="feiras" class="btn btn-outline">
            Ver agenda completa
          </a>
        </div>

        @if (activeEvents().length > 0) {
          <div class="grid-2">
            @for (event of activeEvents(); track event.id) {
              <article class="card fair-card">
                <span class="status-pill status-pill-gold">{{ event.dateLabel }}</span>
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
                      Ver publicação oficial da feira
                    </a>
                  }
                </p>
              </article>
            }
          </div>
        } @else {
          <app-status-notice
            title="Nenhuma feira confirmada no momento"
            message="Ainda não há nova data confirmada em local público. Acompanhe o Instagram oficial @abpabahia para atualizações."
          >
            @if (primarySocial) {
              <div class="notice-actions">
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

    <section class="section section-muted" aria-labelledby="home-adoption-title">
      <div class="container">
        <div class="section-head">
          <div class="section-heading">
            <span class="eyebrow">Adoção</span>
            <h2 id="home-adoption-title">Animais disponíveis para adoção</h2>
            <p>
              Perfis publicados somente após confirmação editorial e autorização de uso de imagem.
            </p>
          </div>
          <a routerLink="/adocao" class="btn btn-primary">Ir para Adoção</a>
        </div>

        @if (availableAnimals().length > 0) {
          <div class="grid-3">
            @for (animal of availableAnimals().slice(0, 3); track animal.id) {
              <article class="card animal-preview-card">
                @if (animal.imageUrl) {
                  <div class="animal-preview-media">
                    <img [src]="animal.imageUrl" [alt]="animal.imageAlt" loading="lazy" />
                  </div>
                } @else {
                  <div class="animal-preview-fallback">
                    <span>Sem foto autorizada</span>
                  </div>
                }
                <div class="animal-preview-body">
                  <span class="status-pill status-pill-ok">
                    {{ animal.species }} · Verificado em {{ animal.verification.checkedAt }}
                  </span>
                  <h3>{{ animal.name }}</h3>
                  <p class="animal-preview-meta">{{ animal.ageStage }} · {{ animal.sex }}</p>
                  <a routerLink="/adocao" class="text-link">
                    Ver detalhes de {{ animal.name }} em Adoção
                  </a>
                </div>
              </article>
            }
          </div>
        } @else {
          <app-status-notice
            title="Seleção de perfis aguardando reconfirmação"
            message="Nenhum perfil individual está publicado neste momento. Consulte o guia de guarda responsável, o checklist local e a agenda de feiras na página de Adoção."
          >
            <div class="notice-actions">
              <a routerLink="/adocao" class="btn btn-primary">Ver página de Adoção</a>
              <a routerLink="/contato" class="btn btn-outline">Canais oficiais</a>
            </div>
          </app-status-notice>
        }
      </div>
    </section>

    <section class="section" aria-labelledby="home-support-title">
      <div class="container">
        <div class="section-head">
          <div class="section-heading">
            <span class="eyebrow">Apoio</span>
            <h2 id="home-support-title">Como apoiar a causa</h2>
            <p>
              Meios oficiais de contribuição financeira mantidos com verificação institucional.
            </p>
          </div>
          <a routerLink="/doacoes" class="btn btn-outline">Ver detalhes de doação</a>
        </div>

        <div class="grid-2">
          @if (hasRecurringSupport) {
            <article class="card support-card support-card-dark">
              <span class="status-pill status-pill-gold">Apoio recorrente</span>
              <h3>{{ config.donation.recurringSupportLabel ?? 'Apoia.se — ABPA Bahia' }}</h3>
              <p>
                Contribuições mensais ajudam a manter ração, atendimento veterinário e cuidados
                diários para os animais acolhidos pela ABPA Bahia.
              </p>
              <a
                [href]="config.donation.recurringSupportUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-accent"
              >
                Acessar apoia.se/abpa
              </a>
            </article>
          }

          @if (hasPixKey) {
            <article class="card support-card">
              <span class="status-pill status-pill-gold">Doação via PIX</span>
              <h3>Chave PIX oficial</h3>
              <p>Chave divulgada pela ABPA Bahia no Instagram oficial:</p>
              <div class="pix-box">
                <code class="pix-key">{{ config.donation.pixKey }}</code>
              </div>
              @if (hasPixSource) {
                <a
                  [href]="config.donation.pixSourceUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-link"
                >
                  Ver publicação oficial da chave PIX no Instagram
                </a>
              }
            </article>
          }
        </div>
      </div>
    </section>

    <section class="section section-muted" aria-labelledby="home-gallery-title">
      <div class="container">
        <div class="section-head">
          <div class="section-heading">
            <span class="eyebrow">Transparência e registros</span>
            <h2 id="home-gallery-title">Um pouco do nosso dia a dia</h2>
            <p>
              Acesse as áreas temáticas da Galeria para acompanhar registros autorizados, feiras e
              ações.
            </p>
          </div>
          <a routerLink="/galeria" class="btn btn-outline">Abrir Galeria</a>
        </div>

        <div class="grid-4">
          <a routerLink="/galeria" fragment="cotidiano" class="card slot-card">
            <h3>Rotina do abrigo</h3>
            <p>Registros do cuidado diário mediante autorização formal.</p>
          </a>
          <a routerLink="/galeria" fragment="feiras-eventos" class="card slot-card">
            <h3>Feiras e eventos</h3>
            <p>Encontros públicos confirmados fora do endereço do abrigo.</p>
          </a>
          <a routerLink="/galeria" fragment="animais-disponiveis" class="card slot-card">
            <h3>Animais disponíveis</h3>
            <p>Cães e gatos com disponibilidade e mídia verificadas.</p>
          </a>
          <a routerLink="/galeria" fragment="acoes" class="card slot-card">
            <h3>Ações e campanhas</h3>
            <p>Iniciativas e campanhas divulgadas pelos canais oficiais.</p>
          </a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .hero {
        background: var(--surface-canvas);
        border-bottom: 1px solid var(--border-subtle);
        padding: clamp(2.75rem, 5.5vw, 4.5rem) 0;
      }

      .hero-grid {
        display: grid;
        grid-template-columns: 1.08fr 0.92fr;
        align-items: center;
        gap: clamp(2rem, 4vw, 3.25rem);
      }

      .hero h1 {
        color: var(--text-primary);
        font-size: clamp(2rem, 4vw, 3rem);
        margin-bottom: 1rem;
      }

      .hero-lead {
        color: var(--text-secondary);
        font-size: clamp(1.02rem, 1.6vw, 1.12rem);
        margin-bottom: 1.5rem;
        max-width: 56ch;
      }

      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
        margin-bottom: 1.25rem;
      }

      .hero-mosaic {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.75rem;
      }

      .mosaic-card {
        position: relative;
        border-radius: var(--radius-md);
        overflow: hidden;
        border: 1px solid var(--border-subtle);
        background: var(--surface-warm);
        margin: 0;
      }

      .mosaic-card.featured {
        grid-column: 1 / -1;
        aspect-ratio: 16 / 10;
      }

      .mosaic-card.small {
        aspect-ratio: 4 / 3;
      }

      .mosaic-card img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 30%;
        display: block;
      }

      .mosaic-caption {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 0.6rem 0.75rem;
        background: linear-gradient(transparent, rgba(20, 18, 16, 0.82));
        color: var(--text-on-dark);
        font-size: 0.82rem;
      }

      .hero-panel {
        background: var(--surface-dark);
        color: var(--text-on-dark);
        border-radius: var(--radius-lg);
        border-top: 5px solid var(--brand-yellow);
        padding: 1.5rem;
        box-shadow: var(--shadow-lg);
      }

      .panel-eyebrow {
        font-family: var(--font-heading);
        font-size: 0.8rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--brand-yellow);
        margin-bottom: 1rem;
      }

      .quick-list {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
      }

      .quick-link {
        display: flex;
        align-items: center;
        gap: 0.85rem;
        min-height: 44px;
        padding: 0.65rem 0.75rem;
        border-radius: var(--radius-sm);
        background: var(--surface-dark-elevated);
        border: 1px solid var(--border-on-dark);
      }

      .quick-link:hover {
        border-color: var(--brand-yellow);
      }

      .quick-num {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 34px;
        height: 34px;
        border-radius: var(--radius-sm);
        background: var(--brand-yellow);
        color: var(--brand-primary);
        font-family: var(--font-heading);
        font-weight: 800;
        font-size: 0.85rem;
      }

      .quick-link strong {
        display: block;
        color: var(--text-on-dark);
        font-family: var(--font-heading);
        font-size: 0.98rem;
      }

      .quick-link small {
        display: block;
        color: var(--text-on-dark-muted);
        font-size: 0.82rem;
      }

      .section-head {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 2rem;
      }

      .section-head .section-heading {
        margin-bottom: 0;
      }

      .fair-card,
      .support-card,
      .animal-preview-card {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        align-items: flex-start;
      }

      .fair-location {
        font-size: 0.94rem;
        color: var(--text-primary);
      }

      .fair-meta {
        font-size: 0.85rem;
        color: var(--text-secondary);
      }

      .animal-preview-card {
        padding: 0;
        overflow: hidden;
      }

      .animal-preview-media,
      .animal-preview-fallback {
        width: 100%;
        height: 190px;
        background: var(--surface-warm);
      }

      .animal-preview-media img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 30%;
        display: block;
      }

      .animal-preview-fallback {
        display: grid;
        place-items: center;
        color: var(--text-secondary);
        font-size: 0.9rem;
        font-weight: 600;
        border-bottom: 1px solid var(--border-subtle);
      }

      .animal-preview-body {
        padding: 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        align-items: flex-start;
      }

      .animal-preview-meta {
        font-size: 0.92rem;
        color: var(--text-secondary);
      }

      .support-card-dark {
        background: var(--surface-dark);
        color: var(--text-on-dark);
        border-color: var(--surface-dark);
      }

      .support-card-dark h3 {
        color: var(--text-on-dark);
      }

      .support-card-dark p {
        color: var(--text-on-dark-muted);
      }

      .slot-card {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        border-style: dashed;
        border-color: var(--border-strong);
        min-height: 44px;
        transition: transform var(--transition-fast), border-color var(--transition-fast);
      }

      .slot-card:hover {
        transform: translateY(-2px);
        border-color: var(--brand-primary);
      }

      .slot-card h3 {
        font-size: 1.05rem;
      }

      .slot-card p {
        font-size: 0.92rem;
      }

      .notice-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
        margin-top: 1.25rem;
      }

      @media (max-width: 900px) {
        .hero-grid {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 540px) {
        .hero-actions .btn {
          width: 100%;
        }
      }
    `,
  ],
})
export class HomeComponent {
  readonly config = inject(INSTITUTION_CONFIG_TOKEN);
  private readonly destroyRef = inject(DestroyRef);
  private readonly now = signal(new Date());

  readonly availableAnimals = computed<readonly AdoptionAnimal[]>(() =>
    getAvailableAnimals(this.config, this.now())
  );

  readonly mosaicAnimals = computed<readonly AdoptionAnimal[]>(() =>
    this.availableAnimals().filter((animal) => Boolean(animal.imageUrl)).slice(0, 3)
  );

  readonly primarySocial = this.config.channels.socialLinks[0] ?? null;

  readonly activeEvents = computed<readonly EventItem[]>(() =>
    getActiveEvents(this.config, this.now())
  );

  readonly hasRecurringSupport = Boolean(
    this.config.donation.recurringSupportUrl &&
      isSafePublicUrl(this.config.donation.recurringSupportUrl)
  );

  readonly hasPixKey = Boolean(this.config.donation.pixKey?.trim());

  readonly hasPixSource = Boolean(
    this.config.donation.pixSourceUrl && isSafePublicUrl(this.config.donation.pixSourceUrl)
  );

  constructor() {
    scheduleExpirationRefresh(this.config, this.now, this.destroyRef);
  }

  isSafeUrl(url: string): boolean {
    return isSafePublicUrl(url);
  }
}
