import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { BillerAccountStatementComponent } from './biller-account-statement/biller-account-statement.component';
import { BPDBDetailBillRportComponent } from './bpdb-detail-bill-rport/bpdb-detail-bill-rport.component';
import { CustomerReportDetailsComponent } from './customer/customer-report-details/customer-report-details.component';
import { CustomerReportListComponent } from './customer/customer-report-list/customer-report-list.component';
import { DistributorWiseAgentReportComponent } from './distributor-wise-agent-report/distributor-wise-agent-report.component';
import { DescoDetailBillReportComponent } from './desco-detail-bill-report/desco-detail-bill-report.component';
import { DistributorCommissionReportComponent } from './distributor-commission/distributor-commission-report.component';
import { DistributorDetailsBillReportComponent } from './distributor-details-bill-report/distributor-details-bill-report.component';
import { NescoDetailBillReportComponent } from './nesco-detail-bill-report/nesco-detail-bill-report.component';
import { DpdcDetailBillReportComponent } from './dpdc-detail-bill-report/dpdc-detail-bill-report.component';
import { DynamicBillReportComponent } from './dynamic-bill-report/dynamic-bill-report.component';
import { MerchantReportDetailsComponent } from './merchant/merchant-report-details/merchant-report-details.component';
import { MerchantReportListComponent } from './merchant/merchant-report-list/merchant-report-list.component';
import { MobileRechargeTransactionHistoryListComponent } from './mobile-recharge-transaction-history-list/mobile-recharge-transaction-history-list.component';
import { NLIDetailsBillReportComponent } from './nli-details-bill-report/nli-details-bill-report.component';
import { WalletBalanceDetailsComponent } from './wallet-balance/wallet-balance-details/wallet-balance-details.component';
import { WalletBalanceListComponent } from './wallet-balance/wallet-balance-list/wallet-balance-list.component';

const routes: Routes = [
  {
    path: 'balance/:userType',
    component: WalletBalanceListComponent,
  },
  {
    path: 'balance/:userType/details/:userIdentity',
    component: WalletBalanceDetailsComponent,
  },
  {
    path: 'status/customer',
    component: CustomerReportListComponent,
  },
  {
    path: 'status/customer/details/:userIdentity',
    component: CustomerReportDetailsComponent,
  },
  {
    path: 'status/merchant',
    component: MerchantReportListComponent,
  },
  {
    path: 'status/merchant/details/:userIdentity',
    component: MerchantReportDetailsComponent,
  },
  {
    path: '',
    redirectTo: 'customer',
    pathMatch: 'full',
  },
  {
    path: 'mobile-recharge/histroy',
    component: MobileRechargeTransactionHistoryListComponent,
    data: {
      breadcrumb: 'Mobile Recharge Settlement Report',
      breadcrumbParent: 'Reconciliation Management',
    },
  },
  {
    path: 'biller-account-statement',
    component: BillerAccountStatementComponent,
    data: { breadcrumb: 'Biller Account Statement' },
  },
  {
    path: 'distributor-commission',
    component: DistributorCommissionReportComponent,
  },
  {
    path: 'distributor-details-bill',
    component: DistributorDetailsBillReportComponent,
  },
  {
    path: 'distributor-wise-agent',
    component: DistributorWiseAgentReportComponent,
  },
  {
    path: 'desco-detail-bill',
    component: DescoDetailBillReportComponent,
  },
  {
    path: 'nesco-detail-bill',
    component: NescoDetailBillReportComponent,
  },
  { path: 'dpdc-detail-bill', component: DpdcDetailBillReportComponent },
  { path: 'bpdb-detail-bill', component: BPDBDetailBillRportComponent },
  {
    path: 'nli-detail-bill',
    component: NLIDetailsBillReportComponent,
  },
  {
    path: 'pran-detail-bill',
    component: DynamicBillReportComponent,
    data: {
      reportCode: 'R-PRAN-BILL-DETAILS-REPORT',
      reportTitle: 'PRAN Bill Details Report',
    },
  },
  {
    path: 'catv-detail-bill',
    component: DynamicBillReportComponent,
    data: {
      reportCode: 'R-CATV-BILL-DETAILS-REPORT',
      reportTitle: 'CATV Bill Details Report',
    },
  },
  {
    path: 'breb-detail-bill',
    component: DynamicBillReportComponent,
    data: {
      reportCode: 'R-BREB-BILL-DETAILS-REPORT',
      reportTitle: 'BREB Bill Details Report',
    },
  },
  {
    path: 'bgdcl-detail-bill',
    component: DynamicBillReportComponent,
    data: {
      reportCode: 'R-BGDCL-BILL-DETAILS-REPORT',
      reportTitle: 'BGDCL Bill Details Report',
    },
  },
  {
    path: 'ncc-detail-bill',
    component: DynamicBillReportComponent,
    data: {
      reportCode: 'R-NCC-BILL-DETAILS-REPORT',
      reportTitle: 'NCC Bill Details Report',
    },
  },
  {
    path: 'dhaka-wasa-detail-bill',
    component: DynamicBillReportComponent,
    data: {
      reportCode: 'R-DHAKA-WASA-BILL-DETAILS-REPORT',
      reportTitle: 'Dhaka Wasa Bill Details Report',
    },
  },
  {
    path: 'chapai-wasa-detail-bill',
    component: DynamicBillReportComponent,
    data: {
      reportCode: 'R-CHAPAI-WASA-BILL-DETAILS-REPORT',
      reportTitle: 'Chapai Wasa Bill Details Report',
    },
  },
  {
    path: 'sohojpath-detail-bill',
    component: DynamicBillReportComponent,
    data: {
      reportCode: 'R-SOHOJPATH-BILL-DETAILS-REPORT',
      reportTitle: 'Sohojpath Bill Details Report',
    },
  },
  {
    path: 'npoly-detail-bill',
    component: DynamicBillReportComponent,
    data: {
      reportCode: 'R-NPOLY-BILL-DETAILS-REPORT',
      reportTitle: 'Npoly Bill Details Report',
    },
  },
  {
    path: 'sonali-e-seba-detail-bill',
    component: DynamicBillReportComponent,
    data: {
      reportCode: 'R-SONALI-E-SEBA-BILL-DETAILS-REPORT',
      reportTitle: 'Sonali E Seba Bill Details Report',
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportRoutingModule {}
