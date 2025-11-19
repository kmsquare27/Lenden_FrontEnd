import { AfterViewInit, Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { addDays, differenceInDays, format } from 'date-fns';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { EMONEY_STATUS, formatNumberWithFourDecimals, getUserTypeLabel } from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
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
  @ViewChild('userTypeTemplate') userTypeTemplate!: TemplateRef<any>;
  @ViewChild('firstLevelActionDateTemplate') firstLevelActionDateTemplate!: TemplateRef<any>;

  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];
  customTemplates: { [key: string]: TemplateRef<any> } = {};

  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
  requestList: any[] = [];
  loading = false;
  bankList: { label: string; value: string }[] = [];
  totalSize = 0;

  maxToDate: Date = new Date();
  minToDate: Date = new Date();
  maxFromDate: Date = new Date();

  ref: DynamicDialogRef | any;
  emoneyStatus = EMONEY_STATUS;
  displayDialog: boolean = false;
  selectedRequest: any = null;
  remarks: string = '';
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  getUserTypeLabel = getUserTypeLabel;
  reportDefinition: any = null;
  filterRangeInDays: number = 31;
  showDownloadConfirmModal: boolean = false;
  downloadDateRangeText: string = '';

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
    // Set up custom templates after view initialization
    if (this.documentTemplate) {
      this.customTemplates['documentTemplate'] = this.documentTemplate;
    }
    if (this.userTypeTemplate) {
      this.customTemplates['userTypeTemplate'] = this.userTypeTemplate;
    }
    if (this.firstLevelActionDateTemplate) {
      this.customTemplates['firstLevelActionDateTemplate'] = this.firstLevelActionDateTemplate;
    }
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'distributor-emoney-request-pending-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'userType',
          header: 'Account Type',
          minWidth: '120px',
          filterable: false,
          templateRef: 'userTypeTemplate',
        },
        {
          field: 'tnxRefNo',
          header: 'Trx Ref.',
          minWidth: '150px',
          filterable: false,
          copyable: true,
          truncate: true,
          truncateLength: 30,
        },
        {
          field: 'userName',
          header: 'Requester Name',
          minWidth: '150px',
          filterable: false,
          truncate: true,
          truncateLength: 28,
        },
        {
          field: 'toAccountNumber',
          header: 'To A/C',
          minWidth: '150px',
          filterable: false,
          truncate: true,
          truncateLength: 28,
        },
        {
          field: 'bankName',
          header: 'Bank',
          minWidth: '150px',
          filterable: false,
          truncate: true,
          truncateLength: 28,
        },
        {
          field: 'createdDate',
          header: 'Deposit Date',
          minWidth: '120px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
        {
          field: 'document',
          header: 'Document',
          minWidth: '200px',
          filterable: false,
          templateRef: 'documentTemplate',
        },
        {
          field: 'amount',
          header: 'Amount',
          minWidth: '150px',
          dataType: 'number',
          filterable: false,
        },
        {
          field: 'status',
          header: 'Status',
          minWidth: '150px',
          dataType: 'badge',
          badgeSeverityMap: {
            Pending: 'warn',
            'Checker Approved': 'success',
            'Checker Rejected': 'danger',
            Approved: 'success',
            Rejected: 'danger',
            Failed: 'danger',
          },
          filterable: false,
        },
        {
          field: 'firstLevelApprovedBy',
          header: 'First Level Approver',
          minWidth: '150px',
          filterable: false,
          truncate: true,
          truncateLength: 28,
        },
        {
          field: 'firstLevelActionDate',
          header: 'First Level Action Date',
          minWidth: '120px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
          templateRef: 'firstLevelActionDateTemplate',
        },
        {
          field: 'firstLevelComments',
          header: 'First Level Remarks',
          minWidth: '150px',
          dataType: 'long-text',
          remarksThreshold: 15,
          remarksShowEllipsis: true,
          remarksButtonLabel: '',
          remarksPopoverTitle: 'First Level Remarks',
          remarksButtonConfig: { severity: 'secondary', link: true },
          filterable: false,
        },
      ],
      features: {
        export: true,
        filter: true,
        rowHover: true,
        frozenActionColumn: true,
        alignFrozenActionColumn: 'right',
      },
      actions: [
        {
          id: 'approve-reject',
          label: 'Approve or Reject',
          icon: 'fi fi-rs-memo-circle-check',
          severity: 'warn',
          variant: 'text',
          showLabel: false,
        },
        {
          id: 'details',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'info',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No pending requests found.',
      card: {
        enabled: true,
        title: 'Distributor E-Money Requests Pending Approval',
      },
    };
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();

    if (this.ref) {
      this.ref.close();
    }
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
          // Error handling not required for this operation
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
        error: (_err) => {
          this.showDownloadConfirmModal = false;
          this.alertService.showErrorMessage('Error requesting report generation');
        },
      });
  }

  cancelDownload() {
    this.showDownloadConfirmModal = false;
  }

  onDownloadRequest() {
    this.validateAndRequestDownload();
  }

  getList(): void {
    this.loading = true;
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
          this.requestList = (res.body.data.data ?? []).map((item: any, index: number) => {
            const statusLabel = this.getEmoneyStatus(item.status);
            return {
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
              status: statusLabel || item.status,
            };
          });
          this.loading = false;
        },
        error: (_err: any) => {
          this.loading = false;
        },
      });
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event;
        this.queryModel = {
          ...this.commonService.getPaginationQuery(lazyEvent as any, this.queryModel),
        };
        this.getList();
        break;
      }

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'export':
        this.validateAndRequestDownload();
        break;

      case 'action':
        if (event.action) {
          this.handleRowAction(event.action, event.data);
        }
        break;

      case 'rowClick':
        // Handle row click if needed
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.appliedFilters = this.appliedFilters.filter((f) => f.key !== event.filterKey);
          if (event.filterKey === 'bankName') this.queryModel.bankName = undefined;
          if (event.filterKey === 'userIdentity') this.queryModel.userIdentity = undefined;
          if (event.filterKey === 'tnxRefNo') this.queryModel.tnxRefNo = undefined;
          if (event.filterKey === 'toAccountNumber') this.queryModel.toAccountNumber = undefined;
          if (event.filterKey === 'fromDate') this.queryModel.fromDate = undefined;
          if (event.filterKey === 'toDate') this.queryModel.toDate = undefined;
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters': {
        this.appliedFilters = [];
        this.queryModel = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
        const constraints = this.dateRangeValidationService.getInitialConstraints();
        this.maxToDate = constraints.maxToDate;
        this.minToDate = constraints.minToDate;
        this.maxFromDate = constraints.maxFromDate;
        this.getList();
        break;
      }
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'bankName',
          label: 'Select Bank',
          type: 'select',
          placeholder: 'Select Bank',
          options: this.bankList,
          optionLabel: 'label',
          optionValue: 'value',
        },
        {
          key: 'userIdentity',
          label: 'User Identity',
          type: 'text',
          placeholder: 'User Identity',
          maxLength: 30,
        },
        {
          key: 'tnxRefNo',
          label: 'Transaction Ref No',
          type: 'text',
          placeholder: 'Transaction Ref No',
          maxLength: 50,
        },
        {
          key: 'toAccountNumber',
          label: 'To Account Number',
          type: 'text',
          placeholder: 'To Account Number',
          maxLength: 50,
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
          dateFormat: 'YYYY-MM-DD',
        },
      ];

      this.initialFilterValues = {
        bankName: this.queryModel.bankName || null,
        userIdentity: this.queryModel.userIdentity || null,
        tnxRefNo: this.queryModel.tnxRefNo || null,
        toAccountNumber: this.queryModel.toAccountNumber || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;

    // Validate date range if both dates are selected
    if (f['fromDate'] && f['toDate']) {
      const validation = this.dateRangeValidationService.validateDateRangeForFilter(f['fromDate'], f['toDate']);

      if (!validation.isValid) {
        if (validation.errorMessage) {
          this.dateRangeValidationService.showValidationError(validation.errorMessage);
        }
        return;
      }
    }

    this.queryModel.bankName = f['bankName'] ?? undefined;
    this.queryModel.userIdentity = f['userIdentity'] ?? undefined;
    this.queryModel.tnxRefNo = f['tnxRefNo'] ?? undefined;
    this.queryModel.toAccountNumber = f['toAccountNumber'] ?? undefined;
    this.queryModel.fromDate = f['fromDate'] ?? undefined;
    this.queryModel.toDate = f['toDate'] ?? undefined;
    this.queryModel.pageNumber = 0;

    // Build applied filters for display
    this.appliedFilters = [];
    if (f['bankName']) {
      this.appliedFilters.push({
        key: 'bankName',
        label: 'Bank',
        value: f['bankName'],
      });
    }
    if (f['userIdentity']) {
      this.appliedFilters.push({
        key: 'userIdentity',
        label: 'User Identity',
        value: f['userIdentity'],
      });
    }
    if (f['tnxRefNo']) {
      this.appliedFilters.push({
        key: 'tnxRefNo',
        label: 'Transaction Ref No',
        value: f['tnxRefNo'],
      });
    }
    if (f['toAccountNumber']) {
      this.appliedFilters.push({
        key: 'toAccountNumber',
        label: 'To Account Number',
        value: f['toAccountNumber'],
      });
    }
    if (f['fromDate']) {
      this.appliedFilters.push({
        key: 'fromDate',
        label: 'From Date',
        value: f['fromDate'],
      });
    }
    if (f['toDate']) {
      this.appliedFilters.push({
        key: 'toDate',
        label: 'To Date',
        value: f['toDate'],
      });
    }

    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
    this.appliedFilters = [];
    const constraints = this.dateRangeValidationService.getInitialConstraints();
    this.maxToDate = constraints.maxToDate;
    this.minToDate = constraints.minToDate;
    this.maxFromDate = constraints.maxFromDate;
    this.getList();
  }

  handleRowAction(actionId: string, rowData: any): void {
    if (actionId === 'approve-reject') {
      this.updateRequestStatus(rowData);
    } else if (actionId === 'details') {
      this.router.navigate(['/admin/distributor/e-money/details'], {
        queryParams: { level: 2 },
        state: { selectedRequest: rowData, showStatusUpdateAction: true },
      });
    }
  }

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el) => el.value == value)?.label ?? '';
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
          error: (_err) => {
            this.alertService.showCommonAlertMessage(_err.error.responseMessage, _err.error.responseCode);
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
          error: (_err) => {
            this.alertService.showCommonAlertMessage(_err.error.responseMessage, _err.error.responseCode);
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
        error: () => {
          // Error handling not required for this operation
        },
      });
  }
}
