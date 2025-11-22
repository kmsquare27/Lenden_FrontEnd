import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { addDays, differenceInDays, format } from 'date-fns';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { Subject, takeUntil } from 'rxjs';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
  USER_TYPE_LIST,
  getUserTypeLabel,
} from 'src/app/shared/common/common.constant';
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
export class DistributorEmoneyRequestPendingListComponent implements OnInit, OnDestroy {
  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
  requestList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  bankList: { label: string; value: string }[] = [];
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;

  today: Date = new Date();
  maxToDate: Date = new Date();
  minToDate: Date = new Date();
  maxFromDate: Date = new Date();
  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];
  ref: DynamicDialogRef | any;
  emoneyStatus = EMONEY_STATUS;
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
    this.getBankList();
    this.getList();
    this.loadDynamicReportDefinition();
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
          this.requestList = [...res.body.data.data];
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel) {
    // Validate date range if both dates are selected
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      const validation = this.dateRangeValidationService.validateDateRangeForFilter(
        this.queryModel.fromDate,
        this.queryModel.toDate
      );

      if (!validation.isValid) {
        if (validation.errorMessage) {
          this.dateRangeValidationService.showValidationError(validation.errorMessage);
        }
        return;
      }
    }

    if (
      this.queryModel.bankName ||
      this.queryModel.userIdentity ||
      this.queryModel.tnxRefNo ||
      this.queryModel.toAccountNumber ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel) {
    this.maxToDate = new Date();
    this.queryModel = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  // Public method to refresh data (can be called from template)
  refreshData() {
    this.getList();
  }

  closeCommentForm(op: OverlayPanel, event: any) {
    event.preventDefault();
    op.hide();
    this.comments = '';
  }

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el) => el.value == value)?.label ?? '';
  }

  getEmoneyStatusClass(value: any): string {
    const key = String(value);
    return EMONEY_STATUS_STYLE[key] ?? 'bg-blue-100 text-blue-800';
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
