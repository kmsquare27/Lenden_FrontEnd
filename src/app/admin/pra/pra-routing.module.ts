import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OnboardingComponent } from './onboarding/onboarding.component';
import { AllPraComponent } from './all-pra/all-pra.component';
import { PendingListComponent } from './pending-list/pending-list.component';
// import { ApprovedListComponent } from './approved-list/approved-list.component';
const routes: Routes = [
  { path: '', component: AllPraComponent },
  { path: 'pra-onboarding', component: OnboardingComponent },
  { path: 'all', component: AllPraComponent },
  { path: 'pending-list', component: PendingListComponent },
  { path: 'edit/:mobile', component: OnboardingComponent },
  // { path: 'approved-list', component: ApprovedListComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PRARoutingModule {}
