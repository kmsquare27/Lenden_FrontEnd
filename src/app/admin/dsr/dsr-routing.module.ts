import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DSRRegistrationComponent } from './dsr-registration/dsr-registration.component';

const routes: Routes = [
  { path: 'registration', component: DSRRegistrationComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DsrRoutingModule {}
