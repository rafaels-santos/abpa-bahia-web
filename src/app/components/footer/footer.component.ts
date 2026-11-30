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
              <span class="brand-mark" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                  <circle cx="9.5" cy="12" r="2.8" fill="currentColor" />
                  <circle cx="16" cy="9.2" r="2.8" fill="currentColor" />
                  <circle cx="22.5" cy="12" r="2.8" fill="currentColor" />
                  <path
                    d="M16 14.8c-4.2 0-7.2 3.1-7.2 6.5 0 2.3 1.7 3.9 3.9 3.9 1.4 0 2.2-.5 3.3-.5s1.9.5 3.3.5c2.2 0 3.9-1.6 3.9-3.9 0-3.4-3-6.5-7.2-6.5Z"
                    fill="currentColor"
                  />
                </svg>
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
              <li><a routerLink="/doacoes">Como Ajudar e Doações</a></li>
              <li><a routerLink="/contato">Contato</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h2>Canais Oficiais</h2>
            @if (hasVerifiedChannels) {
              <ul class="footer-list">
                @if (config.channels.address) {
                  <li>{{ config.channels.address }}</li>
                }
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
                Endereço, telefone, e-mail, redes sociais e chave PIX não estão publicados neste
                site enquanto não houver confirmação institucional verificável.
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

      .brand-mark {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        background: var(--brand-primary);
        color: var(--text-on-dark);
        display: inline-flex;
        align-items: center;
        justify-content: center;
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
        gap: 0.55rem;
      }

      .footer-list a {
        color: var(--text-on-dark-muted);
        text-decoration: underline;
        text-underline-offset: 4px;
      }

      .footer-list a:hover {
        color: var(--brand-warm-on-dark);
      }

      .footer-cta {
        display: inline-block;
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
      c.address || c.phoneDisplay || c.email || c.whatsappDisplay || c.socialLinks.length > 0
    );
  }
}
