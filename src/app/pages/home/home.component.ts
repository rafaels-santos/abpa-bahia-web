import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatusNoticeComponent } from '../../components/status-notice/status-notice.component';
import {
  EventItem,
  INSTITUTION_CONFIG_TOKEN,
  getActiveEvents,
  isSafePublicUrl,
} from '../../data/institution.config';

@Component({
  selector: 'app-home',
  imports: [RouterLink, StatusNoticeComponent],
  template: `
    <section class="hero" aria-labelledby="hero-title">
      <div class="container hero-grid">
        <div class="hero-copy">
          <p class="hero-eyebrow">{{ config.shortName }} • {{ config.region }}</p>
          <h1 id="hero-title">Proteção animal, cuidado e adoção responsável</h1>
          <p class="hero-lead">
            {{ config.fullName }}, atuante em Salvador e mantenedora do Abrigo São Francisco de
            Assis. O abrigo atua como refúgio de recuperação com endereço preservado e sem visitas
            espontâneas — acompanhe feiras públicas de adoção e formas oficiais de apoio.
          </p>
          <div class="hero-actions">
            <a routerLink="/adocao" class="btn btn-accent">Quero adotar</a>
            <a routerLink="/doacoes" class="btn btn-primary">Como apoiar</a>
          </div>
          <a routerLink="/adocao" fragment="feiras" class="hero-secondary-link">
            Ver próximas feiras públicas &rarr;
          </a>
        </div>

        <aside class="hero-panel" aria-label="Resumo das quatro jornadas">
          <p class="panel-eyebrow">ABPA Bahia em 4 jornadas</p>
          <ol class="journey-list">
            <li>
              <a routerLink="/sobre" class="journey-link">
                <span class="journey-num">01</span>
                <span>
                  <strong>Conhecer a ABPA</strong>
                  <small>Atuação em Salvador e canais oficiais confirmados</small>
                </span>
              </a>
            </li>
            <li>
              <a routerLink="/adocao" class="journey-link">
                <span class="journey-num">02</span>
                <span>
                  <strong>Adotar com preparo</strong>
                  <small>Orientações gerais, checklist local e disponibilidade</small>
                </span>
              </a>
            </li>
            <li>
              <a routerLink="/doacoes" class="journey-link">
                <span class="journey-num">03</span>
                <span>
                  <strong>Apoiar a causa</strong>
                  <small>Campanha Apoia.se e formas oficiais de apoio</small>
                </span>
              </a>
            </li>
            <li>
              <a routerLink="/adocao" fragment="feiras" class="journey-link">
                <span class="journey-num">04</span>
                <span>
                  <strong>Participar de feiras</strong>
                  <small>Agenda em locais públicos confirmados e vigentes</small>
                </span>
              </a>
            </li>
          </ol>
        </aside>
      </div>
    </section>

    <section class="section section-muted" aria-labelledby="paths-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Quatro jornadas</span>
          <h2 id="paths-title">Como participar da ABPA Bahia</h2>
          <p>
            Escolha seu caminho com acesso direto às informações confirmadas sobre a instituição,
            adoção responsável, apoio financeiro e feiras públicas.
          </p>
        </div>

        <div class="grid-2">
          <article class="card path-card">
            <span class="path-tag">Institucional</span>
            <h3>Conhecer a ABPA</h3>
            <p>
              Entenda a atuação em Salvador, a manutenção do Abrigo São Francisco de Assis e os
              canais oficiais confirmados.
            </p>
            <a routerLink="/sobre" class="text-link">Sobre a ABPA &rarr;</a>
          </article>

          <article class="card path-card">
            <span class="path-tag">Adoção</span>
            <h3>Adotar com preparo</h3>
            <p>
              Consulte orientações gerais de guarda responsável, use o checklist local e acompanhe
              os canais para adoção.
            </p>
            <a routerLink="/adocao" class="text-link">Ir para Adoção &rarr;</a>
          </article>

          <article class="card path-card">
            <span class="path-tag accent">Apoio</span>
            <h3>Apoiar e doar</h3>
            <p>
              Acesse a campanha contínua no Apoia.se e os canais oficiais de contribuição
              divulgados pela instituição.
            </p>
            <a routerLink="/doacoes" class="text-link">Ir para Doações &rarr;</a>
          </article>

          <article class="card path-card">
            <span class="path-tag">Agenda pública</span>
            <h3>Feiras e ações</h3>
            <p>
              Confira datas, horários e locais públicos confirmados das próximas feiras ou acesse as
              áreas da galeria.
            </p>
            <a routerLink="/adocao" fragment="feiras" class="text-link">Ver feiras &rarr;</a>
          </article>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="home-fairs-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Agenda confirmada</span>
          <h2 id="home-fairs-title">Próximas feiras em locais públicos</h2>
          <p>
            Eventos presenciais em espaços públicos parceiros, distintos do abrigo e com publicação
            oficial verificada.
          </p>
        </div>

        @if (activeEvents().length > 0) {
          <div class="grid-2">
            @for (event of activeEvents(); track event.id) {
              <article class="card fair-card">
                <span class="path-tag accent">{{ event.dateLabel }}</span>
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
                      Publicação oficial
                    </a>
                  }
                </p>
              </article>
            }
          </div>
        } @else {
          <app-status-notice
            title="Nenhuma feira confirmada no momento"
            message="Acompanhe o Instagram oficial @abpabahia para novas datas em locais públicos confirmados."
          />
        }

        <div class="notice-actions">
          <a routerLink="/galeria" class="btn btn-primary">Explorar Galeria e Ações</a>
          <a routerLink="/contato" class="btn btn-outline">Canais oficiais e contato</a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .hero {
        background: var(--surface-canvas);
        border-bottom: 1px solid var(--border-subtle);
        padding: clamp(3rem, 6vw, 5rem) 0;
      }

      .hero-grid {
        display: grid;
        grid-template-columns: 1.2fr 0.8fr;
        align-items: center;
        gap: clamp(2rem, 4vw, 3.25rem);
      }

      .hero-eyebrow {
        display: inline-block;
        padding: 0.3rem 0.75rem;
        border-radius: var(--radius-full);
        background: var(--surface-tint);
        border: 1px solid var(--border-subtle);
        font-family: var(--font-heading);
        font-size: 0.82rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--text-primary);
        margin-bottom: 1rem;
      }

      .hero h1 {
        color: var(--text-primary);
        font-size: clamp(2.05rem, 4.2vw, 3.15rem);
        margin-bottom: 1rem;
      }

      .hero-lead {
        color: var(--text-secondary);
        font-size: clamp(1.03rem, 1.7vw, 1.14rem);
        margin-bottom: 1.75rem;
        max-width: 580px;
      }

      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
        margin-bottom: 1rem;
      }

      .hero-secondary-link {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        font-family: var(--font-heading);
        font-weight: 700;
        color: var(--text-primary);
        text-decoration: underline;
        text-underline-offset: 4px;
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

      .journey-list {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
      }

      .journey-link {
        display: flex;
        align-items: center;
        gap: 0.85rem;
        min-height: 44px;
        padding: 0.65rem 0.75rem;
        border-radius: var(--radius-sm);
        background: var(--surface-dark-elevated);
        border: 1px solid var(--border-on-dark);
      }

      .journey-link:hover {
        border-color: var(--brand-yellow);
      }

      .journey-num {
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

      .journey-link strong {
        display: block;
        color: var(--text-on-dark);
        font-family: var(--font-heading);
        font-size: 0.98rem;
      }

      .journey-link small {
        display: block;
        color: var(--text-on-dark-muted);
        font-size: 0.82rem;
      }

      .path-card,
      .fair-card {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        transition: transform var(--transition-fast), box-shadow var(--transition-fast);
      }

      .path-card:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }

      .path-card p {
        flex: 1;
      }

      .path-tag {
        align-self: flex-start;
        padding: 0.25rem 0.75rem;
        border-radius: var(--radius-full);
        background: var(--surface-tint);
        color: var(--text-primary);
        border: 1px solid var(--border-subtle);
        font-family: var(--font-heading);
        font-size: 0.8rem;
        font-weight: 700;
      }

      .path-tag.accent {
        background: var(--surface-dark);
        color: var(--brand-yellow);
        border-color: var(--surface-dark);
      }

      .fair-location {
        font-size: 0.94rem;
        color: var(--text-primary);
      }

      .fair-meta {
        font-size: 0.85rem;
        color: var(--text-secondary);
      }

      .notice-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        margin-top: 1.5rem;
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

  readonly activeEvents = computed<readonly EventItem[]>(() =>
    getActiveEvents(this.config, this.now())
  );

  constructor() {
    const timerId = setInterval(() => this.now.set(new Date()), 30_000);
    this.destroyRef.onDestroy(() => clearInterval(timerId));
  }

  isSafeUrl(url: string): boolean {
    return isSafePublicUrl(url);
  }
}
