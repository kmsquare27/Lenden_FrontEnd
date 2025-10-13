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

class AuditLogFilter extends QueryModel {
  fromDate?: any | null = null;
  toDate?: any | null = null;
  activityTypeCode?: string | null = null;
  activityStatusCode?: string | null = null;

  constructor(pageNo: number = 0, size: number = ITEMS_PER_PAGE) {
    super(pageNo, size);
  }
}

interface AuditLogItem {
  activityTypeName?: string;
  activityTypeCode?: string;
  activityStatus?: string;
  activityStatusCode?: string;
  activityDate?: string;
  userIdentity?: string;
  metaData?: string;
  request?: string;
  response?: string;
  error?: string;
}

@Component({
  selector: 'app-audit-log-tab',
  templateUrl: './audit-log-tab.component.html',
  styleUrls: ['./audit-log-tab.component.scss']
})
export class AuditLogTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;
  @ViewChild('dataTable') dataTable!: Table;

  auditLogs: AuditLogItem[] = [];
  totalRecords: number = 0;
  pageSize: number = ITEMS_PER_PAGE;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Query model for filtering and pagination
  queryModel: AuditLogFilter = new AuditLogFilter();

  // Activity Details Modal
  showActivityDetailsModal = false;
  selectedActivity: AuditLogItem | null = null;

  // Activity type options for filter (based on actual response data)
  activityTypeOptions = [
    { label: 'All Activity Types', value: null },
    { label: 'Login', value: 'LG101' },
    { label: 'Merchant Payment', value: 'WALLET_TRANSFER_C_M' },
    { label: 'Cash In', value: 'CASH_IN' },
    { label: 'Cash Out', value: 'CASH_OUT' },
    { label: 'Send Money', value: 'SEND_MONEY' },
    { label: 'Mobile Recharge', value: 'MOBILE_RECHARGE' },
    { label: 'Bill Payment', value: 'BILL_PAYMENT' }
  ];

  // Activity status options for filter
  activityStatusOptions = [
    { label: 'All Status', value: null },
    { label: 'Initiate', value: '1' },
    { label: 'Success', value: '2' },
    { label: 'Failed', value: '3' }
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
      this.loadAuditLogHistory();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadAuditLogHistory(): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    this.customerCareService
      .getAuditLogHistory(this.userIdentity, this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;

          if (response && response.responseCode === 'S100000') {
            this.auditLogs = response.data?.data || [];
            this.totalRecords = response.data?.totalItems || 0;
          } else {
            this.hasError = true;
            this.errorMessage = response?.responseMessage || 'Failed to load audit log history';
            this.alertService.showErrorMessage(this.errorMessage);
          }
        },
        error: (error) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading audit log history';
          this.auditLogs = [];
          this.totalRecords = 0;
          console.error('Audit log history error:', error);
          this.alertService.showErrorMessage(this.errorMessage);
        }
      });
  }

  loadData(event: LazyLoadEvent): void {
    if (event) {
      this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) };
    }
    this.loadAuditLogHistory();
  }

  onFieldChange(value: any, field: string): void {
    (this.queryModel as any)[field] = value?.trim();
  }

  getStatusBadgeClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'success':
        return 'badge-success';
      case 'initiate':
        return 'badge-warning';
      case 'failed':
      case 'error':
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
    
    this.loadAuditLogHistory();
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.queryModel = new AuditLogFilter(0, ITEMS_PER_PAGE);
    
    // Reset the table pagination
    if (this.dataTable) {
      this.dataTable.reset();
    }
    
    this.loadAuditLogHistory();
    op.hide();
  }

  viewActivityDetails(activity: AuditLogItem): void {
    this.selectedActivity = activity;
    this.showActivityDetailsModal = true;
  }

  closeActivityDetails(): void {
    this.showActivityDetailsModal = false;
    this.selectedActivity = null;
  }

  getIpAddress(metaDataString?: string): string {
    if (!metaDataString) return '--';
    try {
      const metaData = JSON.parse(metaDataString);
      return metaData.ipAddress || '--';
    } catch (e) {
      return '--';
    }
  }

  getPlatform(metaDataString?: string): string {
    if (!metaDataString) return '--';
    try {
      const metaData = JSON.parse(metaDataString);
      return metaData.platform || '--';
    } catch (e) {
      return '--';
    }
  }

  parseJsonToKeyValue(jsonString?: string): Array<{key: string, value: any}> {
    if (!jsonString) return [];

    // Trim whitespace
    const trimmed = jsonString.trim();

    // Check if it's a simple string (not starting with { or [)
    if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
      return [{key: 'Data', value: trimmed}];
    }

    try {
      const parsed = JSON.parse(trimmed);

      // If parsed result is not an object, treat as simple value
      if (typeof parsed !== 'object' || parsed === null) {
        return [{key: 'Value', value: parsed}];
      }

      // If it's an array, show as array data
      if (Array.isArray(parsed)) {
        return [{key: 'Array Data', value: parsed}];
      }

      // Convert object to key-value pairs
      return Object.keys(parsed).map(key => ({
        key: key,
        value: parsed[key]
      }));
    } catch (e) {
      // If JSON parsing fails, treat as plain text
      return [{key: 'Text Data', value: trimmed}];
    }
  }

  formatValue(value: any): string {
    if (value === null || value === undefined) return '--';
    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  }

  copyKeyValueData(jsonString?: string): void {
    if (!jsonString) return;

    const keyValuePairs = this.parseJsonToKeyValue(jsonString);
    let textToCopy = '';

    keyValuePairs.forEach(item => {
      textToCopy += `${item.key}: ${this.formatValue(item.value)}\n`;
    });

    this.copyToClipboard(textToCopy.trim());
  }

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      this.alertService.showSuccessMessage('Copied to clipboard');
    }).catch(() => {
      this.alertService.showErrorMessage('Failed to copy to clipboard');
    });
  }
}
