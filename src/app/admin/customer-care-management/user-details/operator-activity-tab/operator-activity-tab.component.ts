import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';

const ITEMS_PER_PAGE = 10;

@Component({
  selector: 'app-operator-activity-tab',
  templateUrl: './operator-activity-tab.component.html',
  styleUrls: ['./operator-activity-tab.component.scss']
})
export class OperatorActivityTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() userDetails: any = {};
  @Input() isLoading: boolean = false;

  activities: any[] = [];
  totalRecords: number = 0;
  pageSize: number = ITEMS_PER_PAGE;
  pageNumber: number = 0;

  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Filter options
  filterOptions = {
    activityType: '',
    operatorName: '',
    fromDate: null as any,
    toDate: null as any
  };

  activityTypeOptions = [
    { label: 'All Types', value: '' },
    { label: 'Profile Update', value: 'Profile Update' },
    { label: 'Status Change', value: 'Status Change' },
    { label: 'Limit Update', value: 'Limit Update' },
    { label: 'Block/Unblock', value: 'Block/Unblock' },
    { label: 'PIN Reset', value: 'PIN Reset' }
  ];

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private commonService: CommonService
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
      userIdentity: this.userIdentity,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
      ...this.filterOptions
    };

    // TODO: Replace with actual service call when API is available
    // For now, using mock data or empty array
    this.isDataLoading = false;
    this.activities = [];
    this.totalRecords = 0;

    /*
    // Uncomment when API is ready:
    this.customerCareService
      .getOperatorActivities(queryParams)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;
          if (response && response.responseCode === 'S100000') {
            this.hasError = false;
            this.errorMessage = '';
            this.activities = response.data?.data || [];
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
    */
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
      activityType: '',
      operatorName: '',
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

  getActivityTypeClass(type: string): string {
    const typeMap: { [key: string]: string } = {
      'profile update': 'bg-blue-100 text-blue-800',
      'status change': 'bg-purple-100 text-purple-800',
      'limit update': 'bg-indigo-100 text-indigo-800',
      'block/unblock': 'bg-red-100 text-red-800',
      'pin reset': 'bg-orange-100 text-orange-800'
    };
    return typeMap[type?.toLowerCase()] || 'bg-gray-100 text-gray-800';
  }
}
