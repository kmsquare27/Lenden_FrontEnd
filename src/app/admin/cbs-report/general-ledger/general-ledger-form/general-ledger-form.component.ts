import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import * as saveAs from 'file-saver';
import moment from 'moment';
import { differenceInDays, format } from 'date-fns';
import { LazyLoadEvent } from 'primeng/api';
import { catchError, forkJoin, of } from 'rxjs';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { GenerateReportService } from 'src/app/shared/services/generate-report.service';
import { ErrorMessage } from '../../../../shared/Entity/error-message.enum';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { IGeneralLedger } from '../../cbs-report-response.model';
import { CbsReportService } from '../../cbs-report.service';
export let data: any;
@Component({
  selector: 'app-general-ledger-form',
  templateUrl: './general-ledger-form.component.html',
  styleUrls: ['./general-ledger-form.component.scss'],
})
export class GeneralLedgerFormComponent implements OnInit {
  queryModel: IGeneralLedger = new IGeneralLedger(0, 10);
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  maxDate: any;
  minDate: any;

  balanceSheetForm: FormGroup | any;
  data: any[] = [];
  columnHeaders: any[] = [];
  columnNames: any[] = [];
  rows: any[] = [];
  endDate: IGeneralLedger | any;
  listDataTemp: any[] = [];
  isResponse: boolean = false;
  colSize: any;
  noOfRows: any;
  rowsPerPageOptions = [10, 20, 30, 50, 100];
  first = 0;
  totalRecords: number = 0;
  rowss: number = 10;

  formattedDate: string = '';

  balanceSheetList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  selectedItems: any = [];

  isExportable: boolean = false;

  fromDate: any = new Date();
  toDate: any = new Date();

  generalLedgerForm: FormGroup | any;

  formattedStartDate: string = '';

  formattedEndDate: string = '';

  glAccountlist: any[] = [];

  today: Date = new Date();
  window = window;

  selectedStartdate: any;
  selectedEndDate: any;
  exportDateRangeInDays: number = 100;
  downloadDateRangeText: string = '';
  showDownloadConfirmModal: boolean = false;
  reportCode: string = 'R-GENERAL-LEDGER-REPORT';
  downloadLoading: boolean = false;

  constructor(
    private alertService: AlertService,
    private commonService: CommonService,
    private cbsReportService: CbsReportService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe,
    private generateReportService: GenerateReportService
  ) {}

  ngOnInit(): void {
    // Set the default dates before initiating the form
    const today = new Date();
    this.maxFromDate = today;
    this.maxToDate = today;
    this.minToDate = today; // Since both dates should be today

    this.getDropDowns();
    this.initiateForm();
  }

  initiateForm() {
    const today = new Date();
    const formattedToday = this.formatDate(today);

    this.generalLedgerForm = this.formBuilder.group({
      toDate: [today, [Validators.required]],
      fromDate: [today, [Validators.required]],
      glAccountId: ['', [Validators.required]],
    });

    // Set the formatted dates
    this.formattedStartDate = formattedToday;
    this.formattedEndDate = formattedToday;

    // Trigger initial date selection to ensure proper state
    this.onDateSelect(today, 'start');
    this.onDateSelect(today, 'end');
  }

  onDateSelect($event: any, type: string) {
    const selectedDateTime = new Date($event);
    this.selectedStartdate = this.generalLedgerForm?.value.fromDate;
    this.selectedEndDate = this.generalLedgerForm?.value.toDate;

    if (!isNaN(selectedDateTime.getTime())) {
      if (type.toLowerCase() === 'start') {
        this.formattedStartDate = this.formatDate(selectedDateTime);
        this.minToDate = new Date(this.formattedStartDate); // Update minToDate

        // If end date is before new start date, update it
        const toDate = this.generalLedgerForm.get('toDate').value;
        if (toDate && toDate < selectedDateTime) {
          this.generalLedgerForm.patchValue({ toDate: selectedDateTime });
          this.formattedEndDate = this.formatDate(selectedDateTime);
        }
      } else if (type.toLowerCase() === 'end') {
        this.formattedEndDate = this.formatDate(selectedDateTime);
      }

      // Run validation after date selection
      this.checkDateValidity();
    }
  }

  private formatDate(date: Date): string {
    return this.datePipe.transform(date, 'yyyy-MM-dd') || '';
  }

