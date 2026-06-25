import { Routes } from '@angular/router';

export const routes: Routes = [

  {
    path: '',
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component')
        .then(m => m.DashboardComponent)
  },

  {
    path: 'chart',
    loadComponent: () =>
      import('./pages/chart/chart')
        .then(m => m.ChartComponent)
  },

  {
    path: 'news',
    loadComponent: () =>
      import('./pages/news/news')
        .then(m => m.NewsComponent)
  },
  {
  path: 'profile',
  loadComponent: () =>
    import('./pages/company-profile/company-profile')
      .then(m => m.CompanyProfile)
},
{
  path: 'scanner',
  loadComponent: () =>
    import('./pages/scanner/scanner')
      .then(m => m.Scanner)
},
{
  path: 'watchlist',
  loadComponent: () =>
    import('./pages/watchlist/watchlist')
      .then(m => m.Watchlist)
},
{
  path: 'portfolio',
  loadComponent: () =>
    import('./pages/portfolio/portfolio')
      .then(m => m.Portfolio)
}
];