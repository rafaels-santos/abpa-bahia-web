import { Component, OnDestroy, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { StatusNoticeComponent } from '../../components/status-notice/status-notice.component';
import { INSTITUTION_CONFIG_TOKEN, isSafePublicUrl } from '../../data/institution.config';

type CopyStatus = 'idle' | 'copied' | 'error';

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
          <h2 id="financial-title">PIX e dados bancários</h2>
          <p>
            Para proteger quem doa contra chaves desatualizadas ou golpes, este site exibe dados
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

        @if (hasVerifiedDonationChannel) {
          <div class="grid-2">
            @if (config.donation.pixKey) {
              <article class="card donate-card">
                <h3>Doação via PIX</h3>
                <p>Confira o nome da titularidade no seu aplicativo bancário antes de confirmar.</p>

                <div class="pix-box">
                  <span class="pix-label">
                    Chave PIX{{ config.donation.pixKeyType ? ' (' + config.donation.pixKeyType + ')' : '' }}
                  </span>
                  <div class="pix-row">
                    <code class="pix-key">{{ config.donation.pixKey }}</code>
                    <button
                      type="button"
                      class="btn-copy"
                      [class.copied]="copyStatus() === 'copied'"
                      [class.error]="copyStatus() === 'error'"
                      (click)="copyPix()"
                    >
                      @switch (copyStatus()) {
                        @case ('copied') {
                          Copiado
                        }
                        @case ('error') {
                          Falha ao copiar
                        }
                        @default {
                          Copiar chave
                        }
                      }
                    </button>
                  </div>
                  <p class="copy-feedback" aria-live="polite">
                    @if (copyStatus() === 'copied') {
                      Chave PIX copiada para a área de transferência.
                    } @else if (copyStatus() === 'error') {
                      Não foi possível copiar automaticamente. Selecione e copie a chave acima.
                    }
                  </p>
                </div>
              </article>
            }

            @if (hasBankDetails) {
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
                    <li><strong>Código internacional:</strong> {{ config.donation.internationalCode }}</li>
                  }
                </ul>
              </article>
            }
          </div>
        } @else {
          <app-status-notice
            title="Chave PIX e dados bancários não disponíveis neste site"
            message="Os dados financeiros anteriores foram removidos por não possuírem confirmação institucional verificável — inclusive porque o domínio antigo de e-mail não oferece garantia de titularidade. Não realize transferências para chaves enviadas por terceiros sem confirmação em canal oficial."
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

      .pix-box {
        background: var(--surface-tint);
        border: 1px solid var(--border-strong);
        border-radius: var(--radius-md);
        padding: 1.15rem;
      }

      .pix-label {
        display: block;
        font-family: var(--font-heading);
        font-size: 0.82rem;
        font-weight: 700;
        text-transform: uppercase;
        color: var(--brand-primary);
        margin-bottom: 0.55rem;
      }

      .pix-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.65rem;
        background: var(--surface-card);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm);
        padding: 0.5rem 0.65rem;
      }

      .pix-key {
        flex: 1;
        min-width: 180px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.98rem;
        color: var(--text-primary);
        overflow-wrap: anywhere;
      }

      .btn-copy {
        min-height: 40px;
        padding: 0.45rem 1rem;
        border: none;
        border-radius: var(--radius-sm);
        background: var(--brand-primary);
        color: var(--text-on-dark);
        font-weight: 600;
      }

      .btn-copy:hover {
        background: var(--brand-primary-hover);
      }

      .btn-copy.copied {
        background: var(--surface-dark);
      }

      .btn-copy.error {
        background: var(--brand-accent);
      }

      .copy-feedback {
        min-height: 1.35rem;
        margin-top: 0.55rem;
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text-primary);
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
export class DonateComponent implements OnDestroy {
  readonly config = inject(INSTITUTION_CONFIG_TOKEN);
  readonly copyStatus = signal<CopyStatus>('idle');

  private resetTimerId: ReturnType<typeof setTimeout> | null = null;

  get hasBankDetails(): boolean {
    const d = this.config.donation;
    return Boolean(
      d.accountHolder || d.cnpj || d.bankName || d.branch || d.accountNumber || d.internationalCode
    );
  }

  get hasVerifiedDonationChannel(): boolean {
    return Boolean(this.config.donation.pixKey) || this.hasBankDetails;
  }

  get hasRecurringSupport(): boolean {
    const url = this.config.donation.recurringSupportUrl;
    return Boolean(url && isSafePublicUrl(url));
  }

  async copyPix(): Promise<void> {
    const pixKey = this.config.donation.pixKey;
    if (!pixKey) {
      return;
    }

    this.clearResetTimer();

    if (!navigator.clipboard?.writeText) {
      this.copyStatus.set('error');
      this.scheduleReset();
      return;
    }

    try {
      await navigator.clipboard.writeText(pixKey);
      this.copyStatus.set('copied');
    } catch {
      this.copyStatus.set('error');
    }

    this.scheduleReset();
  }

  ngOnDestroy(): void {
    this.clearResetTimer();
  }

  private scheduleReset(): void {
    this.resetTimerId = setTimeout(() => {
      this.copyStatus.set('idle');
      this.resetTimerId = null;
    }, 2500);
  }

  private clearResetTimer(): void {
    if (this.resetTimerId !== null) {
      clearTimeout(this.resetTimerId);
      this.resetTimerId = null;
    }
  }
}
