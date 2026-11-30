import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  INSTITUTION_CONFIG,
  INSTITUTION_CONFIG_TOKEN,
  InstitutionConfig,
} from '../../data/institution.config';
import { DonateComponent } from './donate.component';

describe('DonateComponent', () => {
  describe('com configuração padrão (Apoia.se como único destino ativo)', () => {
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [DonateComponent],
        providers: [provideRouter([])],
      }).compileComponents();
    });

    it('deve exibir Apoia.se oficial, aviso honesto de dados bancários e nenhuma menção a PIX', () => {
      const fixture = TestBed.createComponent(DonateComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const text = el.textContent ?? '';

      expect(text).toContain('Dados bancários diretos não disponíveis neste site');
      expect(text).toContain('orientações gerais');
      expect(text).not.toContain('você também poderá combinar');
      const apoiaLink = el.querySelector<HTMLAnchorElement>('a[href="https://apoia.se/abpa"]');
      expect(apoiaLink).not.toBeNull();
      expect(apoiaLink?.getAttribute('target')).toBe('_blank');
      expect(apoiaLink?.getAttribute('rel')).toBe('noopener noreferrer');
      expect(text).not.toContain('PIX');
      expect(text).not.toContain('dindodinda@abpabahia.org.br');
      expect(text).not.toContain('13.974.795/0001-52');
      expect(text).not.toContain('BR31 6074');
    });
  });

  describe('quando houver dados bancários verificados', () => {
    const configWithBank: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      donation: {
        ...INSTITUTION_CONFIG.donation,
        accountHolder: 'ABPA Bahia Oficial',
        cnpj: '00.000.000/0001-00',
        bankName: 'Banco Exemplo',
        branch: '0001',
        accountNumber: '12345-6',
        internationalCode: null,
      },
    };

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [DonateComponent],
        providers: [
          provideRouter([]),
          { provide: INSTITUTION_CONFIG_TOKEN, useValue: configWithBank },
        ],
      }).compileComponents();
    });

    it('deve exibir os dados bancários confirmados sem expor PIX', () => {
      const fixture = TestBed.createComponent(DonateComponent);
      fixture.detectChanges();

      const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(text).toContain('Transferência bancária');
      expect(text).toContain('ABPA Bahia Oficial');
      expect(text).toContain('Banco Exemplo');
      expect(text).not.toContain('PIX');
    });
  });
});
