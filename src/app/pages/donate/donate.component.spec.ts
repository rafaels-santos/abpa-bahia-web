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

    it('deve exibir Apoia.se oficial, chave PIX literal atribuída ao Instagram oficial com link de origem e aviso honesto de dados bancários', () => {
      const fixture = TestBed.createComponent(DonateComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const text = el.textContent ?? '';

      expect(text).toContain('Dados bancários diretos não disponíveis neste site');
      expect(text).not.toContain('apenas o apoio contínuo');
      expect(text).not.toContain('antes de qualquer transferência');
      expect(text).toContain('orientações gerais');
      expect(text).not.toContain('você também poderá combinar');
      const apoiaLink = el.querySelector<HTMLAnchorElement>('a[href="https://apoia.se/abpa"]');
      expect(apoiaLink).not.toBeNull();
      expect(apoiaLink?.getAttribute('target')).toBe('_blank');
      expect(apoiaLink?.getAttribute('rel')).toBe('noopener noreferrer');
      expect(el.querySelector('.pix-key')?.textContent?.trim()).toBe('dindodinda@abpabahia.org.br');
      expect(text).toContain('ABPA Bahia no Instagram oficial');
      const sourceLink = el.querySelector<HTMLAnchorElement>(
        '.pix-source a[href="https://www.instagram.com/abpabahia/p/Dap0v70DMrn/"]'
      );
      expect(sourceLink).not.toBeNull();
      expect(sourceLink?.getAttribute('target')).toBe('_blank');
      expect(sourceLink?.getAttribute('rel')).toBe('noopener noreferrer');
      expect(el.querySelector('button')).toBeNull();
      expect(el.querySelector('svg')).toBeNull();
      expect(text).not.toContain('13.974.795/0001-52');
      expect(text).not.toContain('BR31 6074');
    });
  });

  describe('quando houver chave PIX literal com fonte oficial no Instagram', () => {
    const configWithPix: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      donation: {
        ...INSTITUTION_CONFIG.donation,
        pixKey: 'pix-exemplo@abpabahia.org.br',
        pixSourceUrl: 'https://www.instagram.com/abpabahia/',
      },
    };

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [DonateComponent],
        providers: [
          provideRouter([]),
          { provide: INSTITUTION_CONFIG_TOKEN, useValue: configWithPix },
        ],
      }).compileComponents();
    });

    it('deve exibir somente o texto literal atribuído à ABPA no Instagram e o link de origem, sem ação de pagamento ou QR', () => {
      const fixture = TestBed.createComponent(DonateComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const text = el.textContent ?? '';

      expect(el.querySelector('.pix-key')?.textContent?.trim()).toBe(
        'pix-exemplo@abpabahia.org.br'
      );
      expect(text).toContain('ABPA Bahia no Instagram oficial');
      const sourceLink = el.querySelector<HTMLAnchorElement>(
        '.pix-source a[href="https://www.instagram.com/abpabahia/"]'
      );
      expect(sourceLink).not.toBeNull();
      expect(sourceLink?.getAttribute('target')).toBe('_blank');
      expect(sourceLink?.getAttribute('rel')).toBe('noopener noreferrer');
      expect(el.querySelector('button')).toBeNull();
      expect(el.querySelector('svg')).toBeNull();
    });
  });

  describe('quando houver chave PIX sem URL de origem segura', () => {
    const configWithoutSource: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      donation: {
        ...INSTITUTION_CONFIG.donation,
        pixKey: 'pix-sem-fonte@exemplo.org.br',
        pixSourceUrl: null,
      },
    };

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [DonateComponent],
        providers: [
          provideRouter([]),
          { provide: INSTITUTION_CONFIG_TOKEN, useValue: configWithoutSource },
        ],
      }).compileComponents();
    });

    it('não deve renderizar a chave PIX sem fonte confirmada', () => {
      const fixture = TestBed.createComponent(DonateComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.pix-key')).toBeNull();
      expect(el.textContent).not.toContain('pix-sem-fonte@exemplo.org.br');
    });
  });

  describe('quando houver dados bancários verificados', () => {
    const configWithBank: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      donation: {
        ...INSTITUTION_CONFIG.donation,
        pixKey: null,
        pixSourceUrl: null,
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
