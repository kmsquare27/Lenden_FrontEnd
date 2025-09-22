import { Component, NgZone, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { forkJoin, Subject, takeUntil } from 'rxjs';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { LazyLoadEvent } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { QueryModel } from './../../../shared/common/query.model';
import { ErrorMessage } from '../../../shared/Entity/error-message.enum';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { formatNumberWithFourDecimals } from '../../../shared/common/common.constant';
import { CbsReportService } from '../cbs-report.service';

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

  userTypeList = [
    { id: 'customer', name: 'Customer' },
    { id: 'merchant', name: 'Merchant' },
  ];

  today: Date = new Date();

  statementData: any = null;

  transactionHistory: any = null;

  isLoadingStatement: boolean = false;
  isLoadingHistory: boolean = false;

  // Pagination properties
  totalRecords: number = 0;
  currentPage: number = 0;
  pageSize: number = 10;

  // Store search parameters for pagination
  searchParams: any = null;

  constructor(
    private cbsReportService: CbsReportService,
    private alertService: AlertService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe,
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

  export() {
    this.checkDateValidity();

    if (this.statementForm?.invalid) {
      return;
    }
    const userIdentity = this.statementForm.value.userIdentity;

    this.cbsReportService
      .exportStatementReport(
        userIdentity,
        {
          startDate: this.formattedStartDate,
          endDate: this.formattedEndDate
        }
      )
      .pipe(
        takeUntil(this.destroy$)
      )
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
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  downloadFile(res: any) {
    const userType =
      this.statementForm?.value.userType === 'merchant'
        ? 'Merchant'
        : 'Customer';
    const fileName =
      userType + `-${this.statementForm?.value.userIdentity}-Statement Report`;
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
    this.statementData = null;
    this.transactionHistory = null;
    this.totalRecords = 0;
    this.currentPage = 0;

    const userIdentity = this.statementForm.value.userIdentity;
    const startDate = this.formatDateWithTime(this.statementForm.value.startDate, '00:00:00');
    const endDate = this.formatDateWithCurrentTime(this.statementForm.value.endDate);

    // Store search parameters for pagination
    this.searchParams = {
      userIdentity,
      startDate,
      endDate
    };

    // Load account statement summary
    this.cbsReportService.getAccountStatementSummary(userIdentity, {
      startDate,
      endDate
    }).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (result) => {
        this.isLoadingStatement = false;

        if (result && result.data) {
          this.statementData = result.data;
        } else {
          this.statementData = null;
        }

        // Load first page of transaction history
        this.loadTransactionHistory();
      },
      error: (err) => {
        this.isLoadingStatement = false;
        this.statementData = null;
        // this.alertService.showCommonAlertMessage(
        //   err.error?.responseMessage || 'Error loading statement',
        //   err.error?.responseCode || 'ERROR'
        // );
      }
    });
  }

  loadTransactionHistory(event?: LazyLoadEvent) {
    if (!this.searchParams) {
      return;
    }

    this.isLoadingHistory = true;

    // Handle lazy load event or default values
    const page = event ? Math.floor((event.first || 0) / (event.rows || 10)) : 0;
    const pageSize = event?.rows || this.pageSize;

    this.currentPage = page;
    this.pageSize = pageSize;

    const paginationQuery = new QueryModel(page, pageSize);

    this.cbsReportService.getUserTransactionHistory(
      this.searchParams.userIdentity,
      this.searchParams.startDate,
      this.searchParams.endDate,
      paginationQuery
    ).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (result) => {
        this.isLoadingHistory = false;

        if (result && result.data) {
          this.transactionHistory = result.data;
          // Assuming the API returns total count in the response
          this.totalRecords = result.totalCount || result.total || 0;
        } else {
          this.transactionHistory = null;
          this.totalRecords = 0;
        }
      },
      error: (err) => {
        this.isLoadingHistory = false;
        this.transactionHistory = null;
        this.totalRecords = 0;
        // this.alertService.showCommonAlertMessage(
        //   err.error?.responseMessage || 'Error loading transaction history',
        //   err.error?.responseCode || 'ERROR'
        // );
      }
    });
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
}
