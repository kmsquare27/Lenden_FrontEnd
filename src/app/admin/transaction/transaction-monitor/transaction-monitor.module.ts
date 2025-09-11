import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TransactionMonitorRoutingModule } from './transaction-monitor-routing.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TransactionListComponent } from './transaction-list/transaction-list.component';
import { TransactionMonitorDashboardComponent } from './transaction-monitor-dashboard/transaction-monitor-dashboard.component';
import { TransactionDetailsComponent } from './transaction-details/transaction-details.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { ConfirmationService } from 'primeng/api';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { DynamicDetailsPopupComponent } from './transaction-details-popup/transaction-details-popup.component';

@NgModule({
  declarations: [
    TransactionListComponent,
    TransactionMonitorDashboardComponent,
    TransactionDetailsComponent,
    DynamicDetailsPopupComponent,
  ],
  providers: [ConfirmationService, TempRequestService],
  imports: [
    CommonModule,
    TransactionMonitorRoutingModule,
    UIComponentModule,
    DynamicDialogModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
  ],
})
export class TransactionMonitorModule {}
