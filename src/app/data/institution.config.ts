import { DestroyRef, InjectionToken, WritableSignal } from '@angular/core';

export type AnimalSpecies = 'Cão' | 'Gato';

export type VerificationStatus = 'confirmed' | 'pending' | 'expired' | 'rejected';

export interface VerificationMetadata {
  sourceUrl: string;
  publishedAt: string | null;
  checkedAt: string;
  status: VerificationStatus;
  validatedBy: string;
}

export interface AdoptionAnimal {
  id: string;
  name: string;
  species: AnimalSpecies;
  sex: 'Macho' | 'Fêmea';
  ageStage: string;
  size?: string | null;
  summary?: string | null;
  imageUrl: string | null;
  imageAlt: string;
  sourceLabel?: string;
  nextReviewAt?: string;
  sourceVerified: boolean;
  available?: boolean;
  verification: VerificationMetadata;
}

export interface FactItem {
  id: string;
  title: string;
  summary: string;
  verification: VerificationMetadata;
}

export interface ActionItem {
  id: string;
  title: string;
  summary: string;
  publicLocation: string | null;
  distinctFromShelter: boolean;
  verification: VerificationMetadata;
}

export interface EventItem {
  id: string;
  title: string;
  dateLabel: string;
  startsAt: string;
  endsAt: string | null;
  publicLocation: string | null;
  distinctFromShelter: boolean;
  summary: string;
  verification: VerificationMetadata;
}

export type GalleryCategory =
  | 'shelter-routine'
  | 'fairs-events'
  | 'available-animals'
  | 'actions';

export interface GalleryMediaItem {
  id: string;
  category: GalleryCategory;
  title: string;
  caption: string;
  imageUrl: string;
  imageAlt: string;
  width: number;
  height: number;
  reusableConsent: boolean;
  consentReference: string | null;
  relatedAnimalId?: string;
  relatedEventId?: string;
  relatedActionId?: string;
  verification: VerificationMetadata;
}

export interface VerifiedSocialLink {
  label: string;
  url: string;
  handle?: string;
}

export interface VerifiedChannels {
  email: string | null;
  phoneDisplay: string | null;
  phoneHref: string | null;
  whatsappDisplay: string | null;
  whatsappUrl: string | null;
  socialLinks: readonly VerifiedSocialLink[];
}

export interface VerifiedDonationConfig {
  pixKey: string | null;
  pixSourceUrl: string | null;
  pixKeyType: string | null;
  accountHolder: string | null;
  cnpj: string | null;
  bankName: string | null;
  branch: string | null;
  accountNumber: string | null;
  internationalCode: string | null;
  recurringSupportUrl: string | null;
  recurringSupportLabel: string | null;
}

export interface AnalyticsPolicy {
  enabled: boolean;
  reason: string;
}

export interface InstitutionConfig {
  shortName: string;
  fullName: string;
  region: string;
  channels: VerifiedChannels;
  donation: VerifiedDonationConfig;
  facts: readonly FactItem[];
  actions: readonly ActionItem[];
  events: readonly EventItem[];
  adoptionAnimals: readonly AdoptionAnimal[];
  galleryMedia: readonly GalleryMediaItem[];
  analytics: AnalyticsPolicy;
}

export function isSafePublicUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isLocalApprovedAsset(path: string): boolean {
  const trimmed = path.trim();
  return /^\/?assets\/[a-zA-Z0-9/_\-.]+$/.test(trimmed) && !trimmed.includes('..');
}

export function isConfirmedVerification(verification: VerificationMetadata | undefined): boolean {
  if (!verification) {
    return false;
  }
  return (
    verification.status === 'confirmed' &&
    isSafePublicUrl(verification.sourceUrl) &&
    verification.checkedAt.trim().length > 0 &&
    verification.validatedBy.trim().length > 0
  );
}

export function getConfirmedFacts(config: InstitutionConfig): readonly FactItem[] {
  return config.facts.filter((item) => isConfirmedVerification(item.verification));
}

export function getConfirmedActions(config: InstitutionConfig): readonly ActionItem[] {
  return config.actions
    .filter((item) => isConfirmedVerification(item.verification))
    .map((item) => ({
      ...item,
      publicLocation: item.distinctFromShelter ? item.publicLocation : null,
    }));
}

