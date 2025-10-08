import { Component, Input, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent, ConfirmationService } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Table } from 'primeng/table';
import { CommonService } from 'src/app/shared/services/common.service';
import { QueryModel } from 'src/app/shared/common/query.model';

const ITEMS_PER_PAGE = 10;

class ResetPinHistoryFilter extends QueryModel {
  pinChangedBy?: string | null = null;
  fromDate?: any | null = null;
  toDate?: any | null = null;

  constructor(pageNo: number = 0, size: number = ITEMS_PER_PAGE) {
    super(pageNo, size);
  }
}

@Component({
  selector: 'app-reset-pin-history-tab',
  templateUrl: './reset-pin-history-tab.component.html',
  styleUrls: ['./reset-pin-history-tab.component.scss'],
})
export class ResetPinHistoryTabComponent implements OnInit, OnDestroy {
  @ViewChild('dataTable') dataTable!: Table;
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;

  // Replace old properties with modern pattern
  queryModel: ResetPinHistoryFilter = new ResetPinHistoryFilter();
  private isResetting = false;

  // Keep existing data properties
  pinResetHistory: any[] = [];
  totalRecords: number = 0;
  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';
  isResettingPin: boolean = false;
  currentDate = new Date(); // For date validation

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    if (this.userIdentity) {
      this.loadPinResetHistoryData();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadPinResetHistoryData(): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    // Clean query model by removing null/empty values
    const queryParams = this.cleanQueryModel();

    this.customerCareService
      .getPinResetHistory({
        userIdentity: this.userIdentity,
        ...queryParams
      })
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;

          if (response && response.responseCode === 'S100000') {
            this.hasError = false;
            this.errorMessage = '';
            this.pinResetHistory = response.data?.data || [];
            this.totalRecords = response.data?.totalItems || 0;
          } else {
            this.hasError = true;
            this.errorMessage = response?.responseMessage || 'Failed to load PIN reset history';
            this.alertService.showErrorMessage(this.errorMessage);
          }
        },
        error: (error) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading PIN reset history';
          this.pinResetHistory = [];
          this.totalRecords = 0;
          console.error('PIN reset history error:', error);
          this.alertService.showErrorMessage(this.errorMessage);
        }
      });
  }

  // NEW: Add Query Model Cleaning Method
  private cleanQueryModel(): any {
    const cleaned: any = {
      pageNumber: this.queryModel.pageNumber,
      pageSize: this.queryModel.pageSize,
      sortBy: this.queryModel.sortBy,
      sortOrder: this.queryModel.sortOrder
    };

    if (this.queryModel.fromDate) {
      cleaned.fromDate = this.queryModel.fromDate;
    }

    if (this.queryModel.toDate) {
      cleaned.toDate = this.queryModel.toDate;
    }

    if (this.queryModel.pinChangedBy?.trim()) {
      cleaned.pinChangedBy = this.queryModel.pinChangedBy.trim();
    }

    return cleaned;
  }

  hasPinResetData(): boolean {
    return this.pinResetHistory && this.pinResetHistory.length > 0;
  }

  formatDateTime(dateString: string): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Dhaka',
    });
  }

  resetUserPin(): void {
    if (!this.userIdentity) {
      this.alertService.showErrorMessage(
        'User identity is required to reset PIN'
      );
      return;
    }

    this.confirmationService.confirm({
      message: 'Are you sure you want to reset the PIN for this user?',
      header: 'Reset PIN Confirmation',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger p-button-sm',
      rejectButtonStyleClass: 'p-button-secondary p-button-outlined p-button-sm',
      acceptLabel: 'Yes, Reset PIN',
      rejectLabel: 'Cancel',
      accept: () => {
        this.performPinReset();
      }
    });
  }

  private performPinReset(): void {
    this.isResettingPin = true;

    this.customerCareService
      .resetUserPin(this.userIdentity)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isResettingPin = false;
          if (
            response &&
            response.responseCode === 'S100000'
          ) {
            this.alertService.showSuccessMessage(
              'PIN reset request submitted successfully'
            );
            // Reload the history to show the new reset record
            this.loadPinResetHistoryData();
          } else {
            this.alertService.showErrorMessage(
              response?.responseMessage || 'Failed to reset PIN'
            );
          }
        },
        error: (error) => {
          this.isResettingPin = false;
          console.error('PIN reset error:', error);
          this.alertService.showErrorMessage(
            'An error occurred while resetting PIN'
          );
        },
      });
  }

  private hasFilterValues(): boolean {
    return !!(this.queryModel.fromDate ||
              this.queryModel.toDate ||
              this.queryModel.pinChangedBy?.trim());
  }

  // Filter Method - following transaction history pattern
  protected onFilter(op: OverlayPanel, event: Event): void {
    if (!this.hasFilterValues()) {
      this.alertService.showWarningMessage('Please select or enter at least one filter criteria to search.');
      return;
    }

    // Handle date formatting if dates are provided
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate
        ? this.queryModel.fromDate.toISOString().split('T')[0]
        : null;
      this.queryModel.toDate = this.queryModel.toDate
        ? this.queryModel.toDate.toISOString().split('T')[0]
        : null;
    }

    // Reset pagination when filtering
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = ITEMS_PER_PAGE;

    // Reset the table pagination to page 1
    if (this.dataTable) {
      this.dataTable.first = 0;
    }

    this.loadPinResetHistoryData();
    op.hide();
  }

  // Reset Method - following transaction history pattern
  protected onReset(op: OverlayPanel, event: Event): void {
    if (!this.hasFilterValues()) {
      this.alertService.showWarningMessage('No filters are applied to reset.');
      return;
    }

    // Follow transaction history component pattern
    this.isResetting = true;
    this.queryModel = new ResetPinHistoryFilter();
    this.loadPinResetHistoryData();

    if (this.dataTable) {
      this.dataTable.reset();
    }

    this.isResetting = false;
    op.hide();
  }  // Load Data Method - following transaction history pattern
  protected loadData(event: LazyLoadEvent): void {
    // Skip if we're in the middle of a reset operation
    if (this.isResetting) {
      return;
    }

    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };

    this.loadPinResetHistoryData();
  }}
