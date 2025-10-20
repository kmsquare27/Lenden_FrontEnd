import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SubTypeListComponent } from './subtype-list/subtype-list.component';
import { SubTypeFormComponent } from './subtype-form/subtype-form.component';

const routes: Routes = [
  {
    path: '',
    component: SubTypeListComponent,
  },
  {
    path: 'create',
    component: SubTypeFormComponent,
  },
  {
    path: 'edit/:id',
    component: SubTypeFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SubTypeRoutingModule {}
