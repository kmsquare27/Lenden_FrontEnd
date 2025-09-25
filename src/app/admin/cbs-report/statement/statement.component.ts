import { Component, NgZone, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { forkJoin, Subject, takeUntil } from 'rxjs';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { LazyLoadEvent } from 'primeng/api';
import { differenceInDays, isAfter, startOfDay, isSameDay, endOfDay } from 'date-fns';
import { AlertService } from 'src/app/shared/services/alert.service';
import { QueryModel } from './../../../shared/common/query.model';
import { ErrorMessage } from '../../../shared/Entity/error-message.enum';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { formatNumberWithFourDecimals } from '../../../shared/common/common.constant';
import { CbsReportService } from '../cbs-report.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Component({
  selector: 'app-statement',
  templateUrl: './statement.component.html',
  styleUrls: ['./statement.component.scss'],
})
export class StatementComponent implements OnDestroy {
  private destroy$ = new Subject<void>();

  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  maxDate: any;
  minDate: any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  ref: DynamicDialogRef | undefined;
  fromDate: any = new Date();
  toDate: any = new Date();

  statementForm: FormGroup | any;

  formattedStartDate: string = '';

  formattedEndDate: string = '';
  query = new QueryModel(0, 10);

  today: Date = new Date();

  statementData: any = null;

  transactionHistory: any = null;

  isLoadingStatement: boolean = false;
  isLoadingHistory: boolean = false;
  hasHistoryError: boolean = false;

  // Pagination properties
  totalRecords: number = 0;
  currentPage: number = 0;
  pageSize: number = 10;

  searchParams: any = null;

  constructor(
    private cbsReportService: CbsReportService,
    private alertService: AlertService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe,
    private commonService: CommonService,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.initiateForm();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initiateForm() {
    this.statementForm = this.formBuilder.group({
      userType: [''],
      userIdentity: ['', Validators.required],
      endDate: ['', Validators.required],
      startDate: ['', Validators.required],
    });
  }

  onDateSelect($event: any, type: string) {
    const selectedDateTime = new Date($event);

    if (!isNaN(selectedDateTime.getTime())) {
      if (type.toLowerCase() == 'start') {
        this.formattedStartDate = this.formatDate(selectedDateTime);
        this.minToDate = new Date(this.formattedStartDate);
      } else if (type.toLowerCase() == 'end') {
        this.formattedEndDate = this.formatDate(selectedDateTime);
      }
    }
  }

  checkDateValidity() {
    const startDate = this.statementForm.get('startDate').value;
    const endDate = this.statementForm.get('endDate').value;

    if (startDate && endDate && startDate > endDate) {
      this.statementForm
        .get('startDate')
        .setErrors({ greaterThanEndDate: true });
      this.statementForm.get('endDate').setErrors({ lessThanStartDate: true });

      this.alertService.showCommonAlertMessage(
        ErrorMessage.GREATER_THAN_END_DATE,
        ResponseCodeEnum.DATE_ERROR
      );
    } else {
      this.statementForm.get('startDate').setErrors(null);
      this.statementForm.get('endDate').setErrors(null);
    }

    if (startDate && startDate > this.today) {
      this.statementForm.get('startDate').setErrors({ greaterThanToday: true });
      this.alertService.showCommonAlertMessage(
        ErrorMessage.START_DATE_GREATER_THAN_TODAY,
        ResponseCodeEnum.DATE_ERROR
      );
    } else {
      this.statementForm.get('startDate').setErrors(null);
    }

    if (endDate && endDate > this.today) {
      this.statementForm.get('endDate').setErrors({ greaterThanToday: true });
      this.alertService.showCommonAlertMessage(
        ErrorMessage.END_DATE_GREATER_THAN_TODAY,
        ResponseCodeEnum.DATE_ERROR
      );
    } else {
      this.statementForm.get('endDate').setErrors(null);
    }
  }

  validateDateRange(): boolean {
    const startDate = this.statementForm.value.startDate;
    const endDate = this.statementForm.value.endDate;

    if (!startDate || !endDate) {
      return true; // Let other validation handle missing dates
    }

    // Convert to start of day to ensure we're comparing full days
    const startDay = startOfDay(new Date(startDate));
    const endDay = startOfDay(new Date(endDate));

    // Calculate the difference in days
    const daysDifference = differenceInDays(endDay, startDay);

    // Check if the range is more than 2 days (allowing 0, 1, or 2 days)
    if (daysDifference > 1) {
      this.alertService.showWarningMessage(
        'Export is allowed for maximum 2 full days only. Please select a date range within 2 days.'
      );
      return false;
    }

    return true;
  }

  export() {
    this.checkDateValidity();

    if (this.statementForm?.invalid) {
      return;
    }

    // Validate date range before proceeding with export
    // if (!this.validateDateRange()) {
    //   return;
    // }

    const userIdentity = this.statementForm.value.userIdentity;
    const startDate = this.formatDateWithTime(
      this.statementForm.value.startDate,
      '00:00:00'
    );
    const endDate = this.formatEndDateWithConditionalTime(
      this.statementForm.value.endDate
    );

    this.cbsReportService
      .exportStatementReport(userIdentity, {
        startDate: startDate,
        endDate: endDate,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          if (res.byteLength == 79) {
            this.alertService.showCommonAlertMessage('User not found', '404');
          } else if (res.byteLength == 80) {
            const parsedJson = JSON.parse(
              new TextDecoder().decode(res as ArrayBuffer)
            );
            this.alertService.showCommonAlertMessage(
              parsedJson.responseMessage,
              parsedJson.responseCode
            );
          } else if (res.byteLength == 87) {
            this.alertService.showCommonAlertMessage(
              'No Transaction History Found',
              '404'
            );
          } else {
            this.downloadFile(res);
          }
        },
        error: (err: any) => {
          // this.alertService.showCommonAlertMessage(
          //   err.error.responseMessage,
          //   err.error.responseCode
          // );
        },
      });
  }

