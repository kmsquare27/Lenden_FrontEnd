import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportRoutingModule } from './report-routing.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CustomerReportListComponent } from './customer/customer-report-list/customer-report-list.component';
import { MerchantReportListComponent } from './merchant/merchant-report-list/merchant-report-list.component';
import { CustomerReportDetailsComponent } from './customer/customer-report-details/customer-report-details.component';
import { MerchantReportDetailsComponent } from './merchant/merchant-report-details/merchant-report-details.component';
import { WalletBalanceListComponent } from './wallet-balance/wallet-balance-list/wallet-balance-list.component';
import { WalletBalanceDetailsComponent } from './wallet-balance/wallet-balance-details/wallet-balance-details.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { MobileRechargeTransactionHistoryListComponent } from './mobile-recharge-transaction-history-list/mobile-recharge-transaction-history-list.component';
import { BillerAccountStatementComponent } from './biller-account-statement/biller-account-statement.component';
import { DistributorCommissionReportComponent } from './distributor-commission/distributor-commission-report.component';
import { DatePipe } from '@angular/common';
import { DynamicTableModule } from 'src/app/components/dynamic-table/dynamic-table.module';
import { DynamicFilterModule } from 'src/app/components/dynamic-filter/dynamic-filter.module';
import { RequestDownloadButtonModule } from 'src/app/components/request-download-button/request-download-button.module';
import { DownloadConfirmationModalModule } from 'src/app/components/download-confirmation-modal/download-confirmation-modal.module';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { DistributorDetailsBillReportComponent } from './distributor-details-bill-report/distributor-details-bill-report.component';
import { DistributorWiseAgentReportComponent } from './distributor-wise-agent-report/distributor-wise-agent-report.component';
import { DescoDetailBillReportComponent } from './desco-detail-bill-report/desco-detail-bill-report.component';
import { NescoDetailBillReportComponent } from './nesco-detail-bill-report/nesco-detail-bill-report.component';
import { DpdcDetailBillReportComponent } from './dpdc-detail-bill-report/dpdc-detail-bill-report.component';
import { BPDBDetailBillRportComponent } from './bpdb-detail-bill-rport/bpdb-detail-bill-rport.component';
import { NLIDetailsBillReportComponent } from './nli-details-bill-report/nli-details-bill-report.component';
import { DynamicBillReportComponent } from './dynamic-bill-report/dynamic-bill-report.component';

@NgModule({
  declarations: [
    CustomerReportListComponent,
    MerchantReportListComponent,
    CustomerReportDetailsComponent,
    MerchantReportDetailsComponent,
    WalletBalanceListComponent,
    WalletBalanceDetailsComponent,
    MobileRechargeTransactionHistoryListComponent,
    BillerAccountStatementComponent,
    DistributorCommissionReportComponent,
    DistributorDetailsBillReportComponent,
    DistributorWiseAgentReportComponent,
    DescoDetailBillReportComponent,
    NescoDetailBillReportComponent,
    DpdcDetailBillReportComponent,
    BPDBDetailBillRportComponent,
    NLIDetailsBillReportComponent,
    DynamicBillReportComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    UIComponentModule,
    ReportRoutingModule,
    SharedModule,
    ReactiveFormsModule,
    DatePipe,
    DynamicTableModule,
    DynamicFilterModule,
    RequestDownloadButtonModule,
    DownloadConfirmationModalModule,
    OverlayPanelModule,
  ],
})
export class ReportModule {}
