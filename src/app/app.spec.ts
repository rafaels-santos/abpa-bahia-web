import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AppComponent } from './app';
import { routes } from './app.routes';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('deve criar a aplicação com estrutura acessível (skip link, navbar, main e footer)', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const skipLink = compiled.querySelector<HTMLAnchorElement>('a.skip-link');
    const main = compiled.querySelector('main#conteudo-principal');

    expect(fixture.componentInstance).toBeTruthy();
    expect(skipLink?.getAttribute('href')).toBe('#conteudo-principal');
    expect(compiled.querySelector('app-navbar')).not.toBeNull();
    expect(main).not.toBeNull();
    expect(compiled.querySelector('router-outlet')).not.toBeNull();
    expect(compiled.querySelector('app-footer')).not.toBeNull();
  });

  it('deve navegar corretamente pelas rotas principais e redirecionar rota inválida para a inicial', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(AppComponent);

    for (const path of ['/', '/sobre', '/adocao', '/doacoes', '/contato']) {
      await router.navigateByUrl(path);
      await fixture.whenStable();
      expect(router.url).toBe(path);
    }

    await router.navigateByUrl('/rota-inexistente');
    await fixture.whenStable();
    expect(router.url).toBe('/');
  });

  it('deve focar o conteúdo principal sem sair da rota atual ao acionar o link de salto', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(AppComponent);
    await router.navigateByUrl('/doacoes');
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const skipLink = compiled.querySelector<HTMLAnchorElement>('a.skip-link');
    const main = compiled.querySelector<HTMLElement>('main#conteudo-principal');

    expect(skipLink).not.toBeNull();
    expect(main).not.toBeNull();

    skipLink!.click();
    await fixture.whenStable();

    expect(router.url).toBe('/doacoes');
    expect(document.activeElement).toBe(main);
  });
});