  downloadFile(res: any) {
    const fileName = `${this.statementForm?.value.userIdentity}-Account-Statement Report`;
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], fileName + '.pdf', {
      type: 'application/pdf',
    });
    this.ngZone.run(() => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 70000);
    });
  }

  searchStatement() {
    if (this.statementForm?.invalid) {
      return;
    }

    this.isLoadingStatement = true;
    this.isLoadingHistory = true;
    this.statementData = null;
    this.transactionHistory = null;
    this.hasHistoryError = false;
    this.totalRecords = 0;
    this.currentPage = 0;

    // Reset query pagination to first page
    this.query = new QueryModel(0, this.pageSize);

    const userIdentity = this.statementForm.value.userIdentity;
    const startDate = this.formatDateWithTime(
      this.statementForm.value.startDate,
      '00:00:00'
    );
    const endDate = this.formatEndDateWithConditionalTime(
      this.statementForm.value.endDate
    );

    this.searchParams = {
      userIdentity,
      startDate,
      endDate,
    };

    const initialPaginationQuery = new QueryModel(0, this.pageSize);

    forkJoin({
      accountStatement: this.cbsReportService.getAccountStatementSummary(
        userIdentity,
        {
          startDate,
          endDate,
        }
      ),
      transactionHistory: this.cbsReportService.getUserTransactionHistory(
        userIdentity,
        startDate,
        endDate,
        {
          page: initialPaginationQuery.pageNumber,
          size: initialPaginationQuery.pageSize,
          sortBy: initialPaginationQuery.sortBy,
          sortOrder: initialPaginationQuery.sortOrder,
        }
      ),
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (results) => {
          this.isLoadingStatement = false;
          this.isLoadingHistory = false;

          // Handle account statement
          if (results.accountStatement && results.accountStatement.data) {
            this.statementData = results.accountStatement.data;
          } else {
            this.statementData = null;
          }

          // Handle transaction history
          if (
            results.transactionHistory &&
            results.transactionHistory.data &&
            results.transactionHistory.data.data
          ) {
            const data = results.transactionHistory.data;
            this.transactionHistory = data.data;
            this.totalRecords = data.totalItems || 0;
            this.currentPage = data.currentPage || 0;
            this.pageSize = data.pageSize || 10;
            this.hasHistoryError = false;
          } else {
            this.transactionHistory = [];
            this.totalRecords = 0;
            this.hasHistoryError = false;
          }
        },
        error: (err) => {
          this.isLoadingStatement = false;
          this.isLoadingHistory = false;
          this.statementData = null;
          this.transactionHistory = [];
          this.totalRecords = 0;
          this.hasHistoryError = true;
          // this.alertService.showCommonAlertMessage(
          //   err.error?.responseMessage || 'Error loading statement',
          //   err.error?.responseCode || 'ERROR'
          // );
        },
      });
  }

  loadTransactionHistory(event?: LazyLoadEvent) {
    if (!this.searchParams || this.hasHistoryError) {
      return;
    }

    this.isLoadingHistory = true;

    if (event) {
      this.query = {
        ...this.commonService.getPaginationQuery(event, this.query),
      };
      // Update current page and page size from the query object that getPaginationQuery calculated
      this.currentPage = this.query.pageNumber;
      this.pageSize = this.query.pageSize;
    }

    this.cbsReportService
      .getUserTransactionHistory(
        this.searchParams.userIdentity,
        this.searchParams.startDate,
        this.searchParams.endDate,
        {
          page: this.query.pageNumber,
          size: this.query.pageSize,
          sortBy: this.query.sortBy,
          sortOrder: this.query.sortOrder,
        }
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result) => {
          this.isLoadingHistory = false;

          if (result && result.data) {
            this.transactionHistory = result.data?.data || [];
            this.totalRecords = result.data.totalItems || 0;
            this.currentPage = result.data.currentPage || 0;
            this.pageSize = result.data.pageSize || 10;
            this.hasHistoryError = false;
            // console.log(this.transactionHistory, result);
          } else {
            this.transactionHistory = [];
            this.totalRecords = 0;
            this.hasHistoryError = false;
          }
        },
        error: (err) => {
          this.isLoadingHistory = false;
          this.transactionHistory = [];
          this.totalRecords = 0;
          this.hasHistoryError = true;
          // this.alertService.showCommonAlertMessage(
          //   err.error?.responseMessage || 'Error loading transaction history',
          //   err.error?.responseCode || 'ERROR'
          // );
        },
      });
  }

  onResetSearch(event: any) {
    event.preventDefault();

    this.statementForm.reset();
    this.statementData = null;
    this.transactionHistory = null;
    this.hasHistoryError = false;
    this.totalRecords = 0;
    this.currentPage = 0;
    this.pageSize = this.pageSize;
    this.isLoadingStatement = false;
    this.isLoadingHistory = false;
    this.searchParams = null;
    this.query = new QueryModel(0, this.pageSize);
    this.maxFromDate = new Date();
    this.minFromDate = null;
    this.maxToDate = new Date();
    this.minToDate = null;
    this.formattedStartDate = '';
    this.formattedEndDate = '';
  }

  combineDateTime(date: string, time: string): Date | null {
    if (!date || !time) return null;
    // Convert '22-06-2025' to '2025-06-22'
    const [day, month, year] = date.split('-');
    const isoString = `${year}-${month}-${day}T${time}`;
    return new Date(isoString);
  }

  private formatDate(date: Date): string {
    return this.datePipe.transform(date, 'yyyy-MM-dd') || '';
  }

  private formatDateWithTime(date: Date, time: string): string {
    const dateStr = this.datePipe.transform(date, 'yyyy-MM-dd') || '';
    return `${dateStr}T${time}`;
  }

  private formatDateWithCurrentTime(date: Date): string {
    const dateStr = this.datePipe.transform(date, 'yyyy-MM-dd') || '';
    const currentTime = this.datePipe.transform(new Date(), 'HH:mm:ss') || '';
    return `${dateStr}T${currentTime}`;
  }

  private formatEndDateWithConditionalTime(date: Date): string {
    const dateStr = this.datePipe.transform(date, 'yyyy-MM-dd') || '';
    // Compare only the date part (ignore time)
    const today = startOfDay(new Date());
    const selected = startOfDay(new Date(date));
    if (isSameDay(selected, today)) {
      // If today, use current/instant time
      const currentTime = this.datePipe.transform(new Date(), 'HH:mm:ss') || '';
      return `${dateStr}T${currentTime}`;
    } else {
      // If not today, use end of day (23:59:59)
      return `${dateStr}T23:59:59`;
    }
  }
}