export function getActiveEvents(
  config: InstitutionConfig,
  now: Date = new Date()
): readonly EventItem[] {
  const nowMs = now.getTime();
  return config.events.filter((event) => {
    if (!isConfirmedVerification(event.verification)) {
      return false;
    }
    if (!event.distinctFromShelter || !event.publicLocation?.trim()) {
      return false;
    }
    const startMs = Date.parse(event.startsAt);
    if (Number.isNaN(startMs)) {
      return false;
    }
    const endMs = event.endsAt ? Date.parse(event.endsAt) : startMs;
    if (Number.isNaN(endMs)) {
      return false;
    }
    return endMs > nowMs;
  });
}

export function isAnimalReviewExpired(animal: AdoptionAnimal, nowMs: number): boolean {
  const reviewAt = animal.nextReviewAt?.trim();
  if (!reviewAt) {
    return false;
  }
  const isoValue = /^\d{4}-\d{2}-\d{2}$/.test(reviewAt)
    ? `${reviewAt}T23:59:59-03:00`
    : reviewAt;
  const deadlineMs = Date.parse(isoValue);
  if (Number.isNaN(deadlineMs)) {
    return true;
  }
  return deadlineMs <= nowMs;
}

const MAX_TIMEOUT_MS = 2_147_483_647;

function parseReviewDeadlineMs(reviewAt: string | undefined): number | null {
  const trimmed = reviewAt?.trim();
  if (!trimmed) {
    return null;
  }
  const isoValue = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? `${trimmed}T23:59:59-03:00`
    : trimmed;
  const parsed = Date.parse(isoValue);
  return Number.isNaN(parsed) ? null : parsed;
}

export function getNextExpirationMs(config: InstitutionConfig, nowMs: number): number | null {
  let earliest: number | null = null;
  const consider = (candidateMs: number | null) => {
    if (candidateMs === null || candidateMs <= nowMs) {
      return;
    }
    if (earliest === null || candidateMs < earliest) {
      earliest = candidateMs;
    }
  };

  for (const event of config.events) {
    if (!isConfirmedVerification(event.verification)) {
      continue;
    }
    const endRaw = event.endsAt ?? event.startsAt;
    const endMs = Date.parse(endRaw);
    if (!Number.isNaN(endMs)) {
      consider(endMs);
    }
  }

  for (const animal of config.adoptionAnimals) {
    if (!animal.sourceVerified || animal.available === false || !isConfirmedVerification(animal.verification)) {
      continue;
    }
    consider(parseReviewDeadlineMs(animal.nextReviewAt));
  }

  return earliest;
}

export function scheduleExpirationRefresh(
  config: InstitutionConfig,
  now: WritableSignal<Date>,
  destroyRef: DestroyRef
): void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const scheduleNext = () => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    const currentMs = Date.now();
    const nextMs = getNextExpirationMs(config, currentMs);
    if (nextMs === null) {
      return;
    }
    const delay = nextMs - currentMs;
    if (delay > 0 && delay <= MAX_TIMEOUT_MS) {
      timeoutId = setTimeout(() => {
        now.set(new Date());
        scheduleNext();
      }, delay);
    }
  };

  scheduleNext();
  const intervalId = setInterval(() => {
    now.set(new Date());
    scheduleNext();
  }, 30_000);

  destroyRef.onDestroy(() => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    clearInterval(intervalId);
  });
}

export function getAvailableAnimals(
  config: InstitutionConfig,
  now: Date = new Date()
): readonly AdoptionAnimal[] {
  const nowMs = now.getTime();
  return config.adoptionAnimals.filter((animal) => {
    if (!animal.sourceVerified || animal.available === false) {
      return false;
    }
    if (!isConfirmedVerification(animal.verification)) {
      return false;
    }
    if (isAnimalReviewExpired(animal, nowMs)) {
      return false;
    }
    if (animal.imageUrl !== null && (!isLocalApprovedAsset(animal.imageUrl) || !animal.imageAlt.trim())) {
      return false;
    }
    return true;
  });
}

export function getAuthorizedGalleryMedia(
  config: InstitutionConfig,
  category?: GalleryCategory,
  now: Date = new Date()
): readonly GalleryMediaItem[] {
  const availableAnimalIds = new Set(getAvailableAnimals(config, now).map((animal) => animal.id));
  const activeEventIds = new Set(getActiveEvents(config, now).map((event) => event.id));

  return config.galleryMedia.filter((item) => {
    if (category && item.category !== category) {
      return false;
    }
    if (!isConfirmedVerification(item.verification)) {
      return false;
    }
    if (!item.reusableConsent || !item.consentReference?.trim()) {
      return false;
    }
    if (!isLocalApprovedAsset(item.imageUrl) || !item.imageAlt.trim()) {
      return false;
    }
    if (
      item.category === 'available-animals' &&
      (!item.relatedAnimalId || !availableAnimalIds.has(item.relatedAnimalId))
    ) {
      return false;
    }
    if (
      item.category === 'fairs-events' &&
      item.relatedEventId &&
      !activeEventIds.has(item.relatedEventId)
    ) {
      return false;
    }
    return item.width > 0 && item.height > 0;
  });
}