  private getDropDowns() {
    forkJoin({
      glAccount: this.cbsReportService
        .getAllGlAccounts()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.glAccountlist = [...res.glAccount.data];
    });
  }

  checkDateValidity() {
    const fromDate = this.generalLedgerForm.get('fromDate').value;
    const toDate = this.generalLedgerForm.get('toDate').value;

    // Reset previous errors
    this.generalLedgerForm.get('fromDate').setErrors(null);
    this.generalLedgerForm.get('toDate').setErrors(null);

    if (fromDate && toDate) {
      // Convert to midnight for date comparison
      const startDateTime = new Date(fromDate).setHours(0, 0, 0, 0);
      const endDateTime = new Date(toDate).setHours(0, 0, 0, 0);
      const todayDateTime = new Date(this.today).setHours(0, 0, 0, 0);

      if (startDateTime > endDateTime) {
        this.generalLedgerForm
          .get('fromDate')
          .setErrors({ greaterThanEndDate: true });
        this.generalLedgerForm
          .get('toDate')
          .setErrors({ lessThanStartDate: true });
        this.alertService.showCommonAlertMessage(
          ErrorMessage.GREATER_THAN_END_DATE,
          ResponseCodeEnum.DATE_ERROR
        );
      }

      if (startDateTime > todayDateTime) {
        this.generalLedgerForm
          .get('fromDate')
          .setErrors({ greaterThanToday: true });
        this.alertService.showCommonAlertMessage(
          ErrorMessage.START_DATE_GREATER_THAN_TODAY,
          ResponseCodeEnum.DATE_ERROR
        );
      }

      if (endDateTime > todayDateTime) {
        this.generalLedgerForm
          .get('toDate')
          .setErrors({ greaterThanToday: true });
        this.alertService.showCommonAlertMessage(
          ErrorMessage.END_DATE_GREATER_THAN_TODAY,
          ResponseCodeEnum.DATE_ERROR
        );
      }
    }
  }
  protected loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
  }

  searchGeneralLedger() {
    this.checkDateValidity();

    if (this.generalLedgerForm?.invalid) {
      return;
    }

    // Store the current date values to preserve them
    const startDateValue = this.generalLedgerForm.get('fromDate').value;
    const endDateValue = this.generalLedgerForm.get('toDate').value;
    const glAccountIdValue = this.generalLedgerForm.get('glAccountId').value;

    // Store selected dates for later use
    this.selectedStartdate = startDateValue;
    this.selectedEndDate = endDateValue;

    this.generalLedgerForm?.patchValue({
      fromDate: this.formattedStartDate,
      toDate: this.formattedEndDate,
    });
    this.cbsReportService
      .getGeneralLedgerReport(this.generalLedgerForm?.value)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.isResponse = true;
            this.balanceSheetList = res.data;
            this.data = res.data.data;
            this.columnHeaders = res.data.columnHeaders;
            this.columnNames = this.columnHeaders.map(
              (column) => column.columnName
            );
            this.rows = this.data.map((column) => column.row);
            this.colSize = this.columnNames.length;
            this.noOfRows = this.rows.length;

            // Restore the original date objects for the form controls
            this.generalLedgerForm.patchValue({
              fromDate: startDateValue,
              toDate: endDateValue,
              glAccountId: glAccountIdValue,
            });
          }
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        },
        error: (err: any) => {
          // Restore the original date objects in case of error too
          this.generalLedgerForm.patchValue({
            fromDate: startDateValue,
            toDate: endDateValue,
            glAccountId: glAccountIdValue,
          });

          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  onDownloadRequest(): void {
    // Validate date range for download
    const { fromDate, toDate } = this.generalLedgerForm.value;

    if (fromDate && toDate) {
      const diffDays = differenceInDays(toDate, fromDate) + 1;

      if (diffDays > this.exportDateRangeInDays) {
        this.alertService.showWarningMessage(
          `You can only download data for a maximum of ${this.exportDateRangeInDays} days at a time.`
        );
        return;
      }

      // Format date range text
      this.downloadDateRangeText = `${format(
        fromDate,
        'dd-MM-yyyy'
      )} to ${format(toDate, 'dd-MM-yyyy')}`;
    } else if (!fromDate || !toDate) {
      this.alertService.showErrorMessage(
        'Please select both From Date and To Date for download request.'
      );
      return;
    } else {
      const today = new Date();
      this.downloadDateRangeText = this.formatDate(today);
    }

    // Show confirmation modal
    this.showDownloadConfirmModal = true;
  }

  exportReport() {
    this.downloadLoading = true;
    this.queryModel.pageSize = -1;
    this.checkDateValidity();

    if (this.generalLedgerForm?.invalid) {
      this.downloadLoading = false;
      return;
    }

    const formData = { ...this.generalLedgerForm.value };

    const payload: any = {
      reportCode: this.reportCode,
      fromDate: format(formData.fromDate, 'yyyy-MM-dd'),
      toDate: format(formData.toDate, 'yyyy-MM-dd'),
      glAccountId: formData.glAccountId,
    };

    this.generateReportService.generateDynamicReport(payload).subscribe({
      next: (response: any) => {
        this.showDownloadConfirmModal = false;
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showSuccessMessage(response.responseMessage);
        } else {
          this.alertService.showErrorMessage(
            'Failed to request download: ' + response.responseMessage
          );
        }
        this.downloadLoading = false;
      },
      error: (err) => {
        this.showDownloadConfirmModal = false;
        this.alertService.showErrorMessage(err);
        this.downloadLoading = false;
      },
    });

    // Old implementation - commented out
    // const formValue = { ...this.generalLedgerForm?.value };
    // if (formValue.fromDate) {
    //   formValue.fromDate = moment(formValue.fromDate).format('YYYY-MM-DD');
    // }
    // if (formValue.toDate) {
    //   formValue.toDate = moment(formValue.toDate).format('YYYY-MM-DD');
    // }
    // this.cbsReportService.exportGeneralLedger(formValue).subscribe({
    //   next: (res: any) => {
    //     this.downloadFile(res);
    //     this.queryModel.pageSize = 10;
    //     if (res.body.responseCode !== 'S100000') {
    //       this.alertService.showCommonAlertMessage(
    //         res.body.responseMessage,
    //         res.body.responseCode
    //       );
    //     }
    //   },
    //   error: (err: any) => {
    //     this.alertService.showCommonAlertMessage(
    //       err.error.responseMessage,
    //       err.error.responseCode
    //     );
    //   },
    // });
  }

  // downloadFile(res: any) {
  //   const fileName = 'General-Ledger-Report';
  //   const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
  //   const file = new File([blob], fileName + '.xlsx', {
  //     type: 'application/vnd.ms.excel',
  //   });
  //   saveAs(file);
  // }

  cancelDownload(): void {
    this.showDownloadConfirmModal = false;
  }

  // Add this new method to format values based on column type
  formatValueByColumnType(value: any, columnIndex: number): string {
    if (this.columnHeaders && this.columnHeaders[columnIndex]) {
      const columnHeader = this.columnHeaders[columnIndex];

      // Check if the column is numeric and should be formatted
      if (
        columnHeader.columnDisplayType === 'DECIMAL' ||
        columnHeader.columnType === 'numeric'
      ) {
        return this.formatNumberWithFourDecimals(value);
      }

      // Check if the column is entry_date and should be formatted as date
      // if (columnHeader.columnName === 'entry_date') {
      //   return this.formatEntryDate(value);
      // }
    }

    // For other columns, return the value as is
    return value || '';
  }

  // Add this new method to format entry date
  private formatEntryDate(value: any): string {
    if (!value) return '';

    // Handle the case where date comes as "025-06-30" format
    // This looks like a year with only 3 digits, we need to fix it
    if (typeof value === 'string' && value.includes('-')) {
      const parts = value.split('-');
      if (parts.length === 3) {
        // If year is 3 digits, assume it's missing the first digit (should be 2025)
        if (parts[0].length === 3) {
          const year = '2' + parts[0]; // Convert "025" to "2025"
          const month = parts[1];
          const day = parts[2];
          const dateString = `${year}-${month}-${day}`;

          // Try to parse and format the date
          const date = new Date(dateString);
          if (!isNaN(date.getTime())) {
            return this.datePipe.transform(date, 'yyyy-dd-MM') || value;
          }
        }
      }
    }

    // If it's already a valid date format, try to format it
    const date = new Date(value);
    if (!isNaN(date.getTime())) {
      return this.datePipe.transform(date, 'yyyy-dd-MM') || value;
    }

    // If all else fails, return the original value
    return value;
  }
}
