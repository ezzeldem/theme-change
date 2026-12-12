import { Routes } from '@angular/router';

import { MainLayout } from './layout/main-layout/main-layout';

/** Ten lazy-loaded pages inside one layout. Each `title` is a translation key (see TranslatedTitleStrategy). */
export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        title: 'NAV.HOME',
        loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
      },
      {
        path: 'about',
        title: 'NAV.ABOUT',
        loadComponent: () => import('./pages/about/about').then((m) => m.AboutPage),
      },
      {
        path: 'services',
        title: 'NAV.SERVICES',
        loadComponent: () => import('./pages/services/services').then((m) => m.ServicesPage),
      },
      {
        path: 'projects',
        title: 'NAV.PROJECTS',
        loadComponent: () => import('./pages/projects/projects').then((m) => m.ProjectsPage),
      },
      {
        path: 'team',
        title: 'NAV.TEAM',
        loadComponent: () => import('./pages/team/team').then((m) => m.TeamPage),
      },
      {
        path: 'blog',
        title: 'NAV.BLOG',
        loadComponent: () => import('./pages/blog/blog').then((m) => m.BlogPage),
      },
      {
        path: 'faq',
        title: 'NAV.FAQ',
        loadComponent: () => import('./pages/faq/faq').then((m) => m.FaqPage),
      },
      {
        path: 'contact',
        title: 'NAV.CONTACT',
        loadComponent: () => import('./pages/contact/contact').then((m) => m.ContactPage),
      },
      {
        path: 'login',
        title: 'NAV.LOGIN',
        loadComponent: () => import('./pages/login/login').then((m) => m.LoginPage),
      },
      {
        path: '**',
        title: 'NOT_FOUND.TITLE',
        loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFoundPage),
      },
    ],
  },
];
