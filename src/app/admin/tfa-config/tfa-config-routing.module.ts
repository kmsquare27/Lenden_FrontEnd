import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TfaConfigListComponent } from './tfa-config-list/tfa-config-list.component';
import { TfaConfigFormComponent } from './tfa-config-form/tfa-config-form.component';

const routes: Routes = [
  {
    path: '',
    component: TfaConfigListComponent,
    data: { breadcrumb: '2FA Configuration' },
  },
  {
    path: 'edit/:code',
    component: TfaConfigFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TfaConfigRoutingModule {}
