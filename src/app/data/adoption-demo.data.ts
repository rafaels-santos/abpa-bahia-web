import { AdoptionAnimal } from './institution.config';

/** Synthetic records shown only when the adoption route has ?demo=animais. */
export const ADOPTION_DEMO_ANIMALS: readonly AdoptionAnimal[] = [
  {
    id: 'demo-cao-bento',
    name: 'Bento (exemplo)',
    species: 'Cão',
    sex: 'Macho',
    ageStage: '2 anos (exemplo)',
    size: 'Médio (exemplo)',
    summary: 'Descrição fictícia para testar a apresentação do perfil.',
    imageUrl: null,
    imageAlt: 'Ilustração genérica de cão para demonstração',
    sourceLabel: 'Dados fictícios de demonstração',
    sourceVerified: false,
    available: true,
    verification: {
      sourceUrl: '',
      publishedAt: null,
      checkedAt: '',
      status: 'pending',
      validatedBy: 'Demonstração local do site',
    },
  },
  {
    id: 'demo-gata-nina',
    name: 'Nina (exemplo)',
    species: 'Gato',
    sex: 'Fêmea',
    ageStage: '1 ano (exemplo)',
    size: 'Pequeno (exemplo)',
    summary: 'Descrição fictícia para testar a apresentação do perfil.',
    imageUrl: null,
    imageAlt: 'Ilustração genérica de gato para demonstração',
    sourceLabel: 'Dados fictícios de demonstração',
    sourceVerified: false,
    available: true,
    verification: {
      sourceUrl: '',
      publishedAt: null,
      checkedAt: '',
      status: 'pending',
      validatedBy: 'Demonstração local do site',
    },
  },
];
