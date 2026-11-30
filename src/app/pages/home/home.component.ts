import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatusNoticeComponent } from '../../components/status-notice/status-notice.component';
import { INSTITUTION_CONFIG_TOKEN } from '../../data/institution.config';

@Component({
  selector: 'app-home',
  imports: [RouterLink, StatusNoticeComponent],
  template: `
    <section class="hero" aria-labelledby="hero-title">
      <div class="container hero-grid">
        <div class="hero-copy">
          <p class="hero-eyebrow">{{ config.shortName }} • {{ config.region }}</p>
          <h1 id="hero-title">Cuidado, acolhimento e adoção responsável na Bahia</h1>
          <p class="hero-lead">
            A {{ config.fullName }} atua pela proteção e bem-estar de cães e gatos. Aqui você
            encontra orientações claras para se preparar para adotar, conhecer formas de apoio e
            acompanhar a atualização dos nossos canais oficiais.
          </p>
          <div class="hero-actions">
            <a routerLink="/adocao" class="btn btn-accent">Quero adotar</a>
            <a routerLink="/doacoes" class="btn btn-ghost-dark">Como ajudar</a>
          </div>
          <a routerLink="/sobre" class="hero-secondary-link">Conhecer a instituição &rarr;</a>
        </div>

        <div class="hero-visual" aria-hidden="true">
          <svg viewBox="0 0 420 340" fill="none" class="hero-illustration">
            <rect x="16" y="16" width="388" height="308" rx="28" fill="#214430" />
            <circle cx="332" cy="84" r="44" fill="#F6C46A" fill-opacity="0.22" />
            <circle cx="332" cy="84" r="26" fill="#F6C46A" />
            <path
              d="M40 278C96 232 164 222 232 240C286 254 338 242 380 218V296C380 304 373 310 365 310H55C47 310 40 304 40 296V278Z"
              fill="#2E6444"
            />
            <!-- Casa acolhedora estilizada -->
            <path d="M126 164L210 102L294 164V268H126V164Z" fill="#FAF8F4" />
            <path
              d="M110 168L210 92L310 168"
              stroke="#F6C46A"
              stroke-width="14"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <!-- Coração central -->
            <path
              d="M210 174C210 174 184 156 184 139C184 129 192 122 201 122C206 122 210 126 210 129C210 126 214 122 219 122C228 122 236 129 236 139C236 156 210 174 210 174Z"
              fill="#B84A14"
            />
            <!-- Silhueta de cão (esquerda) -->
            <circle cx="164" cy="212" r="20" fill="#1F6B3B" />
            <ellipse cx="148" cy="210" rx="7" ry="14" fill="#173322" />
            <ellipse cx="180" cy="210" rx="7" ry="14" fill="#173322" />
            <path d="M142 268C142 244 152 230 164 230C176 230 186 244 186 268H142Z" fill="#1F6B3B" />
            <circle cx="158" cy="209" r="2.5" fill="#FAF8F4" />
            <circle cx="170" cy="209" r="2.5" fill="#FAF8F4" />
            <ellipse cx="164" cy="216" rx="4" ry="3" fill="#FAF8F4" />
            <!-- Silhueta de gato (direita) -->
            <path d="M236 196L244 212H230L236 196Z" fill="#B84A14" />
            <path d="M268 196L274 212H260L268 196Z" fill="#B84A14" />
            <circle cx="252" cy="218" r="18" fill="#B84A14" />
            <path d="M234 268C234 247 242 235 252 235C262 235 270 247 270 268H234Z" fill="#B84A14" />
            <circle cx="246" cy="216" r="2.3" fill="#FAF8F4" />
            <circle cx="258" cy="216" r="2.3" fill="#FAF8F4" />
            <path
              d="M270 262C282 262 288 251 285 240"
              stroke="#B84A14"
              stroke-width="6"
              stroke-linecap="round"
            />
          </svg>
          <p class="visual-caption">
            Ilustração institucional — fotos reais dos animais serão publicadas após curadoria e
            autorização da equipe.
          </p>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="paths-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Caminhos claros</span>
          <h2 id="paths-title">Como você pode participar hoje</h2>
          <p>
            Escolha o objetivo que faz mais sentido para o seu momento. Cada página informa com
            transparência o que já está disponível e o que aguarda confirmação oficial.
          </p>
        </div>

        <div class="grid-3">
          <article class="card path-card">
            <span class="path-tag">Adoção</span>
            <h3>Prepare-se para adotar</h3>
            <p>
              Conheça as etapas da adoção responsável e use nosso checklist de preparo antes de
              receber um cão ou gato em casa.
            </p>
            <a routerLink="/adocao" class="text-link">Ir para Adoção &rarr;</a>
          </article>

          <article class="card path-card">
            <span class="path-tag accent">Apoio</span>
            <h3>Formas seguras de doar</h3>
            <p>
              Veja como funcionará o apoio financeiro verificado, além de doação de insumos,
              voluntariado e divulgação responsável.
            </p>
            <a routerLink="/doacoes" class="text-link">Ir para Doações &rarr;</a>
          </article>

          <article class="card path-card">
            <span class="path-tag">Contato</span>
            <h3>Fale com a equipe</h3>
            <p>
              Consulte o status dos canais oficiais de atendimento e veja quais informações separar
              antes de entrar em contato.
            </p>
            <a routerLink="/contato" class="text-link">Ir para Contato &rarr;</a>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-muted" aria-labelledby="pillars-title">
      <div class="container">
        <div class="section-heading centered">
          <span class="eyebrow">Nosso compromisso</span>
          <h2 id="pillars-title">Proteção animal com acolhimento e clareza</h2>
          <p>
            Em vez de promessas genéricas ou números sem comprovação, organizamos este espaço em
            torno de compromissos práticos para quem adota e para quem apoia.
          </p>
        </div>

        <div class="grid-3">
          <article class="card">
            <h3>Acolhimento responsável</h3>
            <p>
              Foco no bem-estar de cães e gatos em situação de vulnerabilidade, respeitando o tempo
              de recuperação e adaptação de cada animal.
            </p>
          </article>

          <article class="card">
            <h3>Adoção consciente</h3>
            <p>
              Adotar é um compromisso de longo prazo. Orientamos cada família sobre segurança do
              ambiente, rotina e cuidados veterinários contínuos.
            </p>
          </article>

          <article class="card">
            <h3>Informação verificada</h3>
            <p>
              Perfis de animais, chave PIX, contas bancárias e contatos só serão exibidos neste site
              após confirmação formal da diretoria da ABPA Bahia.
            </p>
          </article>
        </div>
      </div>
    </section>

    <section class="section" aria-label="Aviso de atualização institucional">
      <div class="container">
        <app-status-notice
          title="Site em atualização com dados oficiais pendentes"
          message="Para proteger doadores e adotantes contra informações desatualizadas ou canais não confirmados, removemos perfis fictícios, formulários simulados e dados bancários sem validação direta. Os canais oficiais da ABPA Bahia serão publicados assim que confirmados pela diretoria."
        >
          <div class="notice-actions">
            <a routerLink="/sobre" class="text-link">Entenda a transparência institucional</a>
            <a routerLink="/contato" class="text-link">Ver status dos canais</a>
          </div>
        </app-status-notice>
      </div>
    </section>
  `,
  styles: [
    `
      .hero {
        background: linear-gradient(135deg, var(--surface-dark) 0%, var(--surface-dark-elevated) 100%);
        color: var(--text-on-dark);
        padding: clamp(3rem, 6vw, 5rem) 0;
        border-bottom: 4px solid var(--brand-warm-on-dark);
      }

      .hero-grid {
        display: grid;
        grid-template-columns: 1.15fr 0.85fr;
        gap: 2.5rem;
        align-items: center;
      }

      .hero-eyebrow {
        font-family: var(--font-heading);
        font-size: 0.85rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--brand-warm-on-dark);
        margin-bottom: 0.9rem;
      }

      .hero h1 {
        color: var(--text-on-dark);
        font-size: clamp(2.1rem, 4.4vw, 3.25rem);
        line-height: 1.12;
        margin-bottom: 1.15rem;
      }

      .hero-lead {
        color: var(--text-on-dark-muted);
        font-size: clamp(1.03rem, 1.8vw, 1.18rem);
        margin-bottom: 1.85rem;
        max-width: 580px;
      }

      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
        margin-bottom: 1.35rem;
      }

      .hero-secondary-link {
        display: inline-block;
        font-family: var(--font-heading);
        font-weight: 600;
        color: var(--brand-warm-on-dark);
        text-decoration: underline;
        text-underline-offset: 4px;
      }

      .hero-visual {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.75rem;
      }

      .hero-illustration {
        width: 100%;
        max-width: 420px;
        height: auto;
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-lg);
      }

      .visual-caption {
        font-size: 0.85rem;
        color: var(--text-on-dark-muted);
        text-align: center;
        max-width: 380px;
      }

      .path-card {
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
        color: var(--brand-primary);
        font-family: var(--font-heading);
        font-size: 0.8rem;
        font-weight: 700;
      }

      .path-tag.accent {
        background: #FCEEE6;
        color: var(--brand-accent);
      }

      .notice-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 1.25rem;
        margin-top: 0.85rem;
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
}
