import { AfterViewInit, Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { addDays, differenceInDays, format } from 'date-fns';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { formatNumberWithFourDecimals, getUserTypeLabel, USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { StatusUtils } from 'src/app/shared/components/resuable-table/status.constants';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DateRangeValidationService } from 'src/app/shared/services/date-range-validation.service';
import { DocumentDownloadService, DownloadRequest } from 'src/app/shared/services/document-download.service';
import { GenerateReportService } from 'src/app/shared/services/generate-report.service';

import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { IEmoneyRequestFilter } from '../../emoney/emoney.model';
import { EmoneyService } from '../../emoney/emoney.service';
import { DistributorEmoneyTableDetailsComponent } from '../distributor-emoney-table-details/distributor-emoney-table-details.component';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-emoney-request-pending-list',
  templateUrl: './emoney-pending-request-list.component.html',
  styleUrls: ['./emoney-pending-request-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
  standalone: false,
})
export class DistributorEmoneyRequestPendingListComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;
  @ViewChild('documentTemplate') documentTemplate!: TemplateRef<any>;

  tableConfig!: DataTableConfig;
  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
  requestList: any[] = [];
  totalSize = 0;
  isLoading = false;
  predicate = 'id';
  ascending = true;
  bankList: { label: string; value: string }[] = [];
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;

  today: Date = new Date();
  maxToDate: Date = new Date();
  minToDate: Date = new Date();
  maxFromDate: Date = new Date();
  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];
  ref: DynamicDialogRef | any;
  comments: any;
  currentRequestData: any;
  displayDialog: boolean = false;
  selectedRequest: any = null;
  remarks: string = '';
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  reportDefinition: any = null;
  filterRangeInDays: number = 31;
  showDownloadConfirmModal: boolean = false;
  downloadDateRangeText: string = '';

  // Advanced filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  // Custom templates for reusable data table
  customTemplates: { [key: string]: TemplateRef<any> } = {};

  unsubscribe$ = new Subject<void>();

  constructor(
    public router: Router,
    public dialogService: DialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private emoneyService: EmoneyService,
    public documentDownloadService: DocumentDownloadService,
    private generateReportService: GenerateReportService,
    private dateRangeValidationService: DateRangeValidationService
  ) {
    // Initialize date constraints
    const constraints = this.dateRangeValidationService.getInitialConstraints();
    this.maxToDate = constraints.maxToDate;
    this.minToDate = constraints.minToDate;
    this.maxFromDate = constraints.maxFromDate;
  }

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getBankList();
    this.getList();
    this.loadDynamicReportDefinition();
  }

  ngAfterViewInit(): void {
    this.customTemplates = {
      documentTemplate: this.documentTemplate,
    };
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();

    if (this.ref) {
      this.ref.close();
    }
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'distributor-emoney-pending-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'accountTypeLabel',
          header: 'Account Type',
          minWidth: '140px',
          filterable: false,
        },
        {
          field: 'tnxRefNo',
          header: 'Trx Ref.',
          minWidth: '160px',
          copyable: true,
          truncate: true,
          truncateLength: 30,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
          filterable: false,
        },
        {
          field: 'userName',
          header: 'Requester Name',
          minWidth: '160px',
          truncate: true,
          truncateLength: 28,
          tooltipPosition: 'top',
          filterable: false,
        },
        {
          field: 'toAccountNumber',
          header: 'To A/C',
          minWidth: '160px',
          truncate: true,
          truncateLength: 28,
          tooltipPosition: 'top',
          copyable: true,
          filterable: false,
        },
        {
          field: 'bankName',
          header: 'Bank',
          minWidth: '150px',
          truncate: true,
          truncateLength: 28,
          tooltipPosition: 'top',
          filterable: false,
        },
        {
          field: 'createdDate',
          header: 'Deposit Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
        {
          field: 'uploadedDocumentList',
          header: 'Document',
          minWidth: '200px',
          filterable: false,
          templateRef: 'documentTemplate',
        },
        {
          field: 'amountFormatted',
          header: 'Amount',
          minWidth: '150px',
          headerClass: 'text-right',
          bodyClass: 'text-right',
          filterable: false,
        },
        {
          field: 'emoneyStatusLabel',
          header: 'Status',
          minWidth: '140px',
          dataType: 'status',
          filterable: false,
        },
        {
          field: 'firstLevelApprovedBy',
          header: 'First Level Approver',
          minWidth: '170px',
          truncate: true,
          truncateLength: 28,
          tooltipPosition: 'top',
          filterable: false,
        },
        {
          field: 'firstLevelActionDate',
          header: 'First Level Action Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
        {
          field: 'firstLevelComments',
          header: 'First Level Remarks',
          minWidth: '200px',
          dataType: 'long-text',
          remarksThreshold: 15,
          remarksShowEllipsis: true,
          remarksButtonLabel: '',
          remarksPopoverTitle: 'Remarks',
          remarksButtonConfig: { severity: 'secondary', link: true },
          filterable: false,
        },
      ],
      features: {
        export: true,
        filter: true,
        showFilterChips: true,
        rowHover: true,
        clickableRows: false,
        frozenActionColumn: true,
        alignFrozenActionColumn: 'right',
      },
      actions: [
        {
          id: 'status-update',
          label: 'Approve / Reject',
          icon: 'fi fi-rs-memo-circle-check',
          severity: 'warn',
          variant: 'text',
          showLabel: false,
        },
        {
          id: 'details',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No Pending Requests Found',
      card: {
        enabled: true,
        title: 'Distributor E-Money Requests Pending Approval',
      },
      pagination: {
        rows: this.queryModel.pageSize,
        rowsPerPageOptions: [10, 20, 30, 50, 100],
        showCurrentPageReport: true,
        currentPageReportTemplate: 'Showing {first} to {last} of {totalRecords} entries',
      },
    };
  }

  setMaxToDate(event?: any) {
    const value = this.queryModel.fromDate;
    if (event) {
      this.queryModel.toDate = null;
    }

    if (!value) {
      const constraints = this.dateRangeValidationService.getInitialConstraints();
      this.minToDate = constraints.minToDate;
      return;
    }

    const result = this.dateRangeValidationService.handleFromDateSelection(value, this.queryModel.toDate);

    if (!result.isValid) {
      if (result.errorMessage) {
        this.dateRangeValidationService.showValidationError(result.errorMessage);
      }
      if (result.shouldResetFromDate) {
        this.queryModel.fromDate = null;
      }
      const constraints = this.dateRangeValidationService.getInitialConstraints();
      this.minToDate = constraints.minToDate;
      return;
    }

    if (result.shouldResetToDate) {
      this.queryModel.toDate = null;
    }

    this.maxToDate = result.constraints.maxToDate;
    this.minToDate = result.constraints.minToDate;
    this.maxFromDate = result.constraints.maxFromDate;
  }

  /**
   * Validate fromDate when it's selected
   */
  validateFromDate() {
    if (this.queryModel.fromDate) {
      const result = this.dateRangeValidationService.handleFromDateSelection(
        this.queryModel.fromDate,
        this.queryModel.toDate
      );

      if (!result.isValid) {
        if (result.errorMessage) {
          this.dateRangeValidationService.showValidationError(result.errorMessage);
        }
        if (result.shouldResetFromDate) {
          this.queryModel.fromDate = null;
        }
        const constraints = this.dateRangeValidationService.getInitialConstraints();
        this.minToDate = constraints.minToDate;
      } else {
        if (result.shouldResetToDate) {
          this.queryModel.toDate = null;
        }
        this.maxToDate = result.constraints.maxToDate;
        this.minToDate = result.constraints.minToDate;
        this.maxFromDate = result.constraints.maxFromDate;
      }
    }
  }

  resetCalenders() {
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    const constraints = this.dateRangeValidationService.getInitialConstraints();
    this.maxToDate = constraints.maxToDate;
    this.minToDate = constraints.minToDate;
    this.maxFromDate = constraints.maxFromDate;
  }

  /**
   * Validate and adjust toDate when it's selected
   */
  validateToDate() {
    const result = this.dateRangeValidationService.handleToDateSelection(
      this.queryModel.fromDate,
      this.queryModel.toDate
    );

    if (!result.isValid) {
      if (result.errorMessage) {
        this.dateRangeValidationService.showValidationError(result.errorMessage);
      }
      if (result.shouldResetToDate) {
        this.queryModel.toDate = null;
      }
    }
  }

  setDays(dayCount: number) {
    const today = new Date();
    const startDate = addDays(today, -dayCount);
    this.queryModel.fromDate = startDate;
    this.queryModel.toDate = today;
    this.setMaxToDate();
  }

  loadDynamicReportDefinition() {
    this.generateReportService
      .getDynamicReportDefinition('R-DISTRIBUTOR-PENDING-E-MONEY')
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          if (res?.responseCode === 'S100000') {
            const defs = Array.isArray(res?.data) ? res.data : [];
            const def = defs.find((d: any) => d.reportCode === 'R-DISTRIBUTOR-PENDING-E-MONEY');
            if (def) {
              this.reportDefinition = def;
              if (def.filterRangeInDays) {
                // Use filterRangeInDays value from backend
                this.filterRangeInDays = def.filterRangeInDays;
              }
            }
          }
        },
        error: () => {
          // Handle error silently or log if needed
        },
      });
  }

  validateAndRequestDownload() {
    // If no dates are selected, allow download with today's date for both fromDate and toDate
    if (!this.queryModel.fromDate || !this.queryModel.toDate) {
      const today = new Date();
      this.downloadDateRangeText = `${format(today, 'dd-MM-yyyy')} to ${format(today, 'dd-MM-yyyy')}`;
      this.showDownloadConfirmModal = true;
      return;
    }

    // Validate dates if they are selected
    const validation = this.dateRangeValidationService.validateDateRangeForDownload(
      this.queryModel.fromDate,
      this.queryModel.toDate
    );

    if (!validation.isValid) {
      if (validation.errorMessage) {
        this.dateRangeValidationService.showValidationError(validation.errorMessage);
      }
      return;
    }

    const from = new Date(this.queryModel.fromDate);
    const to = new Date(this.queryModel.toDate);
    const diffDays = differenceInDays(to, from);

    if (diffDays > this.filterRangeInDays) {
      this.alertService.showErrorMessage(
        `Download request date range cannot exceed ${this.filterRangeInDays} days. Please adjust the date range for download.`
      );
      return;
    }

    this.downloadDateRangeText = `${format(from, 'dd-MM-yyyy')} to ${format(to, 'dd-MM-yyyy')}`;
    this.showDownloadConfirmModal = true;
  }

  confirmDownload() {
    const payload: any = {
      reportCode: 'R-DISTRIBUTOR-PENDING-E-MONEY',
    };

    payload.userType = 4;

    if (this.queryModel.userIdentity) {
      payload.userIdentity = this.queryModel.userIdentity;
    }
    if (this.queryModel.bankName) {
      payload.bankName = this.queryModel.bankName;
    }
    if (this.queryModel.tnxRefNo) {
      payload.tnxRefNo = this.queryModel.tnxRefNo;
    }
    if (this.queryModel.toAccountNumber) {
      payload.toAccountNumber = this.queryModel.toAccountNumber;
    }

    // Handle date range - if no dates selected, default to today
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      const from = new Date(this.queryModel.fromDate);
      const to = new Date(this.queryModel.toDate);
      payload.fromDate = format(from, 'yyyy-MM-dd');
      payload.toDate = format(to, 'yyyy-MM-dd');
    } else {
      // Default to today if no date is selected
      const today = new Date();
      payload.fromDate = format(today, 'yyyy-MM-dd');
      payload.toDate = format(today, 'yyyy-MM-dd');
    }

    this.generateReportService
      .generateDynamicReport(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.showDownloadConfirmModal = false;
          if (res?.responseCode === 'S100000') {
            this.alertService.showSuccessMessage(res.responseMessage || 'Report generation requested successfully');
          } else {
            this.alertService.showErrorMessage(res?.responseMessage || 'Failed to request report generation');
          }
        },
        error: () => {
          this.showDownloadConfirmModal = false;
          // this.alertService.showErrorMessage('Error requesting report generation');
        },
      });
  }

  cancelDownload() {
    this.showDownloadConfirmModal = false;
  }

  onDownloadRequest() {
    this.validateAndRequestDownload();
  }

  protected getList() {
    this.isLoading = true;
    this.queryModel.userType = 4;

    // Create a copy of queryModel for API call with formatted dates
    const apiQuery = { ...this.queryModel };

    // Format dates for API if they exist
    if (apiQuery.fromDate) {
      const fromDate = new Date(apiQuery.fromDate);
      apiQuery.fromDate = format(fromDate, 'yyyy-MM-dd');
    }

    if (apiQuery.toDate) {
      const toDate = new Date(apiQuery.toDate);
      apiQuery.toDate = format(toDate, 'yyyy-MM-dd');
    }

    this.emoneyService
      .queryChecker(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.requestList = res.body.data.data.map((item: any, index: number) => ({
            ...item,
            rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            accountTypeLabel: getUserTypeLabel(item.userType),
            amountFormatted: this.formatNumberWithFourDecimals(item.amount),
            documentCountText: this.getDocumentCountText(item),
            emoneyStatusLabel: StatusUtils.getStatusLabel('emoney', item.status),
          }));
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }

  protected loadData(event: DataTableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event as any, this.queryModel),
    };
    this.getList();
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        this.loadData(lazyEvent);
        break;
      }

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'export':
        this.onDownloadRequest();
        break;

      case 'action':
        if (event.action === 'status-update' && event.data) {
          this.updateRequestStatus(event.data);
        } else if (event.action === 'details' && event.data) {
          const request = event.data as any;
          this.router.navigate(['/admin/distributor/e-money/details'], {
            queryParams: { level: 2 },
            state: { selectedRequest: request, showStatusUpdateAction: true },
          });
        }
        break;

      case 'filterRemove':
        if (event.filterKey) {
          const key = event.filterKey;
          if (key === 'fromDate' || key === 'toDate') {
            this.queryModel.fromDate = null;
            this.queryModel.toDate = null;
          } else {
            (this.queryModel as any)[key] = null;
          }
          if (this.advancedFilter) {
            this.advancedFilter.removeFilter(key);
          }
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.onAdvancedFilterReset();
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'bankName',
          label: 'Bank',
          type: 'select',
          options: this.bankList,
        },
        {
          key: 'userIdentity',
          label: 'User Identity',
          type: 'text',
          placeholder: 'User Identity',
        },
        {
          key: 'tnxRefNo',
          label: 'Transaction Ref No',
          type: 'text',
          placeholder: 'Transaction Ref No',
        },
        {
          key: 'toAccountNumber',
          label: 'To Account Number',
          type: 'text',
          placeholder: 'To Account Number',
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
      ];

      const fromDate = this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null;
      const toDate = this.queryModel.toDate ? new Date(this.queryModel.toDate) : null;

      this.initialFilterValues = {
        bankName: this.queryModel.bankName || null,
        userIdentity: this.queryModel.userIdentity || null,
        tnxRefNo: this.queryModel.tnxRefNo || null,
        toAccountNumber: this.queryModel.toAccountNumber || null,
        dateRange: fromDate && toDate ? [fromDate, toDate] : null,
      };
    }
    this.advancedFilter.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;

    const from = f['fromDate'] ? new Date(f['fromDate']) : null;
    const to = f['toDate'] ? new Date(f['toDate']) : null;

    if (from && to) {
      const validation = this.dateRangeValidationService.validateDateRangeForFilter(from, to);
      if (!validation.isValid) {
        if (validation.errorMessage) {
          this.dateRangeValidationService.showValidationError(validation.errorMessage);
        }
        return;
      }
    }

    const current = this.queryModel;
    this.queryModel = new IEmoneyRequestFilter(current.pageNumber, current.pageSize);
    this.queryModel.bankName = f['bankName'] ?? null;
    this.queryModel.userIdentity = f['userIdentity'] ?? null;
    this.queryModel.tnxRefNo = f['tnxRefNo'] ?? null;
    this.queryModel.toAccountNumber = f['toAccountNumber'] ?? null;
    this.queryModel.fromDate = from;
    this.queryModel.toDate = to;
    this.queryModel.userType = 4;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
    this.queryModel.userType = 4;
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }

  // Public method to refresh data (can be called from template)
  refreshData() {
    this.getList();
  }

  /**
   * Download documents using the reusable service
   */
  protected downloadAllDocuments(request: any): void {
    if (!request?.uploadedDocumentList?.length || !request?.tnxRefNo) {
      this.alertService.showErrorMessage('No documents available for download');
      return;
    }

    const downloadRequest: DownloadRequest = {
      documents: request.uploadedDocumentList.map((doc: any) => ({
        path: doc.path,
        type: doc.type,
        fileName: doc.fileName,
      })),
      referenceId: request.tnxRefNo,
      entityName: 'documents',
    };

    this.documentDownloadService
      .downloadDocuments(downloadRequest)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: () => {
          // Download completed successfully - service handles success messages
        },
        error: () => {
          // Download failed - service handles error messages
        },
      });
  }

  /**
   * Get download button text using the service
   */
  protected getDocumentCountText(request: any): string {
    const count = request?.uploadedDocumentList?.length || 0;
    const downloadId = request?.tnxRefNo || '';
    return this.documentDownloadService.getDownloadButtonText(count, downloadId);
  }

  /**
   * Get download tooltip using the service
   */
  protected getDownloadTooltip(request: any): string {
    const count = request?.uploadedDocumentList?.length || 0;
    const downloadId = request?.tnxRefNo || '';
    return this.documentDownloadService.getDownloadTooltip(count, downloadId);
  }

  /**
   * Check if documents are currently downloading
   */
  protected isDocumentsDownloading(request: any): boolean {
    const downloadId = request?.tnxRefNo || '';
    return this.documentDownloadService.isDownloadingSync(downloadId);
  }

  show(content: string, header: string) {
    this.ref = this.dialogService.open(DistributorEmoneyTableDetailsComponent, {
      data: {
        content: content,
      },
      header: header,
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }

  updateRequestStatus(request: any) {
    this.selectedRequest = request;
    this.displayDialog = true;
  }

  onApprove() {
    if (this.remarks?.trim()) {
      const payload = {
        id: this.selectedRequest.id,
        status: 4,
        comments: this.remarks,
      };
      this.emoneyService
        .updateStatus(payload)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = ITEMS_PER_PAGE;
            this.getList();
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          },
        });
      this.displayDialog = false;
      this.remarks = '';
    }
  }

  onReject() {
    if (this.remarks?.trim()) {
      const payload = {
        id: this.selectedRequest.id,
        status: 5,
        comments: this.remarks,
      };
      this.emoneyService
        .updateStatus(payload)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = ITEMS_PER_PAGE;
            this.getList();
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          },
        });
      this.displayDialog = false;
      this.remarks = '';
    }
  }

  getBankList() {
    this.emoneyService
      .bankList()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.bankList = res.body.data.map((bank: any) => ({
              label: bank.bankName,
              value: bank.bankName,
            }));
          } else {
            this.alertService.showCommonAlertMessage('Failed to load banks', 'ERROR');
          }
        },
      });
  }

  /**
   * Get user type label based on userType value
   * For now, we'll default to 'Distributor' since this is distributor pending list
   * In future, if API provides userType field, we can map it properly
   */
  getUserTypeLabel(userType?: string | number): string {
    if (!userType) {
      return 'Distributor'; // Default for distributor pending list
    }
    const typeStr = String(userType);
    const userTypeObj = USER_TYPE_LIST.find((type) => type.value === typeStr);
    return userTypeObj?.label || 'Distributor';
  }
}
