import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ChargeConfigurationComponent } from './charge-configuration/charge-configuration.component';
import { ChargeConfigDetailsComponent } from './charge-config-details/charge-config-details.component';
import { ChargeConfigFormComponent } from './charge-config-form/charge-config-form.component';

const routes: Routes = [
  {path: '',component: ChargeConfigurationComponent },
  {path: 'create',component: ChargeConfigFormComponent },
  {path: 'edit/:id',component: ChargeConfigFormComponent },
  {path: 'details/:id',component: ChargeConfigDetailsComponent },
  {path: '**', redirectTo: '', pathMatch:'full'}
]

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class ChargesRoutingModule { }
