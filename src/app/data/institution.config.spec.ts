import {
  getActiveEvents,
  getAuthorizedGalleryMedia,
  getAvailableAnimals,
  getConfirmedActions,
  getConfirmedFacts,
  INSTITUTION_CONFIG,
  InstitutionConfig,
} from './institution.config';

describe('INSTITUTION_CONFIG', () => {
  it('keeps unverified institutional data and shelter address fields absent by default while exposing CMO-verified facts, events, Instagram, and Apoia.se', () => {
    expect(INSTITUTION_CONFIG.analytics.enabled).toBe(false);
    expect(INSTITUTION_CONFIG.donation.pixKey).toBe('dindodinda@abpabahia.org.br');
    expect(INSTITUTION_CONFIG.donation.pixSourceUrl).toBe(
      'https://www.instagram.com/abpabahia/p/Dap0v70DMrn/'
    );
    expect(INSTITUTION_CONFIG.donation.pixKeyType).toBeNull();
    expect(INSTITUTION_CONFIG.donation.accountHolder).toBeNull();
    expect(INSTITUTION_CONFIG.donation.recurringSupportUrl).toBe('https://apoia.se/abpa');
    expect(INSTITUTION_CONFIG.channels.email).toBeNull();
    expect(INSTITUTION_CONFIG.channels.socialLinks).toEqual([
      {
        label: 'Instagram oficial',
        url: 'https://www.instagram.com/abpabahia/',
        handle: '@abpabahia',
      },
    ]);
    expect('address' in INSTITUTION_CONFIG.channels).toBe(false);
    expect('visitingNotes' in INSTITUTION_CONFIG.channels).toBe(false);
    expect(INSTITUTION_CONFIG.facts.length).toBe(2);
    expect(INSTITUTION_CONFIG.actions).toEqual([]);
    expect(INSTITUTION_CONFIG.events.length).toBe(2);
    expect(INSTITUTION_CONFIG.events[1].id).toBe('evt-cobasi-2026-12-12');
    expect(INSTITUTION_CONFIG.events[1].publicLocation).toBe('Cobasi — Salvador Shopping');
    expect(INSTITUTION_CONFIG.adoptionAnimals.map((a) => a.name)).toEqual([
      'Martha',
      'Xote',
      'Cravo',
      'Margarida',
      'Baião',
      'Dandara',
    ]);
    expect(INSTITUTION_CONFIG.adoptionAnimals.every((a) => a.species === 'Cão')).toBe(true);
    expect(INSTITUTION_CONFIG.adoptionAnimals.map((a) => a.imageUrl)).toEqual([
      '/assets/adoption/martha.jpg',
      '/assets/adoption/xote.jpg',
      '/assets/adoption/cravo.jpg',
      '/assets/adoption/margarida.jpg',
      '/assets/adoption/baiao.jpg',
      '/assets/adoption/dandara.jpg',
    ]);
    expect(
      INSTITUTION_CONFIG.adoptionAnimals.every(
        (a) => a.imageAlt.includes(a.name) && /cão|cadela/i.test(a.imageAlt)
      )
    ).toBe(true);
    expect(
      getAvailableAnimals(INSTITUTION_CONFIG, new Date('2026-12-11T15:00:00-03:00')).length
    ).toBe(6);
    expect(
      getAvailableAnimals(INSTITUTION_CONFIG, new Date('2026-12-12T13:00:00-03:00')).length
    ).toBe(6);
    expect(
      getActiveEvents(INSTITUTION_CONFIG, new Date('2026-12-12T12:59:59.999-03:00')).map((e) => e.id)
    ).toEqual(['evt-cobasi-2026-12-12']);
    expect(
      getActiveEvents(INSTITUTION_CONFIG, new Date('2026-12-12T13:00:00.000-03:00'))
    ).toEqual([]);
    expect(INSTITUTION_CONFIG.galleryMedia).toEqual([]);
  });

  it('filters out unconfirmed facts, expired events, ambiguous locations, unavailable animals, and unconsented or hotlinked media', () => {
    const now = new Date('2026-11-30T12:00:00Z');
    const sample: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      facts: [
        {
          id: 'fact-ok',
          title: 'Fato confirmado',
          summary: 'Publicado com fonte verificada.',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'fact-pending',
          title: 'Fato sem validação',
          summary: 'Não deve aparecer.',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: null,
            checkedAt: '2026-11-30',
            status: 'pending',
            validatedBy: 'CMO',
          },
        },
      ],
      actions: [
        {
          id: 'act-ambiguous',
          title: 'Ação com local ambíguo',
          summary: 'Local não distinto do abrigo deve ser omitido.',
          publicLocation: 'SYNTHETIC_SHELTER_ADDRESS_MARKER',
          distinctFromShelter: false,
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-28',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
      ],
      events: [
        {
          id: 'evt-active',
          title: 'Feirinha Pública',
          dateLabel: '05/12/2026, 09h às 14h',
          startsAt: '2026-12-05T09:00:00-03:00',
          endsAt: '2026-12-05T14:00:00-03:00',
          publicLocation: 'Parque Público da Cidade — Salvador',
          distinctFromShelter: true,
          summary: 'Evento público confirmado.',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'evt-expired',
          title: 'Feirinha Passada',
          dateLabel: '10/11/2026',
          startsAt: '2026-11-10T09:00:00-03:00',
          endsAt: '2026-11-10T14:00:00-03:00',
          publicLocation: 'Praça Pública',
          distinctFromShelter: true,
          summary: 'Expirado.',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-05',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'evt-ambiguous',
          title: 'Evento sem distinção do abrigo',
          dateLabel: '12/12/2026',
          startsAt: '2026-12-12T09:00:00-03:00',
          endsAt: null,
          publicLocation: 'SYNTHETIC_SHELTER_ADDRESS_MARKER',
          distinctFromShelter: false,
          summary: 'Deve ser bloqueado.',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
      ],
      adoptionAnimals: [
        {
          id: 'ani-1',
          name: 'Mel',
          species: 'Cão',
          sex: 'Fêmea',
          ageStage: 'Adulta',
          size: 'Médio',
          summary: 'Dócil.',
          imageUrl: 'assets/images/mel.jpg',
          imageAlt: 'Cadela Mel',
          sourceVerified: true,
          available: true,
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'ani-2',
          name: 'Thor',
          species: 'Cão',
          sex: 'Macho',
          ageStage: 'Jovem',
          size: 'Grande',
          summary: 'Indisponível.',
          imageUrl: 'assets/images/thor.jpg',
          imageAlt: 'Cão Thor',
          sourceVerified: true,
          available: false,
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'ani-expired-review',
          name: 'Rex',
          species: 'Cão',
          sex: 'Macho',
          ageStage: 'Adulto',
          size: null,
          summary: 'Revisão vencida deve excluir o perfil.',
          imageUrl: null,
          imageAlt: '',
          nextReviewAt: '2026-11-29',
          sourceVerified: true,
          available: true,
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-15',
            checkedAt: '2026-11-15',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'ani-hotlink',
          name: 'Luna',
          species: 'Gato',
          sex: 'Fêmea',
          ageStage: 'Filhote',
          size: 'Pequeno',
          summary: 'Hotlink externo deve ser bloqueado.',
          imageUrl: 'https://instagram.com/luna.jpg',
          imageAlt: 'Gata Luna',
          sourceVerified: true,
          available: true,
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
      ],
      galleryMedia: [
        {
          id: 'med-ok',
          category: 'actions',
          title: 'Ação comunitária',
          caption: 'Registro autorizado.',
          imageUrl: 'assets/images/acao-1.jpg',
          imageAlt: 'Voluntários em ação comunitária',
          width: 800,
          height: 600,
          reusableConsent: true,
          consentReference: 'Autorização institucional CMO 2026-11-30',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'med-no-consent',
          category: 'shelter-routine',
          title: 'Sem consentimento',
          caption: 'Post público sem autorização.',
          imageUrl: 'assets/images/rotina.jpg',
          imageAlt: 'Foto de rotina',
          width: 800,
          height: 600,
          reusableConsent: false,
          consentReference: null,
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'med-hotlink',
          category: 'fairs-events',
          title: 'Hotlink externo proibido',
          caption: 'Não deve passar.',
          imageUrl: 'https://instagram.com/media.jpg',
          imageAlt: 'Imagem externa',
          width: 800,
          height: 600,
          reusableConsent: true,
          consentReference: 'Autorização',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'med-animal-ok',
          category: 'available-animals',
          title: 'Foto da Mel',
          caption: 'Animal disponível.',
          imageUrl: 'assets/images/mel-extra.jpg',
          imageAlt: 'Cadela Mel sorrindo',
          width: 800,
          height: 600,
          reusableConsent: true,
          consentReference: 'Autorização CMO 2026-11-30',
          relatedAnimalId: 'ani-1',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
        {
          id: 'med-animal-unavailable',
          category: 'available-animals',
          title: 'Foto do Thor indisponível',
          caption: 'Não deve aparecer.',
          imageUrl: 'assets/images/thor-extra.jpg',
          imageAlt: 'Cão Thor',
          width: 800,
          height: 600,
          reusableConsent: true,
          consentReference: 'Autorização CMO 2026-11-30',
          relatedAnimalId: 'ani-2',
          verification: {
            sourceUrl: 'https://www.instagram.com/abpabahia/',
            publishedAt: '2026-11-29',
            checkedAt: '2026-11-30',
            status: 'confirmed',
            validatedBy: 'CMO',
          },
        },
      ],
    };

    expect(getConfirmedFacts(sample).map((f) => f.id)).toEqual(['fact-ok']);
    expect(getConfirmedActions(sample)[0].publicLocation).toBeNull();
    expect(getActiveEvents(sample, now).map((e) => e.id)).toEqual(['evt-active']);
    expect(getAvailableAnimals(sample, now).map((a) => a.id)).toEqual(['ani-1']);
    expect(getAuthorizedGalleryMedia(sample, undefined, now).map((m) => m.id)).toEqual([
      'med-ok',
      'med-animal-ok',
    ]);
  });
});
