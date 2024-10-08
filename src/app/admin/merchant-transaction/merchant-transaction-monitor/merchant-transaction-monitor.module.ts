import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MerchantTransactionMonitorRoutingModule } from './merchant-transaction-monitor-routing.module';
import { MerchantTransactionMonitorListComponent } from './merchant-transaction-monitor-list/merchant-transaction-monitor-list.component';
import { MerchantTransactionMonitorDetailsComponent } from './merchant-transaction-monitor-details/merchant-transaction-monitor-details.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { ConfirmationService } from 'primeng/api';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { DynamicDetailsPopupComponent } from './transaction-details-popup/transaction-details-popup.component';

@NgModule({
  declarations: [
    MerchantTransactionMonitorListComponent,
    MerchantTransactionMonitorDetailsComponent,
    DynamicDetailsPopupComponent
  ],
  providers: [ConfirmationService, TempRequestService],
  imports: [
    CommonModule,
    UIComponentModule,
    DynamicDialogModule,
    ReactiveFormsModule,
    FormsModule,
    MerchantTransactionMonitorRoutingModule,
    SharedModule,
  ],
})
export class MerchantTransactionMonitorModule {}
