import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { StatusNoticeComponent } from '../../components/status-notice/status-notice.component';
import {
  FactItem,
  getConfirmedFacts,
  INSTITUTION_CONFIG_TOKEN,
  isSafePublicUrl,
} from '../../data/institution.config';

@Component({
  selector: 'app-about',
  imports: [RouterLink, PageHeaderComponent, StatusNoticeComponent],
  template: `
    <app-page-header
      eyebrow="Quem somos"
      title="Sobre a ABPA Bahia"
      subtitle="Identificação institucional e status atual de validação das informações neste site."
    />

    <section class="section" aria-labelledby="mission-title">
      <div class="container">
        <div class="about-intro">
          <div class="section-heading">
            <span class="eyebrow">Identificação</span>
            <h2 id="mission-title">{{ config.fullName }}</h2>
            <p>
              Este espaço reúne informações verificadas para visitantes em {{ config.region }}
              interessados em adoção responsável e apoio à causa. Detalhes ainda sem validação
              documental ou sem autorização de uso permanecem fora desta versão.
            </p>
          </div>

          @if (confirmedFacts.length > 0) {
            <div class="grid-3 facts-grid">
              @for (fact of confirmedFacts; track fact.id) {
                <article class="card fact-card">
                  <h3>{{ fact.title }}</h3>
                  <p>{{ fact.summary }}</p>
                  <p class="fact-meta">
                    Validado por {{ fact.verification.validatedBy }} em
                    {{ fact.verification.checkedAt }}
                    @if (isSafeUrl(fact.verification.sourceUrl)) {
                      —
                      <a
                        [href]="fact.verification.sourceUrl"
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
        </div>

        <div class="section-heading">
          <span class="eyebrow">Referências gerais</span>
          <h2>Princípios amplamente adotados na proteção animal</h2>
          <p>
            Os pontos abaixo resumem boas práticas gerais de bem-estar animal — não descrevem
            serviços específicos ou capacidade operacional atual da instituição.
          </p>
        </div>

        <div class="grid-4">
          <article class="card principle-card">
            <h3>Bem-estar e respeito</h3>
            <p>
              Cuidado voltado a ambiente seguro, alimentação apropriada e tratamento respeitoso a
              cães e gatos.
            </p>
          </article>

          <article class="card principle-card">
            <h3>Saúde preventiva</h3>
            <p>
              Atenção à vacinação, acompanhamento veterinário e controle populacional responsável.
            </p>
          </article>

          <article class="card principle-card">
            <h3>Adoção consciente</h3>
            <p>
              Planejamento prévio sobre rotina, segurança doméstica e compromisso de longo prazo
              antes da chegada de um animal.
            </p>
          </article>

          <article class="card principle-card">
            <h3>Transparência</h3>
            <p>
              Divulgação responsável apenas de dados, números, canais e imagens com fonte e
              autorização verificáveis.
            </p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-muted" aria-labelledby="transparency-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Transparência</span>
          <h2 id="transparency-title">Informações pendentes de validação institucional</h2>
          <p>
            Para não apresentar dados desatualizados ou sem fonte oficial, os itens abaixo não estão
            publicados nesta versão:
          </p>
        </div>

        <app-status-notice
          title="Conteúdos aguardando confirmação formal"
          message="Optamos por omitir estatísticas sem comprovação, histórico detalhado sem documento de referência, CNPJ e dados bancários sem validação direta da instituição. O endereço do abrigo não é divulgado neste site."
        >
          <ul class="pending-list">
            <li>Histórico institucional revisado e documentação oficial (estatuto e CNPJ).</li>
            <li>
              Novas ações contínuas e futuras datas após os eventos já publicados na
              <a routerLink="/adocao" fragment="feiras" class="text-link">agenda confirmada</a>.
            </li>
            <li>Relatórios de prestação de contas e fotografias reais autorizadas.</li>
          </ul>
        </app-status-notice>

        <div class="next-steps">
          <a routerLink="/adocao" class="btn btn-primary">Ver orientações de adoção</a>
          <a routerLink="/doacoes" class="btn btn-outline">Ver orientações sobre doações</a>
          <a routerLink="/contato" class="text-link">Consultar status de contato &rarr;</a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .about-intro {
        margin-bottom: 1.5rem;
      }

      .facts-grid {
        margin-top: 1.5rem;
      }

      .fact-card {
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
      }

      .fact-card h3 {
        font-size: 1.1rem;
      }

      .fact-meta {
        font-size: 0.85rem;
        color: var(--text-secondary);
      }

      .principle-card {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        border-top: 3px solid var(--brand-primary);
      }

      .principle-card h3 {
        font-size: 1.125rem;
      }

      .pending-list {
        margin-top: 0.75rem;
        padding-left: 1.2rem;
        color: var(--text-notice);
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
      }

      .next-steps {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1rem 1.25rem;
        margin-top: 2rem;
      }
    `,
  ],
})
export class AboutComponent {
  readonly config = inject(INSTITUTION_CONFIG_TOKEN);

  get confirmedFacts(): readonly FactItem[] {
    return getConfirmedFacts(this.config);
  }

  isSafeUrl(url: string): boolean {
    return isSafePublicUrl(url);
  }
}
