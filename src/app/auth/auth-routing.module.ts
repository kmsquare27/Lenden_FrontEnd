import { Component, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { LogoutComponent } from './logout/logout.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { DuoComponent } from './duo/duo.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';

const routes: Routes | any = [
  { path: 'login', component: LoginComponent },
  { path: 'logout', component: LogoutComponent },
  {
    path: 'reset-password',
    queryParams: { key: ':key' },
    component: ResetPasswordComponent,
  },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'duo-callback',
    queryParams: { state: ':state', duo_code: ':duo_code' },
    component: DuoComponent,
  },
];

@NgModule({
  declarations: [],
  imports: [CommonModule, RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AuthRoutingModule {}
