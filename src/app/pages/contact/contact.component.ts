import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../components/page-header/page-header.component';
import { StatusNoticeComponent } from '../../components/status-notice/status-notice.component';
import { INSTITUTION_CONFIG_TOKEN } from '../../data/institution.config';

type ContactTopicId = 'adocao' | 'doacoes' | 'voluntariado' | 'geral';

interface ContactTopicGuide {
  id: ContactTopicId;
  label: string;
  heading: string;
  intro: string;
  tips: readonly string[];
}

@Component({
  selector: 'app-contact',
  imports: [RouterLink, PageHeaderComponent, StatusNoticeComponent],
  template: `
    <app-page-header
      eyebrow="Canais e orientações"
      title="Contato"
      subtitle="Situação atual dos canais institucionais neste site e sugestões gerais do que organizar antes de um contato."
    />

    <section class="section" aria-labelledby="channels-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Canais institucionais</span>
          <h2 id="channels-title">Status dos canais de contato</h2>
          <p>
            Este site exibe meios de contato e orientações de visitação somente quando há
            confirmação institucional verificável. Não há formulário com envio automático para
            servidor nem mapa ilustrativo.
          </p>
        </div>

        @if (hasVerifiedChannels) {
          <div class="grid-3">
            @if (config.channels.email) {
              <article class="card channel-card">
                <h3>E-mail</h3>
                <a [href]="'mailto:' + config.channels.email" class="text-link">
                  {{ config.channels.email }}
                </a>
              </article>
            }

            @if (config.channels.phoneDisplay && config.channels.phoneHref) {
              <article class="card channel-card">
                <h3>Telefone</h3>
                <a [href]="config.channels.phoneHref" class="text-link">
                  {{ config.channels.phoneDisplay }}
                </a>
              </article>
            }

            @if (config.channels.whatsappDisplay && config.channels.whatsappUrl) {
              <article class="card channel-card">
                <h3>WhatsApp</h3>
                <a
                  [href]="config.channels.whatsappUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-link"
                >
                  {{ config.channels.whatsappDisplay }}
                </a>
              </article>
            }

            @if (config.channels.address) {
              <article class="card channel-card">
                <h3>Localização e visitas</h3>
                <p>{{ config.channels.address }}</p>
                @if (config.channels.visitingNotes) {
                  <p class="visiting-note">{{ config.channels.visitingNotes }}</p>
                }
              </article>
            }

            @if (config.channels.socialLinks.length > 0) {
              <article class="card channel-card">
                <h3>Redes sociais oficiais</h3>
                <ul class="social-list">
                  @for (social of config.channels.socialLinks; track social.url) {
                    <li>
                      <a
                        [href]="social.url"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-link"
                      >
                        {{ social.label }}{{ social.handle ? ' (' + social.handle + ')' : '' }}
                      </a>
                    </li>
                  }
                </ul>
              </article>
            }
          </div>
        } @else {
          <app-status-notice
            title="Canais oficiais ainda não publicados neste site"
            message="Referência regional: Salvador – BA. Para evitar direcionamento incorreto ou falsa expectativa de resposta, removemos o formulário simulado, o mapa ilustrativo e os contatos sem confirmação institucional verificada."
          >
            <div class="status-links">
              <a routerLink="/adocao" class="text-link">Ver guia geral de adoção</a>
              <a routerLink="/doacoes" class="text-link">Ver orientações sobre doações</a>
            </div>
          </app-status-notice>
        }
      </div>
    </section>

    <section class="section section-muted" aria-labelledby="prep-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Guia geral de preparação</span>
          <h2 id="prep-title">Informações úteis para organizar antes de um contato</h2>
          <p>
            Sugestões gerais por assunto para ajudar você a separar dados relevantes ao buscar um
            canal oficial. Os procedimentos reais de atendimento da ABPA Bahia dependem de
            confirmação institucional.
          </p>
        </div>

        <div class="topic-tabs" role="group" aria-label="Escolher assunto de orientação">
          @for (topic of topics; track topic.id) {
            <button
              type="button"
              class="topic-btn"
              [class.active]="selectedTopicId() === topic.id"
              [attr.aria-pressed]="selectedTopicId() === topic.id"
              (click)="selectTopic(topic.id)"
            >
              {{ topic.label }}
            </button>
          }
        </div>

        <article class="card guide-panel" aria-live="polite">
          <h3>{{ activeTopic().heading }}</h3>
          <p class="guide-intro">{{ activeTopic().intro }}</p>
          <ul class="guide-list">
            @for (tip of activeTopic().tips; track tip) {
              <li>{{ tip }}</li>
            }
          </ul>
        </article>
      </div>
    </section>
  `,
  styles: [
    `
      .channel-card {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .visiting-note {
        font-size: 0.9rem;
      }

      .social-list {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
      }

      .status-links {
        display: flex;
        flex-wrap: wrap;
        gap: 1.25rem;
        margin-top: 0.85rem;
      }

      .topic-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.7rem;
        margin-bottom: 1.5rem;
      }

      .topic-btn {
        min-height: 44px;
        padding: 0.55rem 1.2rem;
        border-radius: var(--radius-full);
        border: 2px solid var(--brand-primary);
        background: var(--surface-card);
        color: var(--brand-primary);
        font-weight: 600;
      }

      .topic-btn.active,
      .topic-btn:hover {
        background: var(--brand-primary);
        color: var(--text-on-dark);
      }

      .guide-panel {
        max-width: 760px;
      }

      .guide-panel h3 {
        font-size: 1.3rem;
        margin-bottom: 0.5rem;
      }

      .guide-intro {
        margin-bottom: 1rem;
      }

      .guide-list {
        padding-left: 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.55rem;
        color: var(--text-primary);
      }
    `,
  ],
})
export class ContactComponent {
  readonly config = inject(INSTITUTION_CONFIG_TOKEN);

