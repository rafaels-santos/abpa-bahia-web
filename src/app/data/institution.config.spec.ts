import { INSTITUTION_CONFIG } from './institution.config';

describe('INSTITUTION_CONFIG', () => {
  it('deve iniciar sem canais, dados financeiros ou animais não verificados e com analytics desativado', () => {
    expect(INSTITUTION_CONFIG.adoptionAnimals).toEqual([]);
    expect(INSTITUTION_CONFIG.donation.pixKey).toBeNull();
    expect(INSTITUTION_CONFIG.donation.cnpj).toBeNull();
    expect(INSTITUTION_CONFIG.donation.internationalCode).toBeNull();
    expect(INSTITUTION_CONFIG.channels.email).toBeNull();
    expect(INSTITUTION_CONFIG.channels.phoneDisplay).toBeNull();
    expect(INSTITUTION_CONFIG.channels.address).toBeNull();
    expect(INSTITUTION_CONFIG.channels.socialLinks).toEqual([]);
    expect(INSTITUTION_CONFIG.analytics.enabled).toBe(false);
  });
});
