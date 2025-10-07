import { Component, Input, OnInit, OnDestroy, ViewChild, ChangeDetectorRef } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Table } from 'primeng/table';
import { CommonService } from 'src/app/shared/services/common.service';
import { QueryModel } from 'src/app/shared/common/query.model';

const ITEMS_PER_PAGE = 10;

class OperatorActivityFilter extends QueryModel {
  action?: string | null = null;
  actor?: string | null = null;
  fromDate?: any | null = null;
  toDate?: any | null = null;

  constructor(pageNo: number = 0, size: number = ITEMS_PER_PAGE) {
    super(pageNo, size);
  }
}

interface OperatorActivityApiResponse {
  id: number;
  timestamp: string;
  actor: string;
  action: string;
  resource: string;
  ipAddress: string;
  deviceInfo: string;
  additionalInfo: string;
}

interface MappedOperatorActivity {
  id: number;
  activityType: string;
  operatorName: string;
  description: string;
  activityDate: string;
  ipAddress: string;
  deviceInfo: string;
  originalAction: string;
  originalResource: string;
}

@Component({
  selector: 'app-operator-activity-tab',
  templateUrl: './operator-activity-tab.component.html',
  styleUrls: ['./operator-activity-tab.component.scss']
})
export class OperatorActivityTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() userDetails: any = {};
  @Input() isLoading: boolean = false;
  @ViewChild('dataTable') dataTable!: Table;

  activities: OperatorActivityApiResponse[] = [];
  totalRecords: number = 0;
  pageSize: number = ITEMS_PER_PAGE;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';
  private isResetting = false; // Flag to prevent pagination during reset

  // Query model for filtering and pagination
  queryModel: OperatorActivityFilter = new OperatorActivityFilter();

  // Modal properties
  showActivityDetails: boolean = false;
  selectedActivity: OperatorActivityApiResponse | null = null;

  activityTypeOptions = [
    { label: 'All Types', value: '' },
    { label: 'User Audit Log View', value: 'VIEW_USER_AUDIT_LOG' },
    { label: 'Transaction History View', value: 'VIEW_TRANSACTION_HISTORY' },
    { label: 'Device Details View', value: 'VIEW_DEVICE_DETAILS' },
    { label: 'Profile Limits View', value: 'VIEW_CUSTOMER_PROFILE_LIMITS' },
    { label: 'Customer Profile View', value: 'VIEW_CUSTOMER_PROFILE' },
    { label: 'Account Status History View', value: 'VIEW_ACCOUNT_STATUS_HISTORY' },
    { label: 'Complain List View', value: 'VIEW_COMPLAIN_LIST' },
    { label: 'Profile Update', value: 'PROFILE_UPDATE' },
    { label: 'Status Change', value: 'STATUS_CHANGE' },
    { label: 'Limit Update', value: 'LIMIT_UPDATE' },
    { label: 'Block/Unblock', value: 'BLOCK_UNBLOCK' },
    { label: 'PIN Reset', value: 'PIN_RESET' }
  ];

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private commonService: CommonService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    if (this.userIdentity) {
      this.loadOperatorActivities();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadOperatorActivities(): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    // Clean query model by removing null/empty values
    const queryParams = this.cleanQueryModel();

    this.customerCareService
      .getOperatorActivities(this.userIdentity, queryParams)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;
          if (response && response.responseCode === 'S100000') {
            this.hasError = false;
            this.errorMessage = '';
            // Store raw API response data
            this.activities = response.data?.data || [];
            this.totalRecords = response.data?.totalItems || 0;
          } else {
            this.hasError = true;
            this.errorMessage = response?.responseMessage || 'Failed to load operator activities';
            this.alertService.showErrorMessage(this.errorMessage);
            this.activities = [];
            this.totalRecords = 0;
          }
        },
        error: (err) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading operator activities';
          this.activities = [];
          this.totalRecords = 0;
          console.error('Failed to load operator activities:', err);
          this.alertService.showErrorMessage(this.errorMessage);
        }
      });
  }

  private hasFilterValues(): boolean {
    return !!(this.queryModel.action ||
              this.queryModel.actor?.toString().trim() ||
              this.queryModel.fromDate ||
              this.queryModel.toDate);
  }

  onFieldChange(event: string, field: keyof OperatorActivityFilter) {
    (this.queryModel as any)[field] = event.trim();

    if (!(this.queryModel[field] as string)) {
      (this.queryModel as any)[field] = null;
    }
  }

  private cleanQueryModel(): any {
    const cleaned: any = {
      pageNumber: this.queryModel.pageNumber,
      pageSize: this.queryModel.pageSize,
      sortBy: this.queryModel.sortBy,
      sortOrder: this.queryModel.sortOrder
    };

    if (this.queryModel.action) {
      cleaned.action = this.queryModel.action;
    }

    if (this.queryModel.actor?.toString().trim()) {
      cleaned.actor = this.queryModel.actor;
    }

    if (this.queryModel.fromDate) {
      cleaned.fromDate = this.queryModel.fromDate;
    }

    if (this.queryModel.toDate) {
      cleaned.toDate = this.queryModel.toDate;
    }

    return cleaned;
  }

  protected onFilter(op?: OverlayPanel, event?: Event): void {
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

    this.loadOperatorActivities();
    if (op) {
      op.hide();
    }
  }

  protected onReset(op?: OverlayPanel, event?: Event): void {
    if (!this.hasFilterValues()) {
      this.alertService.showWarningMessage('No filters are applied to reset.');
      return;
    }

    // Follow transaction history pattern
    this.isResetting = true;
    this.queryModel = new OperatorActivityFilter();
    this.loadOperatorActivities();

    if (this.dataTable) {
      this.dataTable.reset();
    }

    this.isResetting = false;
    if (op) {
      op.hide();
    }
  }

  protected loadData(event: LazyLoadEvent): void {
    // Skip if we're in the middle of a reset operation
    if (this.isResetting) {
      return;
    }

    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };

    this.loadOperatorActivities();
  }

  mapActionToActivityType(action: string): string {
    // Map specific actions to more user-friendly names
    const actionMappings: { [key: string]: string } = {
      'VIEW_USER_AUDIT_LOG': 'User Audit Log View',
      'VIEW_TRANSACTION_HISTORY': 'Transaction History View',
      'VIEW_DEVICE_DETAILS': 'Device Details View',
      'VIEW_CUSTOMER_PROFILE_LIMITS': 'Profile Limits View',
      'VIEW_CUSTOMER_PROFILE': 'Customer Profile View',
      'VIEW_ACCOUNT_STATUS_HISTORY': 'Account Status History View',
      'VIEW_COMPLAIN_LIST': 'Complain List View',
      'PROFILE_UPDATE': 'Profile Update',
      'STATUS_CHANGE': 'Status Change',
      'LIMIT_UPDATE': 'Limit Update',
      'BLOCK_UNBLOCK': 'Block/Unblock',
      'PIN_RESET': 'PIN Reset'
    };

    // Return mapped name if available, otherwise format the original action
    return actionMappings[action] || action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  viewActivityDetails(activity: OperatorActivityApiResponse): void {
    this.selectedActivity = activity;
    this.showActivityDetails = true;
  }
}
