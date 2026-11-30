import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import {
  INSTITUTION_CONFIG,
  INSTITUTION_CONFIG_TOKEN,
  InstitutionConfig,
} from '../../data/institution.config';
import { DonateComponent } from './donate.component';

describe('DonateComponent', () => {
  describe('com configuração padrão (sem dados financeiros verificados)', () => {
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [DonateComponent],
        providers: [provideRouter([])],
      }).compileComponents();
    });

    it('deve exibir aviso honesto e não renderizar chave PIX, CNPJ ou IBAN não verificados', () => {
      const fixture = TestBed.createComponent(DonateComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const text = el.textContent ?? '';

      expect(text).toContain('Chave PIX e dados bancários não disponíveis neste site');
      expect(text).toContain('orientações gerais');
      expect(text).not.toContain('você também poderá combinar');
      expect(el.querySelector('.btn-copy')).toBeNull();
      const apoiaLink = el.querySelector<HTMLAnchorElement>('a[href="https://apoia.se/abpa"]');
      expect(apoiaLink).not.toBeNull();
      expect(apoiaLink?.getAttribute('target')).toBe('_blank');
      expect(apoiaLink?.getAttribute('rel')).toBe('noopener noreferrer');
      expect(text).not.toContain('dindodinda@abpabahia.org.br');
      expect(text).not.toContain('13.974.795/0001-52');
      expect(text).not.toContain('BR31 6074');
    });
  });

  describe('quando houver chave PIX verificada', () => {
    const configWithVerifiedPix: InstitutionConfig = {
      ...INSTITUTION_CONFIG,
      donation: {
        ...INSTITUTION_CONFIG.donation,
        pixKey: 'pix-verificado@exemplo.org.br',
        pixKeyType: 'E-mail',
        accountHolder: 'ABPA Bahia Oficial',
        cnpj: '00.000.000/0001-00',
        bankName: null,
        branch: null,
        accountNumber: null,
        internationalCode: null,
      },
    };

    beforeEach(async () => {
      vi.useFakeTimers();
      await TestBed.configureTestingModule({
        imports: [DonateComponent],
        providers: [
          provideRouter([]),
          { provide: INSTITUTION_CONFIG_TOKEN, useValue: configWithVerifiedPix },
        ],
      }).compileComponents();
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    it('deve copiar a chave PIX em modo zoneless e restaurar o rótulo após o tempo limite', async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText },
        configurable: true,
      });

      const fixture = TestBed.createComponent(DonateComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const copyBtn = el.querySelector<HTMLButtonElement>('.btn-copy')!;

      expect(el.querySelector('.pix-key')?.textContent).toContain('pix-verificado@exemplo.org.br');

      await fixture.componentInstance.copyPix();
      fixture.detectChanges();

      expect(writeText).toHaveBeenCalledWith('pix-verificado@exemplo.org.br');
      expect(copyBtn.textContent?.trim()).toBe('Copiado');
      expect(el.querySelector('.copy-feedback')?.textContent).toContain('copiada');

      vi.advanceTimersByTime(2500);
      fixture.detectChanges();
      expect(copyBtn.textContent?.trim()).toBe('Copiar chave');
    });

    it('deve exibir feedback de erro quando a área de transferência falhar e limpar timer ao destruir', async () => {
      const writeText = vi.fn().mockRejectedValue(new Error('Clipboard indisponível'));
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText },
        configurable: true,
      });

      const fixture = TestBed.createComponent(DonateComponent);
      fixture.detectChanges();

      await fixture.componentInstance.copyPix();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('.btn-copy')?.textContent?.trim()).toBe('Falha ao copiar');
      expect(el.querySelector('.copy-feedback')?.textContent).toContain('Não foi possível copiar');

      fixture.destroy();
      expect(() => vi.advanceTimersByTime(3000)).not.toThrow();
    });

    it('deve reiniciar o timer ao clicar sucessivamente em copiar a chave PIX', async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText },
        configurable: true,
      });

      const fixture = TestBed.createComponent(DonateComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const copyBtn = el.querySelector<HTMLButtonElement>('.btn-copy')!;

      await fixture.componentInstance.copyPix();
      fixture.detectChanges();
      expect(copyBtn.textContent?.trim()).toBe('Copiado');

      vi.advanceTimersByTime(2000);
      await fixture.componentInstance.copyPix();
      fixture.detectChanges();

      vi.advanceTimersByTime(2000);
      fixture.detectChanges();
      expect(copyBtn.textContent?.trim()).toBe('Copiado');

      vi.advanceTimersByTime(500);
      fixture.detectChanges();
      expect(copyBtn.textContent?.trim()).toBe('Copiar chave');
    });

    it('deve exibir feedback de erro quando a API de clipboard estiver ausente', async () => {
      Object.defineProperty(navigator, 'clipboard', {
        value: undefined,
        configurable: true,
      });

      const fixture = TestBed.createComponent(DonateComponent);
      fixture.detectChanges();

      await fixture.componentInstance.copyPix();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(fixture.componentInstance.copyStatus()).toBe('error');
      expect(el.querySelector('.btn-copy')?.textContent?.trim()).toBe('Falha ao copiar');
      expect(el.querySelector('.copy-feedback')?.textContent).toContain('Não foi possível copiar');
    });
  });
});
