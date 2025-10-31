import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { DisputeService } from '../dispute.service';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ComplainFilter } from '../dispute-management.model';
import { InputTextModule } from 'primeng/inputtext';
import { Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { DropdownModule } from 'primeng/dropdown';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { SharedModule } from 'src/app/shared/shared.module';
import { saveAs } from 'file-saver';
import { ButtonModule } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import { format } from 'date-fns';

@Component({
  selector: 'app-dispute-list',
  templateUrl: './disputelist.component.html',
  styleUrls: ['./disputelist.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    FormsModule,
    InputTextModule,
    OverlayPanelModule,
    DropdownModule,
    ReactiveFormsModule,
    SharedModule,
    ButtonModule,
    SelectButtonModule,
  ],
})
export class DisputeListComponent implements OnInit, OnDestroy {
  disputes: any[] = [];
  totalRecords = 0;
  rows = 10;
  first = 1;
  isLoading = false;
  searchQuery = '';
  sortField = 'createdDate';
  sortOrder = 'desc';
  queryModel: ComplainFilter = new ComplainFilter(0, 10);
  allDisputes: any[] = [];
  filteredDisputes: any[] = [];
  showButton = false;
  userRoleId: number | null = null;
  selectedStatus: { name: string; value: string } | null = null;

  searchType = 'complainRefNo';
  searchTypeOptions = [
    { name: 'Complain ID', value: 'complainRefNo' },
    { name: 'Transaction ID', value: 'transactionRefNo' },
  ];

  statusOptions = [
    { name: 'Pending', value: 'Pending' },
    { name: 'Resolved', value: 'Resolved' },
  ];
  private searchSubject = new Subject<{ query: string; type: string }>();

  unsubscribe$ = new Subject<void>();

  constructor(
    private disputeService: DisputeService,
    private alertService: AlertService,
    private router: Router
  ) {}

  get searchPlaceholder(): string {
    return this.searchType === 'complainRefNo'
      ? 'Search by Complain ID'
      : 'Search by Transaction ID';
  }

  ngOnInit(): void {
    // Initialize queryModel with default sort values
    this.queryModel.sortBy = this.sortField;
    this.queryModel.sortOrder = this.sortOrder;

    this.searchSubject
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(({ query, type }) => {
        this.queryModel.complainRefNo = null;
        this.queryModel.transactionRefNo = null;
        if (query.trim()) {
          if (type === 'complainRefNo') {
            this.queryModel.complainRefNo = query;
          } else if (type === 'transactionRefNo') {
            this.queryModel.transactionRefNo = query;
          }
        }

        this.applyFilter();
      });

    this.checkRaiseButtonVisibility();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private checkRaiseButtonVisibility() {
    this.disputeService
      .fetchAccount()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            const roles = response.data.roleList || [];
            const hasCustomerCareRole = roles.some((role) => {
              const name = role.roleName?.toLowerCase().trim();
              return name === 'customer-care';
            });

            this.showButton = hasCustomerCareRole;
            this.statusOptions = [
              { name: 'Initiated', value: 'Initiated' },
              { name: 'Pending', value: 'Pending' },
              { name: 'Resolved', value: 'Resolved' },
            ];
          } else {
            this.alertService.showCommonAlertMessage(
              'Failed to fetch user roles'
            );
          }
        },
        error: (error) => {
          this.alertService.showCommonAlertMessage('Error fetching user roles');
        },
      });
  }

  loadDisputes(): void {
    this.isLoading = true;

    // Create a copy of queryModel for API call with formatted dates (like e-money components)
    const apiQuery = { ...this.queryModel };

    // Format dates for API if they exist
    if (apiQuery.fromDate) {
      try {
        const fromDate = new Date(apiQuery.fromDate);
        if (!isNaN(fromDate.getTime())) {
          apiQuery.fromDate = format(fromDate, 'yyyy-MM-dd');
        }
      } catch (error) {
        console.error('Error formatting fromDate:', error);
      }
    }
    if (apiQuery.toDate) {
      try {
        const toDate = new Date(apiQuery.toDate);
        if (!isNaN(toDate.getTime())) {
          apiQuery.toDate = format(toDate, 'yyyy-MM-dd');
        }
      } catch (error) {
        console.error('Error formatting toDate:', error);
      }
    }

    this.disputeService
      .getDisputes(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.queryModel.pageNumber = res.data.currentPage - 1;
          this.queryModel.pageSize = res.data.pageSize;
          this.allDisputes = res.data.data;
          this.filteredDisputes = [...this.allDisputes];
          this.totalRecords = res.data.totalItems;
          this.isLoading = false;
        },
        error: (err) => {
          this.alertService.showErrorMessage(err);
          this.isLoading = false;
        },
      });
  }

  onSearchInput(): void {
    this.searchSubject.next({
      query: this.searchQuery,
      type: this.searchType,
    });
  }

  onSearchTypeChange(): void {
    if (this.searchQuery.trim()) {
      this.searchSubject.next({
        query: this.searchQuery,
        type: this.searchType,
      });
    }
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.queryModel.complainRefNo = null;
    this.queryModel.transactionRefNo = null;
    this.applyFilter();
  }

  onFilter(op: any, event: any): void {
    // Check if any filter values are present
    const hasUserIdentity = this.queryModel.userIdentity?.trim();
    const hasFromDate = this.queryModel.fromDate;
    const hasToDate = this.queryModel.toDate;
    const hasStatus = this.selectedStatus;

    if (!hasUserIdentity && !hasFromDate && !hasToDate && !hasStatus) {
      this.alertService.showErrorMessage('Please select at least one filter criteria before applying.');
      return;
    }

    // Map selected status to queryModel
    if (this.selectedStatus && this.selectedStatus.name) {
      const statusMap: { [key: string]: string } = {
        Initiated: '0',
        Pending: '1',
        Resolved: '2',
      };
      this.queryModel.complainStatus =
        statusMap[this.selectedStatus.name] ?? null;
    } else {
      this.queryModel.complainStatus = null;
    }

    this.applyFilter();
    op.hide();
  }

  onReset(op: any, event: any): void {
    // Check if any values are present to reset
    const hasUserIdentity = this.queryModel.userIdentity?.trim();
    const hasFromDate = this.queryModel.fromDate;
    const hasToDate = this.queryModel.toDate;
    const hasStatus = this.selectedStatus;
    const hasSearch = this.searchQuery?.trim();

    if (!hasUserIdentity && !hasFromDate && !hasToDate && !hasStatus && !hasSearch) {
      return;
    }

    // Reset queryModel properties
    this.queryModel.userIdentity = null;
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    this.queryModel.complainStatus = null;
    this.queryModel.complainRefNo = null;
    this.queryModel.transactionRefNo = null;
    this.searchQuery = '';
    this.selectedStatus = null;
    this.applyFilter();
    op.hide();
  }

  applyFilter(): void {
    this.loadDisputes();
  }

  toggleSort(): void {
    // Toggle sort order in queryModel (single source of truth)
    this.queryModel.sortOrder = this.queryModel.sortOrder === 'asc' ? 'desc' : 'asc';
    this.queryModel.sortBy = this.sortField;
    // Sync component property with queryModel
    this.sortOrder = this.queryModel.sortOrder;
    this.loadDisputes();
  }

  viewDisputeDetails(dispute: any) {
    this.router.navigate(
      ['admin/complain/dispute-details', dispute.complainRefNo],
      {
        state: { disputeData: dispute },
      }
    );
  }

  navigateToRaiseComplaint() {
    this.router.navigate(['admin/complain/create']);
  }

  export() {
    // Use the same formatted query pattern as loadDisputes()
    const params = this.getParamsBasedOnFormState();
    params.pageSize = -1;
    this.disputeService.exportDisputes(params).subscribe({
      next: (blob) => {
        saveAs(blob, 'Complain List Report.xlsx');
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(err);
      },
    });
  }

  private getParamsBasedOnFormState(): any {
    // Create a copy of queryModel for export with formatted dates
    const params: any = { ...this.queryModel };

    // Format dates for export if they exist (using date-fns format like e-money components)
    if (params.fromDate) {
      try {
        const fromDate = new Date(params.fromDate);
        if (!isNaN(fromDate.getTime())) {
          params.fromDate = format(fromDate, 'yyyy-MM-dd');
        }
      } catch (error) {
        console.error('Error formatting fromDate:', error);
      }
    }
    if (params.toDate) {
      try {
        const toDate = new Date(params.toDate);
        if (!isNaN(toDate.getTime())) {
          params.toDate = format(toDate, 'yyyy-MM-dd');
        }
      } catch (error) {
        console.error('Error formatting toDate:', error);
      }
    }

    // Filter out empty/null fields
    const filteredParams: any = {};
    Object.keys(params).forEach(key => {
      const value = params[key];
      if (value !== null && value !== undefined && value !== '') {
        filteredParams[key] = value;
      }
    });

    return filteredParams;
  }

  loadDisputesLazy(event: LazyLoadEvent): void {
    if (event.first !== undefined && event.rows !== undefined) {
      this.queryModel.pageNumber = Math.floor(event.first / event.rows);
      this.queryModel.pageSize = event.rows;
    }

    this.loadDisputes();
  }

  getStatusText(status: number): string {
    switch (status) {
      case 0:
        return 'Initiated';
      case 1:
        return 'Pending';
      case 2:
        return 'Resolved';
      default:
        return 'Unknown';
    }
  }

  getStatusClass(status: number): string {
    switch (status) {
      case 0:
        return 'status-initiated';
      case 1:
        return 'status-pending';
      case 2:
        return 'status-resolved';
      default:
        return '';
    }
  }

  getElapsedTimeDisplay(createdDate: string | Date): string {
    const created = new Date(createdDate);
    const now = new Date();
    const diffInMs = now.getTime() - created.getTime();
    const diffInSeconds = Math.floor(diffInMs / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const remainingHours = diffInHours % 24;
    const remainingMinutes = diffInMinutes % 60;

    const parts = [];

    if (diffInDays > 0) {
      parts.push(`${diffInDays} day${diffInDays !== 1 ? 's' : ''}`);
    }

    if (remainingHours > 0) {
      parts.push(`${remainingHours} hr${remainingHours !== 1 ? 's' : ''}`);
    }

    if (remainingMinutes > 0 || (diffInDays === 0 && diffInHours === 0)) {
      parts.push(`${remainingMinutes} min${remainingMinutes !== 1 ? 's' : ''}`);
    }
    if (diffInSeconds < 60) {
      return 'Just now';
    }

    return parts.join(' ');
  }
}
