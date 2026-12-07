import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { StatusNoticeComponent } from '../../components/status-notice/status-notice.component';
import {
  ActionItem,
  AdoptionAnimal,
  EventItem,
  GalleryMediaItem,
  getActiveEvents,
  getAuthorizedGalleryMedia,
  getAvailableAnimals,
  getConfirmedActions,
  INSTITUTION_CONFIG_TOKEN,
  isSafePublicUrl,
} from '../../data/institution.config';

@Component({
  selector: 'app-gallery',
  imports: [RouterLink, PageHeaderComponent, StatusNoticeComponent],
  template: `
    <app-page-header
      eyebrow="Transparência e registros"
      title="Galeria e Ações"
      subtitle="Espaço reservado para registros visuais autorizados, agenda em locais públicos confirmados e ações da ABPA Bahia, preservando a segurança do abrigo."
    />

    <section class="section section-muted" aria-label="Navegação por categorias da galeria">
      <div class="container">
        <nav class="gallery-anchors" aria-label="Categorias da galeria">
          <a routerLink="/galeria" fragment="cotidiano" class="btn btn-outline">
            Cotidiano do abrigo
          </a>
          <a routerLink="/galeria" fragment="feiras-eventos" class="btn btn-outline">
            Feiras e eventos
          </a>
          <a routerLink="/galeria" fragment="animais-disponiveis" class="btn btn-outline">
            Animais disponíveis
          </a>
          <a routerLink="/galeria" fragment="acoes" class="btn btn-outline">Ações</a>
        </nav>
      </div>
    </section>

    <section id="cotidiano" class="section" aria-labelledby="cotidiano-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Rotina e cuidados</span>
          <h2 id="cotidiano-title">Cotidiano do abrigo</h2>
          <p>
            Registros autorizados da rotina de cuidados, sem divulgação de endereço, coordenadas ou
            pistas de localização do abrigo.
          </p>
        </div>

        @if (routineMedia.length > 0) {
          <div class="grid-3 gallery-grid">
            @for (item of routineMedia; track item.id) {
              <article class="card gallery-card">
                <img
                  [src]="item.imageUrl"
                  [alt]="item.imageAlt"
                  [attr.width]="item.width"
                  [attr.height]="item.height"
                  loading="eager"
                  decoding="async"
                />
                <div class="gallery-card-body">
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.caption }}</p>
                  <p class="meta-line">
                    Validado por {{ item.verification.validatedBy }} em
                    {{ item.verification.checkedAt }}
                    @if (isSafeUrl(item.verification.sourceUrl)) {
                      —
                      <a
                        [href]="item.verification.sourceUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-link"
                      >
                        Fonte oficial
                      </a>
                    }
                  </p>
                </div>
              </article>
            }
          </div>
        } @else {
          <app-status-notice
            title="Nenhuma imagem autorizada de cotidiano publicada"
            message="Publicações em redes sociais não autorizam reutilização automática. As fotografias desta categoria serão exibidas apenas após consentimento institucional explícito e remoção de metadados de localização."
          />
        }
      </div>
    </section>

    <section id="feiras-eventos" class="section section-muted" aria-labelledby="feiras-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Agenda pública</span>
          <h2 id="feiras-title">Feiras e eventos</h2>
          <p>
            Encontros e feirinhas com data, horário e local público oficialmente confirmados e
            distintos do abrigo. Eventos expirados são ocultados automaticamente.
          </p>
        </div>

        @if (activeEvents().length > 0) {
          <div class="grid-2 event-grid">
            @for (event of activeEvents(); track event.id) {
              <article class="card event-card">
                <span class="pill">{{ event.dateLabel }}</span>
                <h3>{{ event.title }}</h3>
                <p>{{ event.summary }}</p>
                @if (event.publicLocation) {
                  <p class="location-line">
                    <strong>Local público confirmado:</strong> {{ event.publicLocation }}
                  </p>
                }
                <p class="meta-line">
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
        }

        @if (fairsMedia.length > 0) {
          <div class="grid-3 gallery-grid">
            @for (item of fairsMedia; track item.id) {
              <article class="card gallery-card">
                <img
                  [src]="item.imageUrl"
                  [alt]="item.imageAlt"
                  [attr.width]="item.width"
                  [attr.height]="item.height"
                  loading="lazy"
                  decoding="async"
                />
                <div class="gallery-card-body">
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.caption }}</p>
                  <p class="meta-line">
                    Validado por {{ item.verification.validatedBy }} em
                    {{ item.verification.checkedAt }}
                  </p>
                </div>
              </article>
            }
          </div>
        } @else if (activeEvents().length === 0) {
          <app-status-notice
            title="Nenhum evento ou registro de feira confirmado no momento"
            message="A agenda exibe apenas eventos atuais com data, horário e local público confirmado para divulgação."
          />
        }
      </div>
    </section>

    <section id="animais-disponiveis" class="section" aria-labelledby="animais-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Adoção responsável</span>
          <h2 id="animais-title">Animais disponíveis</h2>
          <p>
            Esta seção reutiliza exclusivamente o catálogo verificado de adoção, evitando
            duplicidade de fichas ou estados desatualizados.
          </p>
        </div>

        @if (availableAnimals().length > 0 || animalsMedia().length > 0) {
          <div class="grid-3 gallery-grid">
            @for (animal of availableAnimals(); track animal.id) {
              <article class="card gallery-card">
                @if (animal.imageUrl) {
                  <img
                    [src]="animal.imageUrl"
                    [alt]="animal.imageAlt"
                    width="640"
                    height="480"
                    loading="lazy"
                    decoding="async"
                  />
                } @else {
                  <div class="gallery-media-fallback">
                    <span>Foto aguardando autorização</span>
                  </div>
                }
                <div class="gallery-card-body">
                  <h3>{{ animal.name }}</h3>
                  <p>{{ animal.species }} • {{ animal.sex }} • {{ animal.ageStage }}</p>
                  @if (animal.summary) {
                    <p>{{ animal.summary }}</p>
                  }
                  <a routerLink="/adocao" class="text-link">Ver detalhes em Adoção &rarr;</a>
                </div>
              </article>
            }
            @for (item of animalsMedia(); track item.id) {
              <article class="card gallery-card">
                <img
                  [src]="item.imageUrl"
                  [alt]="item.imageAlt"
                  [attr.width]="item.width"
                  [attr.height]="item.height"
                  loading="lazy"
                  decoding="async"
                />
                <div class="gallery-card-body">
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.caption }}</p>
                  <a routerLink="/adocao" class="text-link">Consultar catálogo de Adoção &rarr;</a>
                </div>
              </article>
            }
          </div>
        } @else {
          <app-status-notice
            title="Nenhum animal disponível confirmado nesta galeria"
            message="Os animais disponíveis são exibidos somente após confirmação atual de disponibilidade e autorização de imagem pela equipe responsável."
          >
            <p class="notice-action">
              <a routerLink="/adocao" class="btn btn-outline">Ir para Adoção Responsável</a>
            </p>
          </app-status-notice>
        }
      </div>
    </section>

    <section id="acoes" class="section section-muted" aria-labelledby="acoes-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Atuação institucional</span>
          <h2 id="acoes-title">Ações</h2>
          <p>
            Campanhas, mutirões e iniciativas confirmadas pela instituição, com fontes rastreáveis e
            imagens devidamente autorizadas.
          </p>
        </div>

        @if (confirmedActions.length > 0) {
          <div class="grid-2 event-grid">
            @for (action of confirmedActions; track action.id) {
              <article class="card event-card">
                <h3>{{ action.title }}</h3>
                <p>{{ action.summary }}</p>
                @if (action.publicLocation) {
                  <p class="location-line">
                    <strong>Local público:</strong> {{ action.publicLocation }}
                  </p>
                }
                <p class="meta-line">
                  Validado por {{ action.verification.validatedBy }} em
                  {{ action.verification.checkedAt }}
                  @if (isSafeUrl(action.verification.sourceUrl)) {
                    —
                    <a
                      [href]="action.verification.sourceUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-link"
                    >
                      Fonte oficial
                    </a>
                  }
                </p>
              </article>
            }
          </div>
        }

        @if (actionsMedia.length > 0) {
          <div class="grid-3 gallery-grid">
            @for (item of actionsMedia; track item.id) {
              <article class="card gallery-card">
                <img
                  [src]="item.imageUrl"
                  [alt]="item.imageAlt"
                  [attr.width]="item.width"
                  [attr.height]="item.height"
                  loading="lazy"
                  decoding="async"
                />
                <div class="gallery-card-body">
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.caption }}</p>
                  <p class="meta-line">
                    Validado por {{ item.verification.validatedBy }} em
                    {{ item.verification.checkedAt }}
                  </p>
                </div>
              </article>
            }
          </div>
        } @else if (confirmedActions.length === 0) {
          <app-status-notice
            title="Nenhuma ação institucional publicada no momento"
            message="As ações e seus registros fotográficos serão publicados após validação documental e autorização de uso de imagem."
          />
        }
      </div>
    </section>
  `,
  styles: [
    `
      .gallery-anchors {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
      }

      .gallery-grid,
      .event-grid {
        margin-top: 1.5rem;
      }

      .gallery-card {
        padding: 0;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }

      .gallery-card img {
        width: 100%;
        height: 220px;
        object-fit: cover;
        display: block;
      }

      .gallery-card-body {
        padding: 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
      }

      .gallery-card-body h3,
      .event-card h3 {
        font-size: 1.15rem;
      }

      .event-card {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .location-line {
        font-size: 0.94rem;
        color: var(--text-primary);
      }

      .meta-line {
        font-size: 0.85rem;
        color: var(--text-secondary);
      }

      .pill {
        display: inline-block;
        align-self: flex-start;
        padding: 0.25rem 0.7rem;
        border-radius: 999px;
        background: var(--surface-tint);
        border: 1px solid var(--border-subtle);
        color: var(--brand-primary);
        font-size: 0.84rem;
        font-weight: 700;
      }

      .notice-action {
        margin-top: 0.9rem;
      }
    `,
  ],
})
export class GalleryComponent {
  readonly config = inject(INSTITUTION_CONFIG_TOKEN);
  private readonly destroyRef = inject(DestroyRef);
  private readonly now = signal(new Date());

  readonly activeEvents = computed<readonly EventItem[]>(() =>
    getActiveEvents(this.config, this.now())
  );

  constructor() {
    const timerId = setInterval(() => this.now.set(new Date()), 30_000);
    this.destroyRef.onDestroy(() => clearInterval(timerId));
  }

  get routineMedia(): readonly GalleryMediaItem[] {
    return getAuthorizedGalleryMedia(this.config, 'shelter-routine');
  }

  get fairsMedia(): readonly GalleryMediaItem[] {
    return getAuthorizedGalleryMedia(this.config, 'fairs-events');
  }

  readonly animalsMedia = computed<readonly GalleryMediaItem[]>(() =>
    getAuthorizedGalleryMedia(this.config, 'available-animals', this.now())
  );

  get actionsMedia(): readonly GalleryMediaItem[] {
    return getAuthorizedGalleryMedia(this.config, 'actions', this.now());
  }

  get confirmedActions(): readonly ActionItem[] {
    return getConfirmedActions(this.config);
  }

  readonly availableAnimals = computed<readonly AdoptionAnimal[]>(() =>
    getAvailableAnimals(this.config, this.now())
  );

  isSafeUrl(url: string): boolean {
    return isSafePublicUrl(url);
  }
}
