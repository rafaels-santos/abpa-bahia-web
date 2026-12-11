import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'ABPA Bahia — Proteção Animal e Adoção Responsável',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'sobre',
    title: 'Sobre a ABPA Bahia — Proteção Animal',
    loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'adocao',
    pathMatch: 'full',
    title: 'Adoção Responsável — ABPA Bahia',
    loadComponent: () =>
      import('./pages/adoption/adoption.component').then((m) => m.AdoptionComponent),
  },
  {
    path: 'adocao/:id',
    title: 'Perfil para Adoção — ABPA Bahia',
    loadComponent: () =>
      import('./pages/animal-profile/animal-profile.component').then(
        (m) => m.AnimalProfileComponent
      ),
  },
  {
    path: 'galeria',
    title: 'Galeria e Ações — ABPA Bahia',
    loadComponent: () =>
      import('./pages/gallery/gallery.component').then((m) => m.GalleryComponent),
  },
  {
    path: 'doacoes',
    title: 'Como Ajudar e Doações — ABPA Bahia',
    loadComponent: () => import('./pages/donate/donate.component').then((m) => m.DonateComponent),
  },
  {
    path: 'contato',
    title: 'Contato — ABPA Bahia',
    loadComponent: () =>
      import('./pages/contact/contact.component').then((m) => m.ContactComponent),
  },
  { path: '**', redirectTo: '' },
];
