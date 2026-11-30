import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { StatusNoticeComponent } from '../../components/status-notice/status-notice.component';
import { INSTITUTION_CONFIG_TOKEN, isSafePublicUrl } from '../../data/institution.config';

@Component({
  selector: 'app-donate',
  imports: [RouterLink, PageHeaderComponent, StatusNoticeComponent],
  template: `
    <app-page-header
      eyebrow="Como ajudar"
      title="Apoie a proteção animal com segurança"
      subtitle="Situação atual dos dados financeiros neste site e referências gerais sobre formas de apoio."
    />

    <section class="section" aria-labelledby="financial-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Contribuição financeira</span>
          <h2 id="financial-title">Apoio oficial e dados bancários</h2>
          <p>
            Para proteger quem doa contra dados desatualizados ou golpes, este site exibe meios
            financeiros apenas quando há confirmação institucional verificável.
          </p>
        </div>

        @if (hasRecurringSupport) {
          <article class="card donate-card recurring-card">
            <h3>Apoio recorrente oficial</h3>
            <p>
              {{ config.donation.recurringSupportLabel ?? 'Campanha contínua oficial da ABPA Bahia' }}.
              Contribuição mensal verificada fora deste site, sem exposição de dados bancários.
            </p>
            <p class="recurring-action">
              <a
                [href]="config.donation.recurringSupportUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-primary"
              >
                Apoiar no Apoia.se
              </a>
            </p>
          </article>
        }

        @if (hasPixKey) {
          <article class="card donate-card pix-card">
            <h3>Chave PIX divulgada no Instagram oficial</h3>
            <p>
              Chave divulgada pela ABPA Bahia no Instagram oficial. Confira a publicação de origem
              antes de qualquer transferência.
            </p>
            <div class="pix-box">
              <code class="pix-key">{{ config.donation.pixKey }}</code>
            </div>
            <p class="pix-source">
              <a
                [href]="config.donation.pixSourceUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="text-link"
              >
                Ver publicação de origem no Instagram &rarr;
              </a>
            </p>
          </article>
        }

        @if (hasBankDetails) {
          <div class="grid-2">
            <article class="card donate-card">
              <h3>Transferência bancária</h3>
              <ul class="bank-list">
                @if (config.donation.accountHolder) {
                  <li><strong>Titular:</strong> {{ config.donation.accountHolder }}</li>
                }
                @if (config.donation.cnpj) {
                  <li><strong>CNPJ:</strong> {{ config.donation.cnpj }}</li>
                }
                @if (config.donation.bankName) {
                  <li><strong>Banco:</strong> {{ config.donation.bankName }}</li>
                }
                @if (config.donation.branch) {
                  <li><strong>Agência:</strong> {{ config.donation.branch }}</li>
                }
                @if (config.donation.accountNumber) {
                  <li><strong>Conta:</strong> {{ config.donation.accountNumber }}</li>
                }
                @if (config.donation.internationalCode) {
                  <li>
                    <strong>Código internacional:</strong> {{ config.donation.internationalCode }}
                  </li>
                }
              </ul>
            </article>
          </div>
        } @else {
          <app-status-notice
            title="Dados bancários diretos não disponíveis neste site"
            message="No momento, apenas o apoio contínuo pelo Apoia.se está publicado com confirmação oficial. Dados bancários diretos permanecem omitidos até confirmação formal da instituição."
          >
            <div class="notice-actions">
              <a routerLink="/contato" class="btn btn-primary">Ver status dos canais oficiais</a>
            </div>
          </app-status-notice>
        }
      </div>
    </section>

    <section class="section section-muted" aria-labelledby="other-ways-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Referências gerais de apoio</span>
          <h2 id="other-ways-title">Outras formas comuns de apoiar a causa animal</h2>
          <p>
            As possibilidades abaixo são orientações gerais. Os itens aceitos, necessidades atuais e
            regras de participação na ABPA Bahia dependem de confirmação institucional direta.
          </p>
        </div>

        <div class="grid-3">
          <article class="card way-card">
            <h3>Ração e insumos</h3>
            <p>
              Doações materiais costumam incluir ração para cães e gatos, itens de higiene e
              medicamentos dentro da validade — sempre confirmando previamente necessidades e local
              autorizado de entrega.
            </p>
          </article>

          <article class="card way-card">
            <h3>Voluntariado</h3>
            <p>
              Organizações de proteção animal frequentemente contam com apoio voluntário em
              atividades presenciais, transporte solidário ou comunicação, conforme critérios
              definidos por cada instituição.
            </p>
          </article>

          <article class="card way-card">
            <h3>Divulgação responsável</h3>
            <p>
              Compartilhar conteúdos educativos sobre guarda responsável e campanhas de fontes
              confirmadas ajuda a evitar desinformação e golpes.
            </p>
          </article>
        </div>

        <div class="bottom-cta">
          <a routerLink="/adocao" class="btn btn-outline">Ver orientações de adoção</a>
          <a routerLink="/contato" class="text-link">Ver guia geral de preparo para contato &rarr;</a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .donate-card {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
      }

      .recurring-card,
      .pix-card {
        margin-bottom: 1.5rem;
      }

      .pix-box {
        background: var(--surface-tint);
        border: 1px solid var(--border-strong);
        border-radius: var(--radius-sm);
        padding: 0.75rem 1rem;
      }

      .pix-key {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.98rem;
        color: var(--text-primary);
        overflow-wrap: anywhere;
      }

      .bank-list {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
      }

      .bank-list li {
        padding-bottom: 0.65rem;
        border-bottom: 1px solid var(--border-subtle);
        color: var(--text-secondary);
      }

      .bank-list li:last-child {
        border-bottom: none;
        padding-bottom: 0;
      }

      .notice-actions {
        margin-top: 1rem;
      }

      .way-card {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
      }

      .bottom-cta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1rem 1.5rem;
        margin-top: 2rem;
      }
    `,
  ],
})
export class DonateComponent {
  readonly config = inject(INSTITUTION_CONFIG_TOKEN);

  get hasBankDetails(): boolean {
    const d = this.config.donation;
    return Boolean(
      d.accountHolder || d.cnpj || d.bankName || d.branch || d.accountNumber || d.internationalCode
    );
  }

  get hasRecurringSupport(): boolean {
    const url = this.config.donation.recurringSupportUrl;
    return Boolean(url && isSafePublicUrl(url));
  }

  get hasPixKey(): boolean {
    const key = this.config.donation.pixKey?.trim();
    const sourceUrl = this.config.donation.pixSourceUrl;
    return Boolean(key && sourceUrl && isSafePublicUrl(sourceUrl));
  }
}
