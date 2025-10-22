import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BalanceSheetFormComponent } from './balance-sheet/balance-sheet-form/balance-sheet-form.component';
import { BalanceSheetListComponent } from './balance-sheet/balance-sheet-list/balance-sheet-list.component';
import { EmoneyReportListComponent } from './emoney-report/emoney-report-list/emoney-report-list.component';
import { GeneralLedgerFormComponent } from './general-ledger/general-ledger-form/general-ledger-form.component';
import { GeneralLedgerListComponent } from './general-ledger/general-ledger-list/general-ledger-list.component';
import { IncomeStatementFormComponent } from './income-statement/income-statement-form/income-statement-form.component';
import { IncomeStatementListComponent } from './income-statement/income-statement-list/income-statement-list.component';
import { RitReportComponent } from './rit-report/rit-report.component';
import { StatementComponent } from './statement/statement.component';

import { DateWiseTcsaReportFormComponent } from './date-wise-tcsa-report/date-wise-tcsa-report-form/date-wise-tcsa-report-form.component';
import { DateWiseTcsaReportListComponent } from './date-wise-tcsa-report/date-wise-tcsa-report-list/date-wise-tcsa-report-list.component';
import { TcsReportComponent } from './date-wise-tcs-report-imtiaz/tcs-report.component';
import { TrailBalanceFormComponent } from './trail-balance/trail-balance-form/trail-balance-form.component';
import { TrailBalanceListComponent } from './trail-balance/trail-balance-list/trail-balance-list.component';
import { BankWiseTcsreportComponent } from './bank-wise-tcs-report-imtiaz/bank-wise-tcsreport.component';
import { PsdReportSectionAComponent } from './psd-report-section-a/psd-report-section-a.component';
import { PsdReportSectionBComponent } from './psd-report-section-b/psd-report-section-b.component';
import { PsdReportGovernmentPaymentComponent } from './psd-report-government-payment/psd-report-government-payment.component';
import { EODComponent } from './eod/eod.component';
import { StatisticalDashboardComponent } from './statistical-dashboard/statistical-dashboard.component';
import { ReportDownloadComponent } from './report-download/report-download.component';

const routes: Routes = [
  {
    path: 'balance-sheet',
    component: BalanceSheetFormComponent,
    data: { breadcrumb: 'Balance Sheet' },
  },
  {
    path: 'balance-sheet/list',
    component: BalanceSheetListComponent,
  },
  {
    path: 'general-ledger',
    component: GeneralLedgerFormComponent,
    data: { breadcrumb: 'General Ledger' },
  },
  {
    path: 'general-ledger/list',
    component: GeneralLedgerListComponent,
  },
  {
    path: 'income-statement',
    component: IncomeStatementFormComponent,
    data: { breadcrumb: 'Income Statement' },
  },
  {
    path: 'income-statement/list',
    component: IncomeStatementListComponent,
  },
  {
    path: 'trail-balance',
    component: TrailBalanceFormComponent,
    data: { breadcrumb: 'Trial Balance' },
  },
  {
    path: 'trail-balance/list',
    component: TrailBalanceListComponent,
  },
  {
    path: 'account-statement',
    component: StatementComponent,
    data: { breadcrumb: 'Account Statement' },
  },
  {
    path: 'emoney-report',
    component: EmoneyReportListComponent,
  },
  {
    path: 'rit-report',
    component: RitReportComponent,
    data: { breadcrumb: 'RIT Report' },
  },
  {
    path: 'tcs-report',
    component: TcsReportComponent,
    data: { breadcrumb: 'Date-Wise TCS Report' },
  },
  {
    path: 'date-wise-tcsa-report',
    component: DateWiseTcsaReportFormComponent,
  },
  {
    path: 'date-wise-tcsa-report/list',
    component: DateWiseTcsaReportListComponent,
  },
  {
    path: 'bank-wise-tcs-report',
    component: BankWiseTcsreportComponent,
    data: { breadcrumb: 'Bank-Wise TCS Report' },
  },
  { path: 'psd-report-A', component: PsdReportSectionAComponent },
  { path: 'psd-report-B', component: PsdReportSectionBComponent },
  {
    path: 'psd-report-govt-payment',
    component: PsdReportGovernmentPaymentComponent,
  },
  {
    path: 'eod',
    component: EODComponent,
  },
  {
    path: 'statistical-dashboard',
    component: StatisticalDashboardComponent,
    data: { breadcrumb: 'Statistical Dashboard' },
  },
  {
    path: 'report-download',
    component: ReportDownloadComponent,
  },
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CbsReportRoutingModule {}
