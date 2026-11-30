import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { StatusNoticeComponent } from '../../components/status-notice/status-notice.component';
import { INSTITUTION_CONFIG_TOKEN } from '../../data/institution.config';

@Component({
  selector: 'app-about',
  imports: [RouterLink, PageHeaderComponent, StatusNoticeComponent],
  template: `
    <app-page-header
      eyebrow="Quem somos"
      title="Sobre a ABPA Bahia"
      subtitle="Proteção animal, cuidado responsável e transparência com quem apoia a causa em Salvador."
    />

    <section class="section" aria-labelledby="mission-title">
      <div class="container">
        <div class="about-intro">
          <div class="section-heading">
            <span class="eyebrow">Nossa atuação</span>
            <h2 id="mission-title">{{ config.fullName }}</h2>
            <p>
              A {{ config.shortName }} dedica-se à defesa e ao cuidado de cães e gatos em situação de
              abandono ou vulnerabilidade em {{ config.region }}. Nosso propósito é conectar pessoas
              dispostas a adotar ou apoiar a causa com informações claras, acolhedoras e confiáveis.
            </p>
          </div>
        </div>

        <div class="grid-4">
          <article class="card principle-card">
            <h3>Acolhimento digno</h3>
            <p>
              Oferecer abrigo seguro, alimentação adequada e ambiente respeitoso para animais em
              recuperação.
            </p>
          </article>

          <article class="card principle-card">
            <h3>Cuidado com a saúde</h3>
            <p>
              Priorizar acompanhamento veterinário, prevenção de doenças e controle populacional
              conforme a condição de cada animal.
            </p>
          </article>

          <article class="card principle-card">
            <h3>Adoção responsável</h3>
            <p>
              Orientar adotantes sobre rotina, segurança doméstica e guarda responsável antes da
              chegada do animal ao novo lar.
            </p>
          </article>

          <article class="card principle-card">
            <h3>Mobilização comunitária</h3>
            <p>
              Estimular a participação da comunidade com transparência sobre necessidades reais,
              voluntariado e formas seguras de apoio.
            </p>
          </article>
        </div>
      </div>
    </section>

    <section class="section section-muted" aria-labelledby="transparency-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Transparência</span>
          <h2 id="transparency-title">Dados institucionais em validação</h2>
          <p>
            Publicamos apenas informações com fonte confirmada pela diretoria. Os itens abaixo serão
            incorporados assim que formalmente validados pela instituição:
          </p>
        </div>

        <app-status-notice
          title="O que será publicado após confirmação oficial"
          message="Optamos por não exibir estatísticas antigas, histórico detalhado sem documento de referência, CNPJ ou contas bancárias sem validação direta da diretoria atual."
        >
          <ul class="pending-list">
            <li>Histórico institucional revisado e documentação oficial (estatuto e CNPJ).</li>
            <li>Situação atual do abrigo, capacidade de acolhimento e orientações de visitação.</li>
            <li>Relatórios de prestação de contas e fotos reais autorizadas pela equipe.</li>
          </ul>
        </app-status-notice>

        <div class="next-steps">
          <a routerLink="/adocao" class="btn btn-primary">Ver processo de adoção</a>
          <a routerLink="/doacoes" class="btn btn-outline">Ver formas de apoiar</a>
          <a routerLink="/contato" class="text-link">Consultar status de contato &rarr;</a>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .about-intro {
        margin-bottom: 1rem;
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
}
