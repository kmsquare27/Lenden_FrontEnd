import { Component, Input, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Table } from 'primeng/table';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { QueryModel } from 'src/app/shared/common/query.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { USER_STATUS } from 'src/app/shared/common/common.constant';

const ITEMS_PER_PAGE = 10;

class AccountStatusHistoryFilter extends QueryModel {
  fromDate?: any | null = null;
  toDate?: any | null = null;
  statusType?: string | null = null;
  changedBy?: string | null = null;

  userIdentity: string | number | null = null;

  constructor(pageNo: number = 0, size: number = ITEMS_PER_PAGE) {
    super(pageNo, size);
  }
}

interface AccountStatusItem {
  id?: number;
  userIdentity?: string;
  type?: string;
  reason?: string;
  changedBy?: string;
  createdDate?: string;
  createdBy?: string;
  updatedDate?: string;
  updatedBy?: string;
}

@Component({
  selector: 'app-block-status-tab',
  templateUrl: './block-status-tab.component.html',
  styleUrls: ['./block-status-tab.component.scss']
})
export class BlockStatusTabComponent implements OnInit, OnDestroy {
  @Input() userDetails: any = {};
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;
  @ViewChild('dataTable') dataTable!: Table;

  accountStatusList: AccountStatusItem[] = [];
  totalRecords: number = 0;
  pageSize: number = ITEMS_PER_PAGE;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Query model for filtering and pagination
  queryModel: AccountStatusHistoryFilter = new AccountStatusHistoryFilter();

  // Status type options for filter
  statusTypeOptions = USER_STATUS;

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private commonService: CommonService
  ) { }

  ngOnInit(): void {
    if (this.userIdentity) {
      this.queryModel.userIdentity = this.userIdentity;
      this.loadAccountStatusHistory();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadAccountStatusHistory(): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    this.customerCareService
      .getAccountStatusHistory(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;

          if (response && response.responseCode === 'S100000') {
            this.accountStatusList = response.data?.data || [];
            this.totalRecords = response.data?.totalItems || 0;
          } else {
            this.hasError = true;
            this.errorMessage = response?.responseMessage || 'Failed to load account status history';
            this.alertService.showErrorMessage(this.errorMessage);
          }
        },
        error: (error) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading account status history';
          this.accountStatusList = [];
          this.totalRecords = 0;
          console.error('Account status history error:', error);
          this.alertService.showErrorMessage(this.errorMessage);
        }
      });
  }

  loadData(event: LazyLoadEvent): void {
    if (event) {
      this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) };
    }
    this.loadAccountStatusHistory();
  }

  onFieldChange(value: any, field: string): void {
    (this.queryModel as any)[field] = value?.trim();
  }

  getStatusBadgeClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
        return 'badge-success';
      case 'ACCOUNT CLOSED':
        return 'badge-danger';
      case 'ACCOUNT TEMPORARY BLOCKED':
        return 'badge-warning';
      case 'ACCOUNT PERMANENTLY BLOCKED':
        return 'badge-danger';
      case 'ACCOUNT SUSPENDED':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  protected onFilter(op: OverlayPanel, event: Event): void {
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

    this.queryModel.pageNumber = 0;

    // Reset the table pagination to page 1
    if (this.dataTable) {
      this.dataTable.first = 0;
    }

    this.loadAccountStatusHistory();
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.queryModel = new AccountStatusHistoryFilter(0, ITEMS_PER_PAGE);

    // Reset the table pagination
    if (this.dataTable) {
      this.dataTable.reset();
    }

    this.loadAccountStatusHistory();
    op.hide();
  }
}
