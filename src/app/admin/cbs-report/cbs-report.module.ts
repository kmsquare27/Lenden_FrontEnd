import { KeyFilterModule } from 'primeng/keyfilter';
import { TreeTableModule } from 'primeng/treetable';
import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AccordionModule } from 'primeng/accordion';
import { CalendarModule } from 'primeng/calendar';
import { TableModule } from 'primeng/table';
import { SkeletonModule } from 'primeng/skeleton';
import { PaginatorModule } from 'primeng/paginator';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { SelectButtonModule } from 'primeng/selectbutton';
import { CheckboxModule } from 'primeng/checkbox';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonModule } from 'primeng/button';
import { KeyToLabelPipe } from 'src/app/shared/pipes/key-to-label.pipe';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { BalanceSheetFormComponent } from './balance-sheet/balance-sheet-form/balance-sheet-form.component';
import { BalanceSheetListComponent } from './balance-sheet/balance-sheet-list/balance-sheet-list.component';
import { BankWiseTcsreportComponent } from './bank-wise-tcs-report-imtiaz/bank-wise-tcsreport.component';
import { CbsReportRoutingModule } from './cbs-report-routing.module';
import { TcsReportComponent } from './date-wise-tcs-report-imtiaz/tcs-report.component';
import { DateWiseTcsaReportFormComponent } from './date-wise-tcsa-report/date-wise-tcsa-report-form/date-wise-tcsa-report-form.component';
import { DateWiseTcsaReportListComponent } from './date-wise-tcsa-report/date-wise-tcsa-report-list/date-wise-tcsa-report-list.component';
import { EmoneyReportListComponent } from './emoney-report/emoney-report-list/emoney-report-list.component';
import { EODComponent } from './eod/eod.component';
import { GeneralLedgerFormComponent } from './general-ledger/general-ledger-form/general-ledger-form.component';
import { GeneralLedgerListComponent } from './general-ledger/general-ledger-list/general-ledger-list.component';
import { IncomeStatementFormComponent } from './income-statement/income-statement-form/income-statement-form.component';
import { IncomeStatementListComponent } from './income-statement/income-statement-list/income-statement-list.component';
import { PsdReportGovernmentPaymentComponent } from './psd-report-government-payment/psd-report-government-payment.component';
import { PsdReportSectionAComponent } from './psd-report-section-a/psd-report-section-a.component';
import { PsdReportSectionBComponent } from './psd-report-section-b/psd-report-section-b.component';
import { RitReportComponent } from './rit-report/rit-report.component';
import { StatementComponent } from './statement/statement.component';
import { TrailBalanceFormComponent } from './trail-balance/trail-balance-form/trail-balance-form.component';
import { TrailBalanceListComponent } from './trail-balance/trail-balance-list/trail-balance-list.component';
import { StatisticalDashboardComponent } from './statistical-dashboard/statistical-dashboard.component';
import { ReportDownloadComponent } from './report-download/report-download.component';
import { DownloadConfirmationModalModule } from 'src/app/components/download-confirmation-modal';

@NgModule({
  declarations: [
    BalanceSheetFormComponent,
    BalanceSheetListComponent,
    GeneralLedgerFormComponent,
    GeneralLedgerListComponent,
    IncomeStatementFormComponent,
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
    StatisticalDashboardComponent,
    ReportDownloadComponent,
    IncomeStatementListComponent,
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
    TreeTableModule,
    KeyFilterModule,
    SkeletonModule,
    PaginatorModule,
    InputTextModule,
    DropdownModule,
    SelectButtonModule,
    CheckboxModule,
    TooltipModule,
    ButtonModule,
    DownloadConfirmationModalModule,
  ],
  providers: [DatePipe, KeyToLabelPipe],
})
export class CbsModule {}
