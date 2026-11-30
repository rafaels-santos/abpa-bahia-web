import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { DonateComponent } from './donate.component';

describe('DonateComponent', () => {
  let writeTextMock: ReturnType<typeof vi.fn>;
  let originalClipboard: PropertyDescriptor | undefined;

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    await TestBed.configureTestingModule({
      imports: [DonateComponent],
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    if (originalClipboard) {
      Object.defineProperty(navigator, 'clipboard', originalClipboard);
    } else {
      delete (navigator as unknown as Record<string, unknown>)['clipboard'];
    }
  });

  it('should render the pixKey from component state', async () => {
    const fixture = TestBed.createComponent(DonateComponent);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.pix-key')?.textContent?.trim()).toBe(
      fixture.componentInstance.pixKey,
    );
    expect(compiled.querySelector('.btn-copy')?.textContent?.trim()).toBe('Copiar');
  });

  it('should copy PIX key, update button text reactively, and reset after 2 seconds', async () => {
    const fixture = TestBed.createComponent(DonateComponent);
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector('.btn-copy') as HTMLButtonElement;
    button.click();
    await Promise.resolve();
    await fixture.whenStable();

    expect(writeTextMock).toHaveBeenCalledWith(fixture.componentInstance.pixKey);
    expect(button.textContent?.trim()).toBe('Copiado!');
    expect(button.classList.contains('copied')).toBe(true);

    vi.advanceTimersByTime(2000);
    await fixture.whenStable();

    expect(button.textContent?.trim()).toBe('Copiar');
    expect(button.classList.contains('copied')).toBe(false);
  });

  it('should restart the reset timer when copy is clicked repeatedly', async () => {
    const fixture = TestBed.createComponent(DonateComponent);
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector('.btn-copy') as HTMLButtonElement;
    button.click();
    await Promise.resolve();
    await fixture.whenStable();

    vi.advanceTimersByTime(1500);
    button.click();
    await Promise.resolve();
    await fixture.whenStable();

    vi.advanceTimersByTime(1500);
    await fixture.whenStable();
    expect(button.textContent?.trim()).toBe('Copiado!');

    vi.advanceTimersByTime(500);
    await fixture.whenStable();
    expect(button.textContent?.trim()).toBe('Copiar');
  });

  it('should show error feedback when clipboard write fails and reset after 2 seconds', async () => {
    writeTextMock.mockRejectedValueOnce(new Error('Permission denied'));

    const fixture = TestBed.createComponent(DonateComponent);
    await fixture.whenStable();

    const button = fixture.nativeElement.querySelector('.btn-copy') as HTMLButtonElement;
    button.click();
    await Promise.resolve();
    await fixture.whenStable();

    expect(button.textContent?.trim()).toBe('Erro ao copiar');
    expect(button.classList.contains('copy-error')).toBe(true);

    vi.advanceTimersByTime(2000);
    await fixture.whenStable();

    expect(button.textContent?.trim()).toBe('Copiar');
    expect(button.classList.contains('copy-error')).toBe(false);
  });

  it('should show error feedback when clipboard API is unavailable', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });

    const fixture = TestBed.createComponent(DonateComponent);
    await fixture.whenStable();

    await fixture.componentInstance.copyPix();
    await fixture.whenStable();

    expect(fixture.componentInstance.copyStatus()).toBe('error');
  });

  it('should clear pending reset timer on destroy', async () => {
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');
    const fixture = TestBed.createComponent(DonateComponent);
    await fixture.whenStable();

    await fixture.componentInstance.copyPix();
    fixture.destroy();

    expect(clearTimeoutSpy).toHaveBeenCalled();
  });
});
