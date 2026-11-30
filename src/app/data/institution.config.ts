import { InjectionToken } from '@angular/core';

export type AnimalSpecies = 'Cão' | 'Gato';

export interface AdoptionAnimal {
  id: string;
  name: string;
  species: AnimalSpecies;
  sex: 'Macho' | 'Fêmea';
  ageStage: string;
  size: string;
  summary: string;
  imageUrl: string;
  imageAlt: string;
  sourceVerified: true;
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
  address: string | null;
  visitingNotes: string | null;
  socialLinks: readonly VerifiedSocialLink[];
}

export interface VerifiedDonationConfig {
  pixKey: string | null;
  pixKeyType: string | null;
  accountHolder: string | null;
  cnpj: string | null;
  bankName: string | null;
  branch: string | null;
  accountNumber: string | null;
  internationalCode: string | null;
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
  adoptionAnimals: readonly AdoptionAnimal[];
  analytics: AnalyticsPolicy;
}

/**
 * Configuração institucional centralizada.
 *
 * Política de veracidade:
 * Preencher apenas dados, canais, imagens e perfis de animais com fonte
 * e autorização formalmente confirmadas pela diretoria da ABPA Bahia.
 * Campos nulos ou listas vazias ativam automaticamente estados honestos na interface.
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
    address: null,
    visitingNotes: null,
    socialLinks: [],
  },
  donation: {
    pixKey: null,
    pixKeyType: null,
    accountHolder: null,
    cnpj: null,
    bankName: null,
    branch: null,
    accountNumber: null,
    internationalCode: null,
  },
  adoptionAnimals: [],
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
