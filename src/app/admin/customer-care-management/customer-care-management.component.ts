import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { addDays } from 'date-fns';
import { OverlayPanel } from 'primeng/overlaypanel';
import {
  getUserTypesAsOptions,
  KYCStatus,
  UserType,
} from 'src/app/shared/common/common.constant';
import { CommonService } from 'src/app/shared/services/common.service';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ICustomerCareQueryModel } from './customer-care-management-query.interface';
import { CustomerCareQueryModel } from './customer-care-management-query.model';
import { CustomerCareService } from './customer-care.service';
import { UserListComponent } from './user-list/user-list.component';

@Component({
  selector: 'app-customer-care-management',
  templateUrl: './customer-care-management.component.html',
  styleUrls: ['./customer-care-management.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class CustomerCareManagementComponent implements OnInit, OnDestroy {
  @ViewChild(UserListComponent) userListComponent!: UserListComponent;

  userTypes: { label: string; value: UserType | null }[] = [
    { label: 'ALL TYPES', value: null },
    ...getUserTypesAsOptions([UserType.SELF, UserType.ADMIN]),
  ];
  userList: any[] = [];
  totalSize: number = 0;
  hasSearchResults: boolean = false;
  showActiveFilters: boolean = false;
  advanceFiltersApplied: boolean = false;
  appliedAdvanceFilters: any = {};

  queryModel: ICustomerCareQueryModel = new CustomerCareQueryModel();

  today: Date = new Date();
  maxTodate: Date = new Date();
  minTodate: Date = new Date();
  maxDobDate: Date = new Date(); // Maximum date for Date of Birth (18 years ago)

  statusOptions = [
    { label: 'Submitted', value: KYCStatus.KYC_SUBMITTED },
    { label: 'Approved', value: KYCStatus.KYC_APPROVED },
    { label: 'Rejected', value: KYCStatus.KYC_REJECTED },
    { label: 'Reverted', value: KYCStatus.KYC_REVERTED },
  ];

  unsubscribe$ = new Subject<boolean>();

  constructor(
    private commonService: CommonService,
    private customerService: CustomerCareService,
    private alertService: AlertService,
    private router: Router
  ) {}

  get hasQueryModelValues(): boolean {
    const nonFilterKeys = ['pageNumber', 'pageSize', 'sortBy', 'sortOrder'];

    return Object.entries(this.queryModel)
      .filter(([key, value]) => !nonFilterKeys.includes(key))
      .some(
        ([key, value]) => value !== null && value !== undefined && value !== ''
      );
  }

  private hasSearchCriteria(queryModel: any): boolean {
    const nonFilterKeys = ['pageNumber', 'pageSize', 'sortBy', 'sortOrder'];

    return Object.entries(queryModel)
      .filter(([key, value]) => !nonFilterKeys.includes(key))
      .some(([key, value]) => {
        if (value === null || value === undefined || value === '') {
          return false;
        }
        // Check if userIdentity (phone number) has value
        if (
          key === 'userIdentity' &&
          value &&
          value.toString().trim().length > 0
        ) {
          return true;
        }
        // Check other filter criteria
        return value !== null && value !== undefined && value !== '';
      });
  }

  getUserTypeLabel(userType: UserType | null): string {
    if (userType === null || userType === undefined) {
      return 'All Types';
    }
    const userTypeOption = this.userTypes.find(
      (type) => type.value === userType
    );
    return userTypeOption ? userTypeOption.label : 'Unknown';
  }

  getKYCStatusLabel(kycStatus: KYCStatus | null): string {
    if (kycStatus === null || kycStatus === undefined) {
      return 'All Status';
    }
    const statusOption = this.statusOptions.find(
      (status) => status.value === kycStatus
    );
    return statusOption ? statusOption.label : 'Unknown';
  }

  onClearAllFilters(): void {
    // Reset query model to default values
    this.queryModel = new CustomerCareQueryModel();

    // Clear cache
    this.customerService.clearUserListCache();

    // Reset search results
    this.hasSearchResults = false;
    this.userList = [];
    this.totalSize = 0;

    // Hide active filters display and reset advance filters applied flag
    this.showActiveFilters = false;
    this.advanceFiltersApplied = false;
    this.appliedAdvanceFilters = {};

    // Reset date ranges
    this.resetCalenders();
    this.getUserList(false);
  }

  hasAdvanceFilterValues(): boolean {
    // Check only advance filter fields (exclude userType and userIdentity which are in main search)
    const advanceFilterKeys = ['userLevel', 'nid', 'dob', 'fromDate', 'toDate', 'businessName'];

    return advanceFilterKeys.some((key) => {
      const value = (this.queryModel as any)[key];
      return value !== null && value !== undefined && value !== '';
    });
  }

  hasMainSearchValues(): boolean {
    // Check only main search fields (userType and userIdentity)
    const mainSearchKeys = ['userType', 'userIdentity'];

    return mainSearchKeys.some((key) => {
      const value = (this.queryModel as any)[key];
      return value !== null && value !== undefined && value !== '';
    });
  }

  resetAdvanceFilters(): void {
    // Reset only advance filter fields, preserve main search fields
    const userType = this.queryModel.userType;
    const userIdentity = this.queryModel.userIdentity;

    this.queryModel = new CustomerCareQueryModel();

    // Restore main search fields
    this.queryModel.userType = userType;
    this.queryModel.userIdentity = userIdentity;
  }

  ngOnInit(): void {
    this.queryModel = new CustomerCareQueryModel();
    const today = new Date();
    this.maxDobDate = today;

    // Check if there's cached data to restore
    if (this.customerService.hasUserListCache()) {
      const lastQuery = this.customerService.getLastUserListQuery();
      if (lastQuery && this.hasSearchCriteria(lastQuery)) {
        this.queryModel = { ...this.queryModel, ...lastQuery };
        this.getUserList(true); // Use cache
        this.hasSearchResults = true;

        // If restored query has advance filters, mark them as applied
        if (this.hasAdvanceFilterValues()) {
          this.advanceFiltersApplied = true;
          this.appliedAdvanceFilters = {
            userLevel: this.queryModel.userLevel,
            nid: this.queryModel.nid,
            dob: this.queryModel.dob,
            fromDate: this.queryModel.fromDate,
            toDate: this.queryModel.toDate,
            businessName: this.queryModel.businessName
          };
        }
        this.showActiveFilters = this.hasMainSearchValues() || this.advanceFiltersApplied;
      } else {
        // Has cache but no meaningful search criteria, call with default parameters
        this.getUserList(false);
      }
    } else {
      // No cache, call getUserList with default parameters
      this.getUserList(false);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  onSearch(event: any) {
    if (this.queryModel.userIdentity === null || this.queryModel.userIdentity === undefined || this.queryModel.userIdentity.toString().trim() === '') {
      this.alertService.showWarningMessage('Please enter a mobile number to search');
      return;
    }

    // Clear cache for fresh search
    this.customerService.clearUserListCache();

    // Reset pagination for new search
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;

    // Reset table pagination to first page
    if (this.userListComponent) {
      this.userListComponent.resetPagination();
    }

    this.getUserList(false); // Force fresh data for new search
    this.hasSearchResults = true;

    // Show active filters: main search filters immediately, advance filters only if previously applied
    this.showActiveFilters = this.hasMainSearchValues() || this.advanceFiltersApplied;
  }

  setDays(dayCount: number) {
    const today = new Date();
    const startDate = addDays(today, -dayCount);
    this.queryModel.fromDate = startDate;
    this.queryModel.toDate = today;
    this.maxTodate = today;
    this.minTodate = new Date(startDate);
  }

  resetCalenders() {
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
  }

  applyFilter() {
    if (!this.hasQueryModelValues) {
      return;
    }

    // Clear cache for fresh filtered data
    this.customerService.clearUserListCache();

    // Reset pagination for new filter results
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;

    // Reset table pagination to first page
    if (this.userListComponent) {
      this.userListComponent.resetPagination();
    }

    this.getUserList(false); // Force fresh data for filters
    this.hasSearchResults = true; // Ensure results display is activated
  }

  onFilter(op: OverlayPanel, event: any) {
    event.preventDefault();

    // Check if any advance filter has values (excluding userType and userIdentity which are in main search)
    if (!this.hasAdvanceFilterValues()) {
      this.alertService.showWarningMessage(
        'Please select at least one filter criteria'
      );
      return;
    }

    // Store the applied advance filters for display BEFORE formatting dates
    this.appliedAdvanceFilters = {
      userLevel: this.queryModel.userLevel,
      nid: this.queryModel.nid,
      dob: this.queryModel.dob,
      fromDate: this.queryModel.fromDate,
      toDate: this.queryModel.toDate,
      businessName: this.queryModel.businessName
    };

    this.applyFilter();

    // Mark advance filters as applied and show active filters above table
    this.advanceFiltersApplied = true;
    this.showActiveFilters = true;

    op.hide();
  }

  goToViewDetails(event: any) {
    if (event && event.user) {
      this.router.navigate([
        '/admin/customer-care-management/user',
        event.user.phoneNumber,
      ]);
    }
  }

  protected loadData(event: any) {
    if (this.userList.length > 0) {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getUserList(false); // Fresh data for pagination
    }
  }

  onResetFilter(op: OverlayPanel, event: any) {
    event.preventDefault();

    // Check if any advance filter has values before allowing reset
    if (!this.hasAdvanceFilterValues()) {
      this.alertService.showWarningMessage(
        'No filter criteria applied to reset'
      );
      return;
    }

    // Reset only the advance filter fields, keep userType and userIdentity from main search
    this.resetAdvanceFilters();

    // Clear cache for fresh data
    this.customerService.clearUserListCache();

    this.getUserList(false); // Fresh data after reset

    // Clear applied advance filters and reset flags
    this.appliedAdvanceFilters = {};
    this.advanceFiltersApplied = false;
    this.showActiveFilters = this.hasMainSearchValues();

    op.hide();
  }

  setMaxToDate() {
    const value = this.queryModel.fromDate;
    this.queryModel.toDate = null;

    if (!value) {
      return;
    }

    let nextNumberDays = this.today;
    // if (isAfter(nextNumberDays, new Date())) {
    //   nextNumberDays = new Date();
    // }
    this.maxTodate = new Date(nextNumberDays);
    this.minTodate = new Date(value);
  }

  onClearAll() {
    // Clear cache
    this.customerService.clearUserListCache();

    // Reset query model
    this.queryModel = new CustomerCareQueryModel();

    // Clear UI state
    this.userList = [];
    this.totalSize = 0;
    this.hasSearchResults = false;

    // Hide active filters display and reset advance filters applied flag
    this.showActiveFilters = false;
    this.advanceFiltersApplied = false;
    this.appliedAdvanceFilters = {};

    // Reset date ranges
    this.resetCalenders();

    this.alertService.showSuccessMessage('All data cleared successfully');
  }

  get isDataFromCache(): boolean {
    return this.customerService.hasUserListCache() && this.hasSearchResults;
  }

  private getUserList(useCache: boolean = false) {
    // Only use cache if there are search criteria
    const shouldUseCache = useCache && this.hasSearchCriteria(this.queryModel);

    // Create a copy of queryModel for API call and format dates without affecting the original
    const apiQueryModel = { ...this.queryModel };

    // Format dates for API call
    if (apiQueryModel.fromDate && apiQueryModel.fromDate instanceof Date) {
      apiQueryModel.fromDate = this.commonService.formatDate(apiQueryModel.fromDate);
    }
    if (apiQueryModel.toDate && apiQueryModel.toDate instanceof Date) {
      apiQueryModel.toDate = this.commonService.formatDate(apiQueryModel.toDate);
    }
    if (apiQueryModel.dob && apiQueryModel.dob instanceof Date) {
      apiQueryModel.dob = this.commonService.formatDate(apiQueryModel.dob);
    }

    this.customerService
      .getUserList(apiQueryModel, shouldUseCache)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.userList = [];
          this.totalSize = 0;

          if (!res.data) {
            this.alertService.showErrorMessage(res.responseMessage);
            return;
          }

          if (res.responseCode !== 'S100000') {
            this.alertService.showErrorMessage(res.responseMessage);
            return;
          }

          if (res.data.data && res.data.data.length == 0) {
            this.alertService.showWarningMessage('No data found');
            return;
          }

          this.userList = res.data.data;
          this.totalSize = res.data.totalItems || 0;
          this.hasSearchResults = true;
        },
        error: (err) => {
          console.error('Error fetching user list:', err);
          this.userList = [];
          this.totalSize = 0;
          this.hasSearchResults = false;
        },
      });
  }
}
