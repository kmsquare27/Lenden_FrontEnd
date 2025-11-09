import { Component, OnDestroy, OnInit } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { STRReportService } from '../str-report.service';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { STRReportFilter } from '../str-report.model';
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
import { USER_TYPE_LIST, UserType } from 'src/app/shared/common/common.constant';

@Component({
  selector: 'app-strreport',
  templateUrl: './strreport.component.html',
  styleUrls: ['./strreport.component.scss'],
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
export class STRReportComponent implements OnInit, OnDestroy {
  strReports: any[] = [];
  totalRecords = 0;
  rows = 10;
  first = 1;
  isLoading = false;
  searchQuery = '';
  sortField = 'createdDate';
  sortOrder = 'desc';
  queryModel: STRReportFilter = new STRReportFilter(0, 10);
  allSTRReports: any[] = [];
  filteredSTRReports: any[] = [];
  selectedStatus: { name: string; value: string } | null = null;
  selectedUserType: { name: string; value: number } | null = null;
  userTypeList = USER_TYPE_LIST;

  searchType = 'complainRefNo';
  searchTypeOptions = [
    { name: 'STR ID', value: 'complainRefNo' },
    { name: 'Transaction ID', value: 'transactionRefNo' },
  ];

  // Only Merchant and Agent for STR reports
  userTypeOptions = [
    { name: 'Merchant', value: UserType.MERCHANT },
    { name: 'Agent', value: UserType.AGENT },
  ];

  statusOptions = [
    { name: 'Initiated', value: 'Initiated' },
    { name: 'Pending', value: 'Pending' },
    { name: 'Resolved', value: 'Resolved' },
  ];

  private searchSubject = new Subject<{ query: string; type: string }>();
  unsubscribe$ = new Subject<void>();

  constructor(
    private strReportService: STRReportService,
    private alertService: AlertService,
    private router: Router
  ) {}

  get searchPlaceholder(): string {
    return this.searchType === 'complainRefNo'
      ? 'Search by STR ID'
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
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  loadSTRReports(): void {
    this.isLoading = true;

    // Create a copy of queryModel for API call with formatted dates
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

    this.strReportService
      .getSTRReports(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.queryModel.pageNumber = res.data.currentPage - 1;
          this.queryModel.pageSize = res.data.pageSize;
          this.allSTRReports = res.data.data;
          this.filteredSTRReports = [...this.allSTRReports];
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
    const hasUserType = this.selectedUserType;

    if (!hasUserIdentity && !hasFromDate && !hasToDate && !hasStatus && !hasUserType) {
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

    // Map selected user type to queryModel
    if (this.selectedUserType) {
      this.queryModel.userType = this.selectedUserType.value;
    } else {
      this.queryModel.userType = null;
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
    const hasUserType = this.selectedUserType;
    const hasSearch = this.searchQuery?.trim();

    if (!hasUserIdentity && !hasFromDate && !hasToDate && !hasStatus && !hasUserType && !hasSearch) {
      return;
    }

    // Reset queryModel properties
    this.queryModel.userIdentity = null;
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    this.queryModel.complainStatus = null;
    this.queryModel.complainRefNo = null;
    this.queryModel.transactionRefNo = null;
    this.queryModel.userType = null;
    this.searchQuery = '';
    this.selectedStatus = null;
    this.selectedUserType = null;
    this.applyFilter();
    op.hide();
  }

  applyFilter(): void {
    this.loadSTRReports();
  }

  toggleSort(): void {
    // Toggle sort order in queryModel (single source of truth)
    this.queryModel.sortOrder = this.queryModel.sortOrder === 'asc' ? 'desc' : 'asc';
    this.queryModel.sortBy = this.sortField;
    // Sync component property with queryModel
    this.sortOrder = this.queryModel.sortOrder;
    this.loadSTRReports();
  }

  viewSTRReportDetails(report: any) {
    this.router.navigate(
      ['admin/str-report/details', report.complainRefNo],
      {
        state: { reportData: report },
      }
    );
  }

  export() {
    // Use the same formatted query pattern as loadSTRReports()
    const params = this.getParamsBasedOnFormState();
    params.pageSize = -1;
    this.strReportService.exportSTRReports(params).subscribe({
      next: (blob) => {
        saveAs(blob, 'STR Report List.xlsx');
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(err);
      },
    });
  }

  private getParamsBasedOnFormState(): any {
    // Create a copy of queryModel for export with formatted dates
    const params: any = { ...this.queryModel };

    // Format dates for export if they exist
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

  loadSTRReportsLazy(event: LazyLoadEvent): void {
    if (event.first !== undefined && event.rows !== undefined) {
      this.queryModel.pageNumber = Math.floor(event.first / event.rows);
      this.queryModel.pageSize = event.rows;
    }

    this.loadSTRReports();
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

  getUserTypeLabel(userType: number): string {
    const userTypeObj = this.userTypeList.find(
      (type) => type.value === String(userType)
    );
    return userTypeObj ? userTypeObj.label : 'Unknown';
  }
}