/**
 * Configuração institucional centralizada.
 *
 * Política de veracidade e privacidade:
 * - Preencher apenas dados, canais, eventos, imagens e perfis de animais com fonte
 *   e autorização formalmente confirmadas pela diretoria da ABPA Bahia.
 * - O endereço do abrigo nunca deve ser modelado ou publicado neste site.
 * - Campos nulos ou listas vazias ativam automaticamente estados honestos na interface.
 */
export const INSTITUTION_CONFIG: InstitutionConfig = {
  shortName: 'ABPA Bahia',
  fullName: 'Associação Brasileira Protetora dos Animais – Seção Bahia',
  region: 'Salvador – BA',
  channels: {
    email: null,
    phoneDisplay: null,
    phoneHref: null,
    whatsappDisplay: null,
    whatsappUrl: null,
    socialLinks: [
      {
        label: 'Instagram oficial',
        url: 'https://www.instagram.com/abpabahia/',
        handle: '@abpabahia',
      },
    ],
  },
  donation: {
    pixKey: 'dindodinda@abpabahia.org.br',
    pixSourceUrl: 'https://www.instagram.com/abpabahia/p/Dap0v70DMrn/',
    pixKeyType: null,
    accountHolder: null,
    cnpj: null,
    bankName: null,
    branch: null,
    accountNumber: null,
    internationalCode: null,
    recurringSupportUrl: 'https://apoia.se/abpa',
    recurringSupportLabel: 'Apoia.se — Campanha contínua ABPA Bahia',
  },
  facts: [
    {
      id: 'fact-abrigo-sao-francisco',
      title: 'Mantenedora do Abrigo São Francisco de Assis',
      summary:
        'Mantém o Abrigo São Francisco de Assis como refúgio de resgate e reabilitação, com endereço preservado e sem visitas espontâneas.',
      verification: {
        sourceUrl: 'https://apoia.se/abpa',
        publishedAt: null,
        checkedAt: '2026-11-30',
        status: 'confirmed',
        validatedBy: 'CMO',
      },
    },
    {
      id: 'fact-organizacao-comunitaria',
      title: 'Organização sem fins lucrativos e sem repasse governamental contínuo',
      summary:
        'Mantida por contribuições de apoiadores e eventos parceiros, sem dotação governamental contínua.',
      verification: {
        sourceUrl: 'https://apoia.se/abpa',
        publishedAt: null,
        checkedAt: '2026-11-30',
        status: 'confirmed',
        validatedBy: 'CMO',
      },
    },
  ],
  actions: [],
  events: [
    {
      id: 'evt-cobasi-2026-12-05',
      title: 'Feira de Adoção — Cobasi Salvador Shopping',
      dateLabel: '05/12/2026 (Sábado), 10h às 13h',
      startsAt: '2026-12-05T10:00:00-03:00',
      endsAt: '2026-12-05T13:00:00-03:00',
      publicLocation: 'Cobasi — Salvador Shopping',
      distinctFromShelter: true,
      summary:
        'Feira presencial de adoção em local público parceiro, divulgada no Instagram oficial da ABPA Bahia.',
      verification: {
        sourceUrl: 'https://www.instagram.com/p/DgBJVb5BqZ-/',
        publishedAt: '2026-11-21',
        checkedAt: '2026-11-30',
        status: 'confirmed',
        validatedBy: 'CMO',
      },
    },
    {
      id: 'evt-cobasi-2026-12-12',
      title: 'Feira de Adoção — Cobasi Salvador Shopping (somente cães)',
      dateLabel: '12/12/2026 (Sábado), 10h às 13h',
      startsAt: '2026-12-12T10:00:00-03:00',
      endsAt: '2026-12-12T13:00:00-03:00',
      publicLocation: 'Cobasi — Salvador Shopping',
      distinctFromShelter: true,
      summary:
        'Feira presencial de adoção exclusiva para cães em local público parceiro, divulgada no Instagram oficial da ABPA Bahia.',
      verification: {
        sourceUrl: 'https://www.instagram.com/abpabahia/p/DgyE5qNBoGZ/',
        publishedAt: '2026-12-10',
        checkedAt: '2026-12-11',
        status: 'confirmed',
        validatedBy: 'BOSS',
      },
    },
  ],
  adoptionAnimals: [
    {
      id: 'martha',
      name: 'Martha',
      species: 'Cão',
      sex: 'Fêmea',
      ageStage: '7 meses',
      size: null,
      summary: null,
      imageUrl: '/assets/adoption/martha.jpg',
      imageAlt: 'Martha, cadela disponível para adoção',
      sourceLabel: 'Ver publicação oficial no Instagram',
      sourceVerified: true,
      available: true,
      verification: {
        sourceUrl: 'https://www.instagram.com/abpabahia/p/DgyE5qNBoGZ/',
        publishedAt: '2026-12-10',
        checkedAt: '2026-12-11',
        status: 'confirmed',
        validatedBy: 'BOSS',
      },
    },
    {
      id: 'xote',
      name: 'Xote',
      species: 'Cão',
      sex: 'Macho',
      ageStage: '7 meses',
      size: null,
      summary: null,
      imageUrl: '/assets/adoption/xote.jpg',
      imageAlt: 'Xote, cão disponível para adoção',
      sourceLabel: 'Ver publicação oficial no Instagram',
      sourceVerified: true,
      available: true,
      verification: {
        sourceUrl: 'https://www.instagram.com/abpabahia/p/DgyE5qNBoGZ/',
        publishedAt: '2026-12-10',
        checkedAt: '2026-12-11',
        status: 'confirmed',
        validatedBy: 'BOSS',
      },
    },
    {
      id: 'cravo',
      name: 'Cravo',
      species: 'Cão',
      sex: 'Macho',
      ageStage: '5 meses',
      size: null,
      summary: null,
      imageUrl: '/assets/adoption/cravo.jpg',
      imageAlt: 'Cravo, cão disponível para adoção',
      sourceLabel: 'Ver publicação oficial no Instagram',
      sourceVerified: true,
      available: true,
      verification: {
        sourceUrl: 'https://www.instagram.com/abpabahia/p/DgyE5qNBoGZ/',
        publishedAt: '2026-12-10',
        checkedAt: '2026-12-11',
        status: 'confirmed',
        validatedBy: 'BOSS',
      },
    },
    {
      id: 'margarida',
      name: 'Margarida',
      species: 'Cão',
      sex: 'Fêmea',
      ageStage: '5 meses',
      size: null,
      summary: null,
      imageUrl: '/assets/adoption/margarida.jpg',
      imageAlt: 'Margarida, cadela disponível para adoção',
      sourceLabel: 'Ver publicação oficial no Instagram',
      sourceVerified: true,
      available: true,
      verification: {
        sourceUrl: 'https://www.instagram.com/abpabahia/p/DgyE5qNBoGZ/',
        publishedAt: '2026-12-10',
        checkedAt: '2026-12-11',
        status: 'confirmed',
        validatedBy: 'BOSS',
      },
    },
    {
      id: 'baiao',
      name: 'Baião',
      species: 'Cão',
      sex: 'Macho',
      ageStage: '7 meses',
      size: null,
      summary: null,
      imageUrl: '/assets/adoption/baiao.jpg',
      imageAlt: 'Baião, cão disponível para adoção',
      sourceLabel: 'Ver publicação oficial no Instagram',
      sourceVerified: true,
      available: true,
      verification: {
        sourceUrl: 'https://www.instagram.com/abpabahia/p/DgyE5qNBoGZ/',
        publishedAt: '2026-12-10',
        checkedAt: '2026-12-11',
        status: 'confirmed',
        validatedBy: 'BOSS',
      },
    },
    {
      id: 'dandara',
      name: 'Dandara',
      species: 'Cão',
      sex: 'Fêmea',
      ageStage: '7 meses',
      size: null,
      summary: null,
      imageUrl: '/assets/adoption/dandara.jpg',
      imageAlt: 'Dandara, cadela disponível para adoção',
      sourceLabel: 'Ver publicação oficial no Instagram',
      sourceVerified: true,
      available: true,
      verification: {
        sourceUrl: 'https://www.instagram.com/abpabahia/p/DgyE5qNBoGZ/',
        publishedAt: '2026-12-10',
        checkedAt: '2026-12-11',
        status: 'confirmed',
        validatedBy: 'BOSS',
      },
    },
  ],
  galleryMedia: [],
  analytics: {
    enabled: false,
    reason:
      'Medição de cliques e conclusão não ativada: o projeto não possui infraestrutura de analytics nem fluxo de consentimento (LGPD) configurados.',
  },
};

export const INSTITUTION_CONFIG_TOKEN = new InjectionToken<InstitutionConfig>(
  'INSTITUTION_CONFIG',
  {
    providedIn: 'root',
    factory: () => INSTITUTION_CONFIG,
  }
);
