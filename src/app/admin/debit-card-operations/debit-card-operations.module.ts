import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { DebitCardOperationsComponent } from './debit-card-operations.component';
import { DebitCardOperationsRoutes } from './debit-card-operations.routing';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { DebitCardOperationsSettingsActiveBankListComponent } from './debit-card-operations-settings/debit-card-operations-settings-active-bank-list/debit-card-operations-settings-active-bank-list.component';
import { DebitCardOperationsSettingsBankConfigFormComponent } from './debit-card-operations-settings/debit-card-operations-settings-bank-config-form/debit-card-operations-settings-bank-config-form.component';
import { DebitCardOpeartionsPendingRequestListComponent } from './debit-card-operations-pending-request/debit-card-opeartions-pending-request-list/debit-card-opeartions-pending-request-list.component';
import { DebitCardOperationsPendingRequestDetailsComponent } from './debit-card-operations-pending-request/debit-card-operations-pending-request-details/debit-card-operations-pending-request-details.component';
import { AccordionModule } from 'primeng/accordion';
import { DebitCardOperationsRequestHistoryListComponent } from './debit-card-operations-request-history/debit-card-operations-request-history-list/debit-card-operations-request-history-list.component';
import { DebitCardOperationsRequestHistoryDetailsComponent } from './debit-card-operations-request-history/debit-card-operations-request-history-details/debit-card-operations-request-history-details.component';
import { DebitCardOperationsActiveCardUsersListComponent } from './debit-card-operations-active-card-users/debit-card-operations-active-card-users-list/debit-card-operations-active-card-users-list.component';
import { DebitCardOperationsTransactionHistoryListComponent } from './debit-card-operations-transaction-history/debit-card-operations-transaction-history-list/debit-card-operations-transaction-history-list.component';
import { DebitCardOperationsCardChargeHistoryListComponent } from './debit-card-operations-card-charge-history/debit-card-operations-card-charge-history-list/debit-card-operations-card-charge-history-list.component';
import { DebitCardOperationsRequestStatusListComponent } from './debit-card-operations-request-status/debit-card-operations-request-status-list/debit-card-operations-request-status-list.component';
import { DebitCardDashboardComponent } from './debit-card-operations-dashboard/debit-card-dashboard/debit-card-dashboard.component';
import { MakerCheckerRequestListComponent } from '../maker-checker-request/maker-checker-request-list/maker-checker-request-list.component';
import { DebitCardOperationsMakerCheckerRequestDetailsComponent } from './debit-card-operations-maker-checker-request/debit-card-operations-maker-checker-request-details/debit-card-operations-maker-checker-request-details.component';
import { DebitCardOperationsMakerCheckerRequestListComponent } from './debit-card-operations-maker-checker-request/debit-card-operations-maker-checker-request-list/debit-card-operations-maker-checker-request-list.component';
import { DebitCardOperationsRequestHistoryEditComponent } from './debit-card-operations-request-history/debit-card-operations-request-history-edit/debit-card-operations-request-history-edit.component';
import { DebitCardOperationsBankConfigEditFormComponent } from './debit-card-operations-settings/debit-card-operations-bank-config-edit-form/debit-card-operations-bank-config-edit-form.component';
import { DialogModule } from 'primeng/dialog';

@NgModule({
  declarations: [
    DebitCardOperationsComponent,
    DebitCardOpeartionsPendingRequestListComponent,
    DebitCardOperationsSettingsActiveBankListComponent,
    DebitCardOperationsSettingsBankConfigFormComponent,
    DebitCardOperationsPendingRequestDetailsComponent,
    DebitCardOperationsRequestHistoryListComponent,
    DebitCardOperationsRequestHistoryDetailsComponent,
    DebitCardOperationsActiveCardUsersListComponent,
    DebitCardOperationsTransactionHistoryListComponent,
    DebitCardOperationsCardChargeHistoryListComponent,
    DebitCardOperationsRequestStatusListComponent,
    DebitCardDashboardComponent,
    DebitCardOperationsMakerCheckerRequestDetailsComponent,
    DebitCardOperationsMakerCheckerRequestListComponent,
    DebitCardOperationsRequestHistoryEditComponent,
    DebitCardOperationsBankConfigEditFormComponent,
  ],
  imports: [
    CommonModule,
    DebitCardOperationsRoutes,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
    AccordionModule,
    DialogModule,
  ],
})
export class DebitCardOperationsModule {}
