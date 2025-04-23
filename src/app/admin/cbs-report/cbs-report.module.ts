import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BalanceSheetFormComponent } from './balance-sheet/balance-sheet-form/balance-sheet-form.component';
import { CbsReportRoutingModule } from './cbs-report-routing.module';
import { CalendarModule } from 'primeng/calendar';
import { BalanceSheetListComponent } from './balance-sheet/balance-sheet-list/balance-sheet-list.component';
import { GeneralLedgerFormComponent } from './general-ledger/general-ledger-form/general-ledger-form.component';
import { GeneralLedgerListComponent } from './general-ledger/general-ledger-list/general-ledger-list.component';
import { IncomeStatementFormComponent } from './income-statement/income-statement-form/income-statement-form.component';
import { IncomeStatementListComponent } from './income-statement/income-statement-list/income-statement-list.component';
import { TrailBalanceFormComponent } from './trail-balance/trail-balance-form/trail-balance-form.component';
import { TrailBalanceListComponent } from './trail-balance/trail-balance-list/trail-balance-list.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { StatementComponent } from './statement/statement.component';
import { EmoneyReportListComponent } from './emoney-report/emoney-report-list/emoney-report-list.component';
import { RitReportComponent } from './rit-report/rit-report.component';
import { TcsReportComponent } from './date-wise-tcs-report-imtiaz/tcs-report.component';
import { DateWiseTcsaReportFormComponent } from './date-wise-tcsa-report/date-wise-tcsa-report-form/date-wise-tcsa-report-form.component';
import { DateWiseTcsaReportListComponent } from './date-wise-tcsa-report/date-wise-tcsa-report-list/date-wise-tcsa-report-list.component';
import { BankWiseTcsreportComponent } from './bank-wise-tcs-report-imtiaz/bank-wise-tcsreport.component';
import { PsdReportSectionAComponent } from './psd-report-section-a/psd-report-section-a.component';
import { TableModule } from 'primeng/table';
import { PsdReportSectionBComponent } from './psd-report-section-b/psd-report-section-b.component';
import { PsdReportGovernmentPaymentComponent } from './psd-report-government-payment/psd-report-government-payment.component';
import { EODComponent } from './eod/eod.component';
import { AccordionModule } from 'primeng/accordion';
import { AggregatorTransactionReportComponent } from './aggregator-transaction-report/aggregator-transaction-report.component';

@NgModule({
  declarations: [
    BalanceSheetFormComponent,
    BalanceSheetListComponent,
    GeneralLedgerFormComponent,
    GeneralLedgerListComponent,
    IncomeStatementFormComponent,
    IncomeStatementListComponent,
    TrailBalanceFormComponent,
    TrailBalanceListComponent,
    StatementComponent,
    EmoneyReportListComponent,
    RitReportComponent,
    TcsReportComponent,
    DateWiseTcsaReportFormComponent,
    DateWiseTcsaReportListComponent,
    BankWiseTcsreportComponent,
    PsdReportSectionAComponent,
    PsdReportSectionBComponent,
    PsdReportGovernmentPaymentComponent,
    EODComponent,
    AggregatorTransactionReportComponent,
  ],
  imports: [
    CommonModule,
    CbsReportRoutingModule,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule,
    CalendarModule,
    SharedModule,
    TableModule,
    AccordionModule,
  ],
  providers: [DatePipe],
})
export class CbsModule {}
