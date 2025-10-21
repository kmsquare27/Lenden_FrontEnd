import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SubTypeListComponent } from './subtype-list/subtype-list.component';

const routes: Routes = [
  {
    path: '',
    component: SubTypeListComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SubTypeRoutingModule {}
