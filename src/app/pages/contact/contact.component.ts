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
      eyebrow="Atendimento"
      title="Contato"
      subtitle="Consulte o status dos canais oficiais da ABPA Bahia e veja como preparar sua mensagem."
    />

    <section class="section" aria-labelledby="channels-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Canais oficiais</span>
          <h2 id="channels-title">Onde falar com a ABPA Bahia</h2>
          <p>
            Publicamos apenas meios de contato e orientações de visitação verificados diretamente
            com a instituição. Este site não possui formulário com envio automático para servidor.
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
            title="Canais oficiais em confirmação com a diretoria"
            message="Atuação em Salvador – BA. Para evitar direcionamento incorreto ou promessa de resposta inexistente, removemos o formulário simulado, o mapa ilustrativo e os contatos sem confirmação direta. Assim que a diretoria validar e-mail, telefone/WhatsApp, redes sociais e orientações de visitação, eles serão exibidos aqui."
          >
            <div class="status-links">
              <a routerLink="/adocao" class="text-link">Ver guia de adoção responsável</a>
              <a routerLink="/doacoes" class="text-link">Ver orientações de doação</a>
            </div>
          </app-status-notice>
        }
      </div>
    </section>

    <section class="section section-muted" aria-labelledby="prep-title">
      <div class="container">
        <div class="section-heading">
          <span class="eyebrow">Guia de atendimento</span>
          <h2 id="prep-title">O que preparar antes de falar com a equipe</h2>
          <p>
            Selecione o assunto para ver quais informações ajudam a agilizar o atendimento assim que
            os canais oficiais forem publicados.
          </p>
        </div>

        <div class="topic-tabs" role="group" aria-label="Escolher assunto de contato">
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
      intro: 'Ter estes detalhes em mãos facilita a conversa com a equipe de adoção:',
      tips: [
        'Bairro ou cidade onde mora e tipo de residência (casa ou apartamento).',
        'Se há telas de proteção nas janelas (essencial para gatos) ou portões seguros.',
        'Se já convivem outros animais ou crianças na casa.',
        'Rotina diária disponível para cuidados, passeios e período de adaptação.',
      ],
    },
    {
      id: 'doacoes',
      label: 'Doações e insumos',
      heading: 'Entrega de ração, medicamentos ou apoio financeiro',
      intro: 'Combine sempre pelo canal oficial antes de se deslocar ou transferir valores:',
      tips: [
        'Informe quais itens deseja doar (tipo de ração, insumos de limpeza ou medicamentos dentro da validade).',
        'Confirme previamente o local e horário autorizados para entrega presencial.',
        'Para apoio financeiro, confira sempre a titularidade oficial antes de concluir o PIX ou transferência.',
      ],
    },
    {
      id: 'voluntariado',
      label: 'Voluntariado',
      heading: 'Como participar como voluntário',
      intro: 'Compartilhe como você pode contribuir para facilitar a organização das escalas:',
      tips: [
        'Dias e horários em que possui disponibilidade regular.',
        'Área em que prefere ajudar (cuidados presenciais, transporte solidário, fotografia ou apoio em eventos).',
        'Experiência prévia com cães ou gatos, caso possua.',
      ],
    },
    {
      id: 'geral',
      label: 'Outros assuntos',
      heading: 'Parcerias, imprensa ou dúvidas institucionais',
      intro: 'Descreva seu objetivo de forma direta para encaminhamento à diretoria:',
      tips: [
        'Nome completo e organização ou projeto que representa, se aplicável.',
        'Resumo objetivo da proposta ou dúvida.',
        'Melhor canal e horário para retorno pela equipe.',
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
