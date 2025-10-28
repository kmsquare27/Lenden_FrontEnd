import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OnboardingComponent } from './onboarding/onboarding.component';
import { AllPraComponent } from './all-pra/all-pra.component';
import { PendingListComponent } from './pending-list/pending-list.component';
// import { ApprovedListComponent } from './approved-list/approved-list.component';
const routes: Routes = [
  {
    path: '',
    component: AllPraComponent,
    data: { breadcrumb: 'All PRA' },
  },
  {
    path: 'pra-onboarding',
    component: OnboardingComponent,
    data: { breadcrumb: 'PRA Onboarding' },
  },
  {
    path: 'all',
    component: AllPraComponent,
    data: { breadcrumb: 'All PRA' },
  },
  {
    path: 'pending-list',
    component: PendingListComponent,
    data: { breadcrumb: 'Pending PRAs' },
  },
  {
    path: 'edit/:mobile',
    component: OnboardingComponent,
  },
  // { path: 'approved-list', component: ApprovedListComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PRARoutingModule {}
