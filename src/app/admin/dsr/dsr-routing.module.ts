import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DsrListComponent } from './dsr-list/dsr-list.component';
import { DSRRegistrationComponent } from './dsr-registration/dsr-registration.component';

const routes: Routes = [
  { path: 'registration', component: DSRRegistrationComponent },
  { path: 'pending-list', component: DsrListComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DsrRoutingModule {}
