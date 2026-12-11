import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import {
  AdoptionAnimal,
  AnimalSpecies,
  getAvailableAnimals,
  INSTITUTION_CONFIG_TOKEN,
  isSafePublicUrl,
} from '../../data/institution.config';
import { ADOPTION_DEMO_ANIMALS } from '../../data/adoption-demo.data';

@Component({
  selector: 'app-animal-profile',
  imports: [RouterLink],
  template: `
    @if (animal(); as profile) {
      <section class="section profile-section" aria-labelledby="animal-name">
        <div class="container profile-layout">
          <div class="media-column">
            <figure class="profile-photo">
              @if (profile.imageUrl) {
                <img [src]="profile.imageUrl" [alt]="profile.imageAlt" />
                <figcaption>Foto oficial divulgada pela ABPA Bahia no Instagram</figcaption>
              } @else {
                <img
                  class="animal-placeholder"
                  [src]="placeholderUrl(profile.species)"
                  [alt]="placeholderAlt(profile.species)"
                />
                <figcaption>Ilustração substituta enquanto não há foto autorizada</figcaption>
              }
            </figure>

            <div class="media-slots" aria-label="Espaços para fotos e vídeos autorizados">
              <div class="media-slot">
                <span class="media-icon" aria-hidden="true">＋</span>
                <span>Espaço para fotos</span>
              </div>
              <div class="media-slot video-slot">
                <span class="media-icon" aria-hidden="true">▶</span>
                <span>Espaço para vídeo</span>
              </div>
            </div>
            <p class="media-note">
              Fotos e vídeos serão exibidos quando estiverem disponíveis e autorizados para
              publicação.
            </p>
          </div>

          <div class="profile-details">
            @if (demoMode()) {
              <a routerLink="/adocao" [queryParams]="{ demo: 'animais' }" class="demo-back-link">
                ← Voltar aos exemplos
              </a>
            }
            <div class="profile-eyebrow">
              {{ demoMode() ? 'Demonstração fictícia' : animalLabel(profile) + ' · Perfil individual' }}
            </div>
            <h1 id="animal-name">{{ profile.name }}</h1>
            <p class="availability" role="status">
              @if (demoMode()) {
                Dados fictícios para testar a tela. Este animal não representa uma oferta real de adoção.
              } @else {
                Disponibilidade confirmada em {{ profile.verification.checkedAt }}. Ela pode mudar;
                confirme com a ABPA antes de seguir.
              }
            </p>

            <dl class="facts">
              <div>
                <dt>Espécie</dt>
                <dd>{{ profile.species }}</dd>
              </div>
              <div>
                <dt>Sexo</dt>
                <dd>{{ profile.sex }}</dd>
              </div>
              <div>
                <dt>Idade</dt>
                <dd>{{ profile.ageStage }}</dd>
              </div>
              @if (profile.size) {
                <div>
                  <dt>Porte</dt>
                  <dd>{{ profile.size }}</dd>
                </div>
              }
            </dl>

            <section class="about-animal" aria-labelledby="about-animal-title">
              <h2 id="about-animal-title">Sobre {{ profile.name }}</h2>
              <p>
                {{ profile.summary || 'A equipe da ABPA pode compartilhar mais informações sobre personalidade, saúde e convivência ao conversar com você.' }}
              </p>
            </section>

            @if (!demoMode() && isSafeUrl(profile.verification.sourceUrl)) {
              <p class="source-link">
                <a [href]="profile.verification.sourceUrl" target="_blank" rel="noopener noreferrer">
                  {{ profile.sourceLabel ?? 'Consultar publicação oficial' }}
                </a>
              </p>
            }

            <section class="adoption-contact" aria-labelledby="adoption-contact-title">
              <h2 id="adoption-contact-title">Tem interesse em adotar?</h2>
              <p>
                @if (demoMode()) {
                  Exemplo de mensagem gerado para testar o fluxo; nenhum contato será iniciado.
                } @else {
                  A mensagem abaixo é uma sugestão. Copie e cole no Direct para iniciar a conversa
                  com a ABPA.
                }
              </p>
              <blockquote>{{ adoptionMessage() }}</blockquote>
              <div class="contact-actions">
                @if (demoMode()) {
                  <button type="button" class="btn btn-accent direct-link" disabled>
                    Quero adotar {{ article(profile.sex) }} {{ profile.name }}
                  </button>
                } @else {
                  <a
                    class="btn btn-accent direct-link"
                    [href]="directUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-describedby="direct-note"
                  >
                    Quero adotar {{ article(profile.sex) }} {{ profile.name }}
                    <span aria-hidden="true">↗</span>
                  </a>
                }
                <button type="button" class="btn btn-outline copy-message" (click)="copyMessage()">
                  {{ demoMode() ? 'Copiar mensagem de exemplo' : 'Copiar mensagem' }}
                </button>
              </div>
              <p class="copy-status" aria-live="polite">{{ copyStatus() }}</p>
              <p id="direct-note" class="direct-note">
                @if (demoMode()) {
                  Botão de contato desativado nesta demonstração para evitar mensagem sobre um animal fictício.
                } @else {
                  Abre o Direct do Instagram da ABPA em nova aba. O Instagram pode solicitar login. O
                  site não envia a mensagem automaticamente; talvez seja necessário colar o texto no
                  Direct.
                }
              </p>
            </section>
          </div>
        </div>
      </section>
    } @else {
      <section class="section" aria-labelledby="unavailable-title">
        <div class="container unavailable">
          <span class="eyebrow">Adoção responsável</span>
          <h1 id="unavailable-title">Este perfil não está disponível</h1>
          <p>
            O animal pode ter sido adotado ou o perfil pode estar em revisão. Consulte a seleção
            atual e confirme a disponibilidade pelos canais oficiais.
          </p>
          <div class="unavailable-actions">
            <a routerLink="/adocao" class="btn btn-primary">Voltar aos animais</a>
            <a routerLink="/contato" class="btn btn-outline">Ver canais oficiais</a>
          </div>
        </div>
      </section>
    }
  `,
  styles: [
    `
      .profile-layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: clamp(1.5rem, 4vw, 3.5rem);
        align-items: start;
      }

      .profile-photo {
        position: relative;
        aspect-ratio: 1 / 0.92;
        display: grid;
        place-items: center;
        overflow: hidden;
        margin: 0;
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-lg);
        background: var(--surface-warm);
      }

      .profile-photo img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 30%;
      }

      .profile-photo img.animal-placeholder {
        object-fit: contain;
        padding: 1.2rem;
      }

      .profile-photo figcaption {
        position: absolute;
        inset: auto 0 0;
        padding: 0.55rem 0.8rem;
        background: rgb(26 23 20 / 78%);
        color: #fff;
        font-size: 0.82rem;
      }

      .media-slots {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.8rem;
        margin-top: 0.8rem;
      }

      .media-slot {
        min-height: 92px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.3rem;
        border: 1px dashed var(--border-strong);
        border-radius: var(--radius-md);
        color: var(--text-secondary);
        background: var(--surface-card);
        font-size: 0.88rem;
        text-align: center;
      }

      .media-icon {
        color: var(--brand-primary);
        font-size: 1.35rem;
        font-weight: 800;
      }

      .media-note,
      .direct-note {
        color: var(--text-secondary);
        font-size: 0.86rem;
      }

      .profile-eyebrow {
        color: var(--brand-primary);
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        font-size: 0.78rem;
      }

      .demo-back-link {
        display: inline-block;
        margin-bottom: 0.65rem;
        color: var(--text-secondary);
        text-underline-offset: 3px;
      }

      .profile-details h1 {
        margin: 0.45rem 0 1rem;
        font-family: var(--font-heading);
        font-size: clamp(2.6rem, 6vw, 4.2rem);
        line-height: 1.02;
        letter-spacing: -0.04em;
      }

      .availability {
        padding: 0.85rem 1rem;
        border-left: 4px solid var(--status-success-border, #9ccba8);
        border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
        background: var(--status-success-bg, #eaf5ec);
        color: var(--status-success-text, #174d28);
        font-size: 0.9rem;
      }

      .facts {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.7rem;
        margin: 1.3rem 0;
      }

      .facts div {
        padding: 0.8rem 0.9rem;
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-sm);
        background: var(--surface-card);
      }

      .facts dt {
        color: var(--text-secondary);
        font-size: 0.76rem;
        font-weight: 700;
        text-transform: uppercase;
      }

      .facts dd {
        margin: 0.2rem 0 0;
        color: var(--text-primary);
        font-weight: 700;
      }

      .about-animal h2,
      .adoption-contact h2 {
        margin-bottom: 0.45rem;
        font-family: var(--font-heading);
        font-size: 1.3rem;
      }

      .source-link a {
        color: var(--brand-primary);
        font-weight: 700;
        text-underline-offset: 3px;
      }

      .adoption-contact {
        margin-top: 1.6rem;
        padding: 1.15rem;
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-md);
        background: var(--surface-card);
      }

      .adoption-contact blockquote {
        margin: 0.85rem 0;
        padding: 0.9rem 1rem;
        border-left: 3px solid var(--brand-yellow);
        background: var(--surface-warm);
        color: var(--text-primary);
      }

      .contact-actions,
      .unavailable-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.7rem;
      }

      .direct-link,
      .copy-message {
        min-height: 48px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.4rem;
        text-align: center;
      }

      .copy-status {
        min-height: 1.4em;
        margin: 0.4rem 0 0;
        color: var(--text-secondary);
        font-size: 0.84rem;
      }

      .unavailable {
        max-width: 760px;
      }

      .unavailable h1 {
        margin: 0.5rem 0;
        font-family: var(--font-heading);
        font-size: clamp(2rem, 5vw, 3rem);
      }

      .unavailable-actions {
        margin-top: 1rem;
      }

      @media (max-width: 760px) {
        .profile-layout {
          grid-template-columns: 1fr;
        }

        .profile-photo {
          max-height: 460px;
        }
      }

      @media (max-width: 480px) {
        .contact-actions {
          flex-direction: column;
        }

        .contact-actions .btn {
          width: 100%;
        }
      }
    `,
  ],
})
export class AnimalProfileComponent {
  private readonly config = inject(INSTITUTION_CONFIG_TOKEN);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly now = signal(new Date());
  readonly demoMode = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('demo') === 'animais')),
    { initialValue: this.route.snapshot.queryParamMap.get('demo') === 'animais' }
  );
  private readonly animalId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: this.route.snapshot.paramMap.get('id') }
  );
  private copyRequestVersion = 0;
  readonly copyStatus = signal('');
  readonly animal = computed<AdoptionAnimal | null>(() => {
    const id = this.animalId();
    if (!id) {
      return null;
    }
    const animals = this.demoMode()
      ? ADOPTION_DEMO_ANIMALS
      : getAvailableAnimals(this.config, this.now());
    return animals.find((item) => item.id === id) ?? null;
  });
  readonly adoptionMessage = computed(() => {
    const item = this.animal();
    if (!item) {
      return '';
    }
    const phrase = this.animalLabel(item);
    const pronoun = item.sex === 'Fêmea' ? 'adotá-la' : 'adotá-lo';
    return `Olá! Gostaria de saber mais informações sobre ${phrase} ${item.name}. Tenho interesse em ${pronoun}.`;
  });
  readonly directUrl = 'https://ig.me/m/abpabahia';

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.copyRequestVersion++;
      this.copyStatus.set('');
    });
    const timerId = setInterval(() => this.now.set(new Date()), 30_000);
    this.destroyRef.onDestroy(() => clearInterval(timerId));
  }

  animalLabel(item: AdoptionAnimal): string {
    if (item.species === 'Cão') {
      return item.sex === 'Fêmea' ? 'a cadela' : 'o cão';
    }
    return item.sex === 'Fêmea' ? 'a gata' : 'o gato';
  }

  article(sex: AdoptionAnimal['sex']): string {
    return sex === 'Fêmea' ? 'a' : 'o';
  }

  placeholderUrl(species: AnimalSpecies): string {
    return species === 'Gato'
      ? '/assets/adoption/cat-placeholder.png'
      : '/assets/adoption/dog-placeholder.png';
  }

  placeholderAlt(species: AnimalSpecies): string {
    return species === 'Gato'
      ? 'Ilustração acolhedora de gato usada como imagem provisória'
      : 'Ilustração acolhedora de cão usada como imagem provisória';
  }

  isSafeUrl(url: string): boolean {
    return isSafePublicUrl(url);
  }

  async copyMessage(): Promise<void> {
    const requestVersion = ++this.copyRequestVersion;
    const startedAnimalId = this.animalId();
    const message = this.adoptionMessage();
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      this.copyStatus.set('Selecione e copie a mensagem acima para colar no Direct.');
      return;
    }
    try {
      await navigator.clipboard.writeText(message);
      if (requestVersion !== this.copyRequestVersion || startedAnimalId !== this.animalId()) {
        return;
      }
      this.copyStatus.set('Mensagem copiada. Abra o Direct e cole o texto para iniciar a conversa.');
    } catch {
      if (requestVersion !== this.copyRequestVersion || startedAnimalId !== this.animalId()) {
        return;
      }
      this.copyStatus.set('Não foi possível copiar automaticamente. Selecione e copie a mensagem acima.');
    }
  }
}