  readonly topics: readonly ContactTopicGuide[] = [
    {
      id: 'adocao',
      label: 'Adoção',
      heading: 'Interesse em adotar um cão ou gato',
      intro: 'Em geral, vale separar estas informações ao consultar um canal oficial de adoção:',
      tips: [
        'Bairro ou cidade onde mora e tipo de residência (casa ou apartamento).',
        'Condições de segurança do local, como telas em janelas ou portões fechados.',
        'Se já convivem outros animais ou crianças na residência.',
        'Rotina diária disponível para cuidados, passeios e adaptação.',
      ],
    },
    {
      id: 'doacoes',
      label: 'Doações e insumos',
      heading: 'Doação de ração, insumos ou apoio financeiro',
      intro: 'Orientações gerais de segurança antes de se deslocar ou transferir valores:',
      tips: [
        'Liste quais itens pretende doar e confirme se há demanda atual para eles.',
        'Verifique previamente local e horário autorizados antes de levar doações presenciais.',
        'Para contribuições financeiras, confirme sempre a titularidade em canal oficial.',
      ],
    },
    {
      id: 'voluntariado',
      label: 'Voluntariado',
      heading: 'Interesse em atuar como voluntário',
      intro: 'Informações que costumam ser úteis ao consultar oportunidades de voluntariado:',
      tips: [
        'Dias e horários em que possui disponibilidade.',
        'Atividades em que gostaria de colaborar (cuidados, transporte, comunicação ou eventos).',
        'Experiência prévia com cães ou gatos, caso possua.',
      ],
    },
    {
      id: 'geral',
      label: 'Outros assuntos',
      heading: 'Parcerias, imprensa ou dúvidas gerais',
      intro: 'Para tornar a comunicação mais objetiva ao procurar um canal oficial:',
      tips: [
        'Nome completo e organização ou projeto que representa, se aplicável.',
        'Resumo claro da proposta ou dúvida.',
        'Melhor forma e horário para retorno.',
      ],
    },
  ];

  readonly selectedTopicId = signal<ContactTopicId>('adocao');

  readonly activeTopic = computed(
    () => this.topics.find((topic) => topic.id === this.selectedTopicId()) ?? this.topics[0]
  );

  get hasVerifiedChannels(): boolean {
    const c = this.config.channels;
    return Boolean(
      c.email ||
        (c.phoneDisplay && c.phoneHref) ||
        (c.whatsappDisplay && c.whatsappUrl) ||
        c.address ||
        c.socialLinks.length > 0
    );
  }

  selectTopic(id: ContactTopicId): void {
    this.selectedTopicId.set(id);
  }
}
