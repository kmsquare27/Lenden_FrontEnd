import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BulkRegistrationComponent } from './bulk-registration/bulk-registration.component';
import { BulkRegistrationDetailsComponent } from './bulk-registration-details/bulk-registration-details.component';
import { BulkRegistrationPendingActionComponent } from './bulk-registration-pending-action/bulk-registration-pending-action.component';
import { BulkRegistrationPendingActionDetailsComponent } from './bulk-registration-pending-action-details/bulk-registration-pending-action-details.component';
import { BulkApprovedActionsComponent } from './bulk-approved-actions/bulk-approved-actions.component';
import { BulkRejectedActionsComponent } from './bulk-rejected-actions/bulk-rejected-actions.component';
import { BulkApprovedActionsDetailsComponent } from './bulk-approved-actions-details/bulk-approved-actions-details.component';
import { BulkRejectedActionsDetailsComponent } from './bulk-rejected-actions-details/bulk-rejected-actions-details.component';
import { BulkRegustrationEditFormComponent } from './bulk-regustration-edit-form/bulk-regustration-edit-form.component'

const routes: Routes = [
  { path: '', component: BulkRegistrationComponent},
  { path: 'details/:batchId/:fileName/:isActive', component: BulkRegistrationDetailsComponent },
  { path: 'pending-action', component: BulkRegistrationPendingActionComponent },
  { path: 'approved-action', component:  BulkApprovedActionsComponent},
  { path: 'rejected-action', component: BulkRejectedActionsComponent },
  { path: 'pending-action/details/:batchId/:fileName/:isActive', component: BulkRegistrationPendingActionDetailsComponent },
  { path: 'approved-action/details/:batchId/:fileName/:isActive', component: BulkApprovedActionsDetailsComponent },
  { path: 'rejected-action/details/:batchId/:fileName/:isActive', component: BulkRejectedActionsDetailsComponent },
  { path: 'details/:batchId/:fileName/:isActive/edit/:id', component: BulkRegustrationEditFormComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchantBulkRegistrationRoutingModule { }
