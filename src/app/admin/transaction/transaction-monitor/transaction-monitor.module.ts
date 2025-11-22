import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { SharedModule } from 'src/app/shared/shared.module';

import { TransactionDetailsComponent } from './transaction-details/transaction-details.component';
import { DynamicDetailsPopupComponent } from './transaction-details-popup/transaction-details-popup.component';
import { TransactionListComponent } from './transaction-list/transaction-list.component';
import { TransactionMonitorDashboardComponent } from './transaction-monitor-dashboard/transaction-monitor-dashboard.component';
import { TransactionMonitorRoutingModule } from './transaction-monitor-routing.module';

@NgModule({
  declarations: [
    TransactionListComponent,
    TransactionMonitorDashboardComponent,
    TransactionDetailsComponent,
    DynamicDetailsPopupComponent,
  ],
  providers: [ConfirmationService, TempRequestService],
  imports: [CommonModule, TransactionMonitorRoutingModule, ReactiveFormsModule, FormsModule, SharedModule],
})
export class TransactionMonitorModule {}
