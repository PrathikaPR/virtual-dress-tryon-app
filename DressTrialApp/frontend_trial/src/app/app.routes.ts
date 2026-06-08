import { Routes } from '@angular/router';
import { Home } from './home/home';
import { About } from './about/about';
import { Login } from './login/login';
import { Signup } from './signup/signup';
import { Collections } from './collections/collections';
import { GownComponent } from './gown/gown';
import { PantsComponent } from './pants/pants';
import { ShirtsComponent } from './shirts/shirts';
import { JewelComponent } from './jewel/jewel';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },

  { path: 'home', component: Home, canActivate: [authGuard] },
  { path: 'about', component: About, canActivate: [authGuard] },
  {
    path: 'collections',
    component: Collections,
    canActivate: [authGuard],
    children: [
      { path: 'gown', component: GownComponent },
      { path: 'pants', component: PantsComponent },
      { path: 'shirt', component: ShirtsComponent },
      { path: 'jewel', component: JewelComponent },
    ]
  },
];