import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TermsConditionFormComponent } from './terms-condition-form/terms-condition-form.component';
import { TermsConditionListComponent } from './terms-condition-list/terms-condition-list.component';

const routes: Routes = [
  {
    path: '',
    component: TermsConditionListComponent,
    data: { breadcrumb: 'Terms & Condition' },
  },
  {
    path: 'create',
    component: TermsConditionFormComponent,
  },
  {
    path: 'edit/:instructionCode/:userType',
    component: TermsConditionFormComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TermsConditionRoutingModule {}
