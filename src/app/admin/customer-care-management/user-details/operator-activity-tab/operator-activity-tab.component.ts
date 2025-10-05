import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';

const ITEMS_PER_PAGE = 10;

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
  previousValue: string;
  newValue: string;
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

  activities: MappedOperatorActivity[] = [];
  totalRecords: number = 0;
  pageSize: number = ITEMS_PER_PAGE;
  pageNumber: number = 0;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Modal properties
  showActivityDetails: boolean = false;
  selectedActivity: MappedOperatorActivity | null = null;

  // Filter options
  filterOptions = {
    action: '',
    actor: '',
    fromDate: null as any,
    toDate: null as any
  };

  activityTypeOptions = [
    { label: 'All Types', value: '' },
    { label: 'View Complain List', value: 'VIEW_COMPLAIN_LIST' },
    { label: 'Profile Update', value: 'PROFILE_UPDATE' },
    { label: 'Status Change', value: 'STATUS_CHANGE' },
    { label: 'Limit Update', value: 'LIMIT_UPDATE' },
    { label: 'Block/Unblock', value: 'BLOCK_UNBLOCK' },
    { label: 'PIN Reset', value: 'PIN_RESET' }
  ];

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService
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

  loadOperatorActivities(event?: LazyLoadEvent): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    // Handle pagination from event
    if (event) {
      this.pageNumber = event.first! / event.rows!;
      this.pageSize = event.rows!;
    }

    const queryParams = {
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
      ...this.filterOptions
    };

    // TODO: Replace with actual service call when API is available
    // For now, using mock data or empty array
    this.isDataLoading = false;
    this.activities = [];
    this.totalRecords = 0;

    this.customerCareService
      .getOperatorActivities(this.userIdentity, queryParams)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;
          if (response && response.responseCode === 'S100000') {
            this.hasError = false;
            this.errorMessage = '';
            // Map API response to template expected structure
            this.activities = (response.data?.content || []).map((activity: OperatorActivityApiResponse): MappedOperatorActivity => ({
              id: activity.id,
              activityType: this.mapActionToActivityType(activity.action),
              operatorName: activity.actor,
              description: activity.additionalInfo || activity.action,
              previousValue: 'N/A', // API doesn't provide this, set default
              newValue: activity.resource || 'N/A',
              activityDate: activity.timestamp,
              ipAddress: activity.ipAddress,
              deviceInfo: activity.deviceInfo,
              // Keep original fields for reference
              originalAction: activity.action,
              originalResource: activity.resource
            }));
            this.totalRecords = response.data?.totalItems || 0;
          } else {
            this.hasError = true;
            this.errorMessage = response?.responseMessage || 'Failed to load operator activities';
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
        }
      });
  }

  protected onFilter(op: OverlayPanel, event: Event): void {
    if (this.filterOptions?.fromDate && this.filterOptions?.toDate) {
      this.filterOptions.fromDate = new Date(this.filterOptions.fromDate);
      this.filterOptions.toDate = new Date(this.filterOptions.toDate);

      this.filterOptions.fromDate = this.filterOptions.fromDate
        ? this.filterOptions.fromDate.toISOString().split('T')[0]
        : null;
      this.filterOptions.toDate = this.filterOptions.toDate
        ? this.filterOptions.toDate.toISOString().split('T')[0]
        : null;
    }

    this.pageNumber = 0;
    this.loadOperatorActivities();
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.filterOptions = {
      action: '',
      actor: '',
      fromDate: null,
      toDate: null
    };
    this.pageNumber = 0;
    this.loadOperatorActivities();
    op.hide();
  }

  protected loadData(event: LazyLoadEvent): void {
    this.loadOperatorActivities(event);
  }

  private mapActionToActivityType(action: string): string {
    return action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  viewActivityDetails(activity: MappedOperatorActivity): void {
    this.selectedActivity = activity;
    this.showActivityDetails = true;
  }
}
