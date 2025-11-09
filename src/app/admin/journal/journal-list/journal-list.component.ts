import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AdvancedFilterField, AdvancedFilterApplyEvent } from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import { catchError, forkJoin, of, Subject, takeUntil } from 'rxjs';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { CbsReportService } from '../../cbs-report/cbs-report.service';
import { JournalExport, JournalFilter } from '../journal.model';
import { JournalService } from '../journal.service';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';

@Component({
    selector: 'app-journal-list',
    templateUrl: './journal-list.component.html',
    styleUrls: ['./journal-list.component.scss'],
    standalone: false
})
export class JournalListComponent implements OnInit, OnDestroy{
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;
  tableConfig!: DataTableConfig;
  queryModel: JournalFilter = new JournalFilter(0, 10);
  params: JournalExport = new JournalExport();
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  journalList: any[] = [];
  totalSize = 0;
  loading = false;
  exportLoading = false;
  exportDialogVisible = false;
  exportDateRange: Date[] | null = null;
  exportFilters: { glAccountId?: any; transactionId?: string | null } = {};

  glAccountList: any[] = [];

  maxToDate: any = new Date();
  reportedDate: any;
  // Removed legacy reportDate (was causing key mismatch with advanced filter)
  // Advanced filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  $unsubscribe = new Subject<void>();

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private journalService: JournalService,
    private cbsReportService: CbsReportService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getDropDowns();
    this.getJournalList();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'journal-entries-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false
        },
        {
          field: 'transactionId',
          header: 'Settlement Id',
          minWidth: '150px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold text-danger'
        },
        {
          field: 'createdDateTime',
          header: 'Transaction Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false
        },
        {
          field: 'glAccountCode',
          header: 'GL Account Code',
          minWidth: '150px',
          filterable: false,
          truncate: true,
          truncateLength: 25,
          copyable: true,
          tooltipPosition: 'top'
        },
        {
          field: 'glAccountName',
          header: 'GL Account Name',
          minWidth: '200px',
          filterable: false
        },
        {
          field: 'glAccountTypeValue',
          header: 'GL Account Type',
          minWidth: '150px',
          filterable: false
        },
        {
          field: 'debitAmount',
          header: 'Debit',
          width: '150px',
          dataType: 'number',
          filterable: false
        },
        {
          field: 'creditAmount',
          header: 'Credit',
          width: '150px',
          dataType: 'number',
          filterable: false
        }
      ],
      features: {
        pagination: true,
        globalSearch: false,
        rowSelection: false,
        clickableRows: true,
        columnReorder: false,
        columnResize: false,
        columnToggle: false,
        statePersistence: false,
        export: true,
        filter: true,
        create: true,
        stripedRows: false,
        gridLines: false,
        rowHover: true
      },
      pagination: {
        rows: 10,
        rowsPerPageOptions: [10, 20, 30, 50, 100],
        showCurrentPageReport: true,
        currentPageReportTemplate: 'Showing {first} to {last} of {totalRecords} entries'
      },
      actions: [
        {
          id: 'view',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'secondary',
          variant: 'text',
          showLabel: false
        }
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No journal entries found.',
      card: {
        enabled: true,
        title: 'Journal Entry'
      }
    };
  }

  private getDropDowns() {
    forkJoin({
      glAccount: this.cbsReportService
        .getAllGlAccounts()
        .pipe(catchError((error) => of(error)), takeUntil(this.$unsubscribe)),
    }).subscribe((res: any) => {
      this.glAccountList = [...res.glAccount.data];
    });
  }

  protected getJournalList() {
    this.loading = true;
    this.journalService.getJournalEntries(this.queryModel)
    .pipe(takeUntil(this.$unsubscribe))
    .subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          // Add row index and transform data
          this.journalList = res.data.data.map((item: any, index: number) => ({
            ...item,
            rowIndex: (this.queryModel.pageNumber * this.queryModel.pageSize) + index + 1,
            debitAmount: item.glAccountType === 'DR' ? item.amount : 0,
            creditAmount: item.glAccountType === 'CR' ? item.amount : 0,
            glAccountTypeValue: item.glAccountType === 'DR' ? 'Debit' : 'Credit'
          }));
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
        this.loading = false;
      },
      error: (err: any) => {
        // this.alertService.showErrorMessage(err);
        this.loading = false;
      },
    });
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad':
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        this.queryModel = {
          ...this.commonService.getPaginationQuery(lazyEvent as any, this.queryModel),
        };
        this.getJournalList();
        break;
      
      case 'create':
        this.router.navigate(['/admin/journal/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;
      
      case 'export':
        this.openExportDialog();
        break;
      
      case 'action':
        if (event.action === 'view') {
          this.router.navigate(['/admin/journal', event.data.transactionId]);
        }
        break;
      
      case 'rowClick':
        this.router.navigate(['/admin/journal', event.data.transactionId]);
        break;
    }
  }

  // Export dialog handlers
  openExportDialog() {
    this.exportDialogVisible = true;
  }

  resetExportFilters() {
    this.exportDateRange = null;
    this.exportFilters = {};
  }

  confirmExport() {
    if (!this.exportDateRange || this.exportDateRange.length !== 2) {
      this.alertService.showCommonAlertMessage('Date range is required', 'VALIDATION');
      return;
    }

    const [start, end] = this.exportDateRange;
    const fromDate = this.commonService.formatDate(start);
    const toDate = this.commonService.formatDate(end);

    const payload: any = {
      fromDate,
      toDate,
      glAccountId: this.exportFilters.glAccountId || null,
      transactionId: this.exportFilters.transactionId || null
    };

    this.exportLoading = true;
    this.journalService.exportJournalEntries(payload)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.exportLoading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(
              res.responseMessage,
              res.responseCode
            );
          }
          else {
            this.alertService.showCommonAlertMessage(
              res.responseMessage,
              res.responseCode
            );
          }
          this.exportDialogVisible = false;
        },
        error: (err: any) => {
          this.exportLoading = false;
        }
      });
  }

  // Advanced filter toggle
  toggleAdvancedFilter(event: any) {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        { key: 'glAccountId', label: 'GL Account', type: 'select', options: this.glAccountList.map(acc => ({ label: acc.name, value: acc.id })) },
        { key: 'transactionId', label: 'Settlement Id', type: 'text', placeholder: 'Enter Settlement Id' },
        // Use fromDate key directly so emitted filters align with onAdvancedFilterApply mapping
        { key: 'fromDate', label: 'Report Date', type: 'date' }
      ];
      this.initialFilterValues = {
        glAccountId: this.queryModel.glAccountId || null,
        transactionId: this.queryModel.transactionId || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent) {
    const f = event.filters;
    console.log('[AdvancedFilterApply] Received filters:', f); // temporary debug
    const current = this.queryModel;
    this.queryModel = new JournalFilter(current.pageNumber, current.pageSize);
    this.queryModel.glAccountId = f['glAccountId'] ?? null;
    this.queryModel.transactionId = f['transactionId'] ?? null;
    // fromDate key now matches emitted filter directly
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['fromDate'] ?? null; // single-date acts as both from and to
    this.queryModel.pageNumber = 0;
    this.getJournalList();
  }

  onAdvancedFilterReset() {
    this.queryModel = new JournalFilter(0, 10);
    this.getJournalList();
  }

  exportJournalReport() {
    if (!this.reportedDate) {
      this.alertService.showCommonAlertMessage(
        'Reported date is required',
        'VALIDATION'
      );
      return;
    }

    const dateStr = this.commonService
      .getUTCDate(this.reportedDate)
      .toISOString()
      .split('T')[0];

    this.params.fromDate = dateStr;
    this.params.toDate = dateStr;

    this.journalService.exportJournalEntries(this.params).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  onExportReset(op: OverlayPanel, event: Event) {
    this.params = new JournalExport();
    this.reportedDate = null;
    op.hide();
  }
}
