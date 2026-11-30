import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StatusNoticeComponent } from './status-notice.component';

@Component({
  imports: [StatusNoticeComponent],
  template: `
    <app-status-notice title="Aviso de teste" message="Mensagem transparente.">
      <span class="projected">Conteúdo extra</span>
    </app-status-notice>
  `,
})
class HostComponent {}

describe('StatusNoticeComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();
  });

  it('deve renderizar título, mensagem, aria-label e conteúdo projetado', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const aside = el.querySelector('aside');

    expect(aside?.getAttribute('aria-label')).toBe('Aviso de teste');
    expect(el.querySelector('h3')?.textContent?.trim()).toBe('Aviso de teste');
    expect(el.querySelector('p')?.textContent?.trim()).toBe('Mensagem transparente.');
    expect(el.querySelector('.projected')?.textContent?.trim()).toBe('Conteúdo extra');
  });
});
