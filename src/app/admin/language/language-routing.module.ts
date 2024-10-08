import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LANGUAGE_ROUTES } from './language.route';

const routes: Routes = [
  ...LANGUAGE_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LanguageRoutingModule { }
