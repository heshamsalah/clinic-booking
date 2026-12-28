import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Clinic Booking',
    loadComponent: () => import('./Home/home-page').then((file) => file.HomePage),
  },
  {
    path: 'book',
    title: 'Book appointment',
    loadComponent: () => import('./Appointments/booking-page').then((file) => file.BookingPage),
  },
  { path: '**', redirectTo: '' },
];
