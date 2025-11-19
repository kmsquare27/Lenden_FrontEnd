import { Component, OnDestroy, OnInit } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { STRReportService } from '../str-report.service';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { STRReportFilter } from '../str-report.model';
import { InputTextModule } from 'primeng/inputtext';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { DropdownModule } from 'primeng/dropdown';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { SharedModule } from 'src/app/shared/shared.module';
import { saveAs } from 'file-saver';
import { ButtonModule } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TooltipModule } from 'primeng/tooltip';
import { ReceiveReportModalComponent } from '../receive-report-modal/receive-report-modal.component';
import { format } from 'date-fns';
import {
  USER_TYPE_LIST,
  UserType,
  formatNumberWithFourDecimals,
} from 'src/app/shared/common/common.constant';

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
    TooltipModule,
    ReceiveReportModalComponent,
  ],
})
export class STRReportComponent implements OnInit, OnDestroy {
  strReports: any[] = [];
  totalRecords = 0;
  rows = 10;
  first = 1;
  isLoading = false;
  strIdSearch = '';
  transactionIdSearch = '';
  sortField = 'createdDate';
  sortOrder = 'desc';
  queryModel: STRReportFilter = new STRReportFilter(0, 10);
  allSTRReports: any[] = [];
  filteredSTRReports: any[] = [];
  selectedStatus: { name: string; value: string } | null = null;
  selectedUserType: { name: string; value: number } | null = null;
  userTypeList = USER_TYPE_LIST;

  // Only Merchant and Agent for STR reports
  userTypeOptions = [
    { name: 'Merchant', value: UserType.MERCHANT },
    { name: 'Agent', value: UserType.AGENT },
  ];

  statusOptions = [
    { name: 'Pending', value: 'Pending' },
    { name: 'Received', value: 'Received' },
    { name: 'Resolved', value: 'Resolved' },
  ];

  private strIdSearchSubject = new Subject<string>();
  private transactionIdSearchSubject = new Subject<string>();
  unsubscribe$ = new Subject<void>();
  currentUserType: number = 3; // Default to Agent
  pageTitle: string = 'Agent STR/SAR Report';
  showReceiveModal: boolean = false;
  selectedReportId: string = '';

  constructor(
    private strReportService: STRReportService,
    private alertService: AlertService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Get userType from route data
    this.currentUserType = this.route.snapshot.data['userType'] || 3;
    this.queryModel.userType = this.currentUserType;

    // Set page title based on user type
    this.pageTitle =
      this.currentUserType === 2
        ? 'Merchant STR/SAR Report'
        : 'Agent STR/SAR Report';

    // Initialize queryModel with default sort values
    this.queryModel.sortBy = this.sortField;
    this.queryModel.sortOrder = this.sortOrder;

    // STR ID search subject
    this.strIdSearchSubject
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((query) => {
        this.queryModel.complainRefNo = query.trim() || null;
        this.applyFilter();
      });

    // Transaction ID search subject
    this.transactionIdSearchSubject
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((query) => {
        this.queryModel.transactionRefNo = query.trim() || null;
        this.applyFilter();
      });

    // Load initial data
    this.loadSTRReports();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  loadSTRReports(): void {
    this.isLoading = true;
    const apiQuery = { ...this.queryModel };

    // Ensure userType is set
    if (!apiQuery.userType) {
      apiQuery.userType = this.currentUserType;
    }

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
          // API returns 1-based currentPage, but we use 0-based pageNumber for API calls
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

  onStrIdInput(): void {
    this.strIdSearchSubject.next(this.strIdSearch);
  }

  onTransactionIdInput(): void {
    this.transactionIdSearchSubject.next(this.transactionIdSearch);
  }

  clearStrIdSearch(): void {
    this.strIdSearch = '';
    this.queryModel.complainRefNo = null;
    this.applyFilter();
  }

  clearTransactionIdSearch(): void {
    this.transactionIdSearch = '';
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

    if (
      !hasUserIdentity &&
      !hasFromDate &&
      !hasToDate &&
      !hasStatus &&
      !hasUserType
    ) {
      this.alertService.showErrorMessage(
        'Please select at least one filter criteria before applying.'
      );
      return;
    }

    // Map selected status to queryModel
    if (this.selectedStatus && this.selectedStatus.name) {
      const statusMap: { [key: string]: string } = {
        Pending: '0',
        Received: '1',
        Resolved: '2',
      };
      this.queryModel.complainStatus =
        statusMap[this.selectedStatus.name] ?? null;
    } else {
      this.queryModel.complainStatus = null;
    }
    this.queryModel.userType = this.currentUserType;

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
    const hasStrIdSearch = this.strIdSearch?.trim();
    const hasTransactionIdSearch = this.transactionIdSearch?.trim();

    if (
      !hasUserIdentity &&
      !hasFromDate &&
      !hasToDate &&
      !hasStatus &&
      !hasUserType &&
      !hasStrIdSearch &&
      !hasTransactionIdSearch
    ) {
      return;
    }

    // Reset queryModel properties
    this.queryModel.userIdentity = null;
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    this.queryModel.complainStatus = null;
    this.queryModel.complainRefNo = null;
    this.queryModel.transactionRefNo = null;
    this.strIdSearch = '';
    this.transactionIdSearch = '';
    this.selectedStatus = null;
    this.selectedUserType = null;
    // Preserve route-based userType
    this.queryModel.userType = this.currentUserType;
    this.applyFilter();
    op.hide();
  }

  applyFilter(): void {
    this.loadSTRReports();
  }

  viewSTRReportDetails(report: any) {
    const userTypePath = this.currentUserType === 2 ? 'merchant' : 'agent';
    this.router.navigate(
      ['admin/str-report', userTypePath, 'details', report.complainRefNo],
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
    Object.keys(params).forEach((key) => {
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
        return 'Pending';
      case 1:
        return 'Received';
      case 2:
        return 'Resolved';
      default:
        return 'Unknown';
    }
  }

  getStatusClass(status: number): string {
    switch (status) {
      case 0:
        return 'status-pending';
      case 1:
        return 'status-received';
      case 2:
        return 'status-resolved';
      default:
        return '';
    }
  }

  formatAmount = formatNumberWithFourDecimals;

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

  getReceiveTooltip(status: number): string {
    switch (status) {
      case 0:
        return 'Receive Report';
      case 1:
        return 'Received';
      case 2:
        return 'Resolved';
      default:
        return '';
    }
  }

  openReceiveModal(report: any): void {
    if (report.complainStatus === 0) {
      this.selectedReportId = report.complainRefNo;
      this.showReceiveModal = true;
    }
  }

  handleReceive(data: { assignedTo: string; remarks: string }): void {
    const payload = {
      complainRefNo: this.selectedReportId,
      complainStatus: 1,
      complainRemarks: data.remarks,
      assignedTo: data.assignedTo,
    };

    this.strReportService.updateSTRReport(payload).subscribe({
      next: (res) => {
        this.alertService.showCommonAlertMessage(
          res.responseMessage,
          res.responseCode
        );
        this.loadSTRReports();
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Failed to receive report'
        );
      },
    });
  }
}
