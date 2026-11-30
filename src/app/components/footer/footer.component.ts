import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { INSTITUTION_CONFIG_TOKEN } from '../../data/institution.config';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <div class="brand-heading">
              <span class="brand-seal" aria-hidden="true">
                <span class="brand-seal-main">ABPA</span>
                <span class="brand-seal-sub">BAHIA</span>
              </span>
              <div>
                <p class="brand-title">{{ config.shortName }}</p>
                <p class="brand-region">{{ config.region }}</p>
              </div>
            </div>
            <p class="brand-desc">
              {{ config.fullName }}. Espaço informativo com orientações gerais sobre adoção
              responsável e transparência sobre dados institucionais pendentes.
            </p>
          </div>

          <div class="footer-col">
            <h2>Navegação</h2>
            <ul class="footer-list">
              <li><a routerLink="/">Início</a></li>
              <li><a routerLink="/sobre">Sobre a ABPA Bahia</a></li>
              <li><a routerLink="/adocao">Adoção Responsável</a></li>
              <li><a routerLink="/galeria">Galeria e Ações</a></li>
              <li><a routerLink="/doacoes">Como Ajudar e Doações</a></li>
              <li><a routerLink="/contato">Contato</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h2>Canais Oficiais</h2>
            @if (hasVerifiedChannels) {
              <ul class="footer-list">
                @if (config.channels.phoneDisplay && config.channels.phoneHref) {
                  <li>
                    <a [href]="config.channels.phoneHref">{{ config.channels.phoneDisplay }}</a>
                  </li>
                }
                @if (config.channels.email) {
                  <li>
                    <a [href]="'mailto:' + config.channels.email">{{ config.channels.email }}</a>
                  </li>
                }
                @for (social of config.channels.socialLinks; track social.url) {
                  <li>
                    <a [href]="social.url" target="_blank" rel="noopener noreferrer">
                      {{ social.label }}
                    </a>
                  </li>
                }
              </ul>
            } @else {
              <p class="pending-copy">
                Telefone, e-mail e redes sociais não estão publicados neste site enquanto não houver
                confirmação institucional verificável.
              </p>
              <a routerLink="/contato" class="footer-cta">Ver status dos canais</a>
            }
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; {{ currentYear }} {{ config.shortName }}. Conteúdo informativo — dados institucionais pendentes de confirmação.</p>
          <p>Este site não utiliza rastreamento de cliques nem coleta automática de dados pessoais.</p>
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      .footer {
        background: var(--surface-footer);
        color: var(--text-on-dark-muted);
        padding: 3.75rem 0 2rem;
        border-top: 4px solid var(--brand-primary);
      }

      .footer-grid {
        display: grid;
        grid-template-columns: 1.5fr 1fr 1.3fr;
        gap: 2.5rem;
        margin-bottom: 2.75rem;
      }

      .brand-heading {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .brand-seal {
        display: inline-flex;
        align-items: center;
        border-radius: 10px;
        overflow: hidden;
        border: 2px solid var(--brand-yellow);
        min-height: 44px;
        font-family: var(--font-heading);
        font-weight: 800;
        letter-spacing: 0.04em;
      }

      .brand-seal-main {
        background: var(--surface-dark-elevated);
        color: var(--text-on-dark);
        padding: 0.45rem 0.65rem;
        font-size: 0.95rem;
        line-height: 1;
      }

      .brand-seal-sub {
        background: var(--brand-yellow);
        color: var(--brand-primary);
        padding: 0.45rem 0.65rem;
        font-size: 0.82rem;
        line-height: 1;
      }

      .brand-title {
        font-family: var(--font-heading);
        font-size: 1.15rem;
        font-weight: 800;
        color: var(--text-on-dark);
      }

      .brand-region {
        font-size: 0.85rem;
        color: var(--brand-warm-on-dark);
        font-weight: 600;
      }

      .brand-desc,
      .pending-copy {
        font-size: 0.95rem;
        color: var(--text-on-dark-muted);
      }

      .footer-col h2 {
        color: var(--text-on-dark);
        font-size: 1.05rem;
        margin-bottom: 1rem;
      }

      .footer-list {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }

      .footer-list a {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        min-width: 44px;
        color: var(--text-on-dark-muted);
        text-decoration: underline;
        text-underline-offset: 4px;
      }

      .footer-list a:hover {
        color: var(--brand-warm-on-dark);
      }

      .footer-cta {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        min-width: 44px;
        margin-top: 0.85rem;
        font-family: var(--font-heading);
        font-weight: 600;
        color: var(--brand-warm-on-dark);
        text-decoration: underline;
        text-underline-offset: 4px;
      }

      .footer-bottom {
        border-top: 1px solid var(--border-on-dark);
        padding-top: 1.4rem;
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 0.75rem 1.5rem;
        font-size: 0.875rem;
      }

      .footer-bottom p {
        color: var(--text-on-dark-muted);
      }

      @media (max-width: 860px) {
        .footer-grid {
          grid-template-columns: 1fr;
          gap: 2rem;
        }
      }
    `,
  ],
})
export class FooterComponent {
  readonly config = inject(INSTITUTION_CONFIG_TOKEN);
  readonly currentYear = new Date().getFullYear();

  get hasVerifiedChannels(): boolean {
    const c = this.config.channels;
    return Boolean(
      c.phoneDisplay || c.email || c.whatsappDisplay || c.socialLinks.length > 0
    );
  }
}
