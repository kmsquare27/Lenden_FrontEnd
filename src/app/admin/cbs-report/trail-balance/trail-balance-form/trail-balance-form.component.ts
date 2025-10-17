import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import saveAs from 'file-saver';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ErrorMessage } from '../../../../shared/Entity/error-message.enum';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { ITrailBalance } from '../../cbs-report-response.model';
import { CbsReportService } from '../../cbs-report.service';

export let data: any;
@Component({
    selector: 'app-general-ledger-form',
    templateUrl: './trail-balance-form.component.html',
    styleUrls: ['./trail-balance-form.component.scss'],
    standalone: false
})
export class TrailBalanceFormComponent implements OnInit {
  queryModel: ITrailBalance = new ITrailBalance(0, 10);
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  maxDate: any;
  minDate: any;

  data: any[] = [];
  columnHeaders: any[] = [];
  columnNames: any[] = [];
  rows: any[] = [];
  endDate: ITrailBalance | any;
  listDataTemp: any[] = [];
  isResponse: boolean = false;
  colSize: any;
  noOfRows: any;
  rowsPerPageOptions = [10, 20, 30, 50, 100];
  first = 0;
  totalRecords: number = 0;
  rowss: number = 10;

  formattedDate: string = '';

  trailBalanceList: any[] = [];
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

  trialBalanceForm: FormGroup | any;

  formattedStartDate: string = '';

  formattedEndDate: string = '';

  today: Date = new Date();
  window = window;

  selectedStartdate: any;
  selectedEndDate: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private cbsReportService: CbsReportService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    const today = new Date();
    const thirtyDaysAgo = new Date();
    const yesterday = new Date(today);

    // Reset time to midnight to avoid time-related issues
    today.setHours(0, 0, 0, 0);
    yesterday.setHours(0, 0, 0, 0);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    yesterday.setDate(today.getDate() - 1);
    thirtyDaysAgo.setDate(today.getDate() - 30);

    this.maxToDate = today;
    this.maxFromDate = today;

    // Initialize form with Date objects
    this.trialBalanceForm = this.formBuilder.group({
      startDate: [thirtyDaysAgo, [Validators.required]],
      endDate: [today, [Validators.required]],
    });

    // Format dates for API calls
    this.formattedStartDate = this.formatDate(thirtyDaysAgo);
    this.formattedEndDate = this.formatDate(today);
    this.selectedStartdate = thirtyDaysAgo;
    this.selectedEndDate = today;

    // Trigger initial search
    setTimeout(() => {
      this.searchTrailBalance();
    });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
  }

  onDateSelect($event: any, type: string) {
    const selectedDateTime = new Date($event);
    this.selectedStartdate = this.trialBalanceForm?.value.startDate;
    this.selectedEndDate = this.trialBalanceForm?.value.endDate;

    if (!isNaN(selectedDateTime.getTime())) {
      if (type.toLowerCase() == 'start') {
        this.formattedStartDate = this.formatDate(selectedDateTime);
        this.minToDate = new Date(this.formattedStartDate);
      } else if (type.toLowerCase() == 'end') {
        this.formattedEndDate = this.formatDate(selectedDateTime);
      }
    }
  }
  private formatDate(date: Date): string {
    if (!(date instanceof Date)) {
      date = new Date(date);
    }
    return this.datePipe.transform(date, 'yyyy-MM-dd') || '';
  }

  checkDateValidity() {
    const startDate = this.trialBalanceForm.get('startDate').value;
    const endDate = this.trialBalanceForm.get('endDate').value;

    if (startDate && endDate && startDate > endDate) {
      this.trialBalanceForm
        .get('startDate')
        .setErrors({ greaterThanEndDate: true });
      this.trialBalanceForm
        .get('endDate')
        .setErrors({ lessThanStartDate: true });

      this.alertService.showCommonAlertMessage(
        ErrorMessage.GREATER_THAN_END_DATE,
        ResponseCodeEnum.DATE_ERROR
      );
    } else {
      this.trialBalanceForm.get('startDate').setErrors(null);
      this.trialBalanceForm.get('endDate').setErrors(null);
    }

    if (startDate && startDate > this.today) {
      this.trialBalanceForm
        .get('startDate')
        .setErrors({ greaterThanToday: true });
      this.alertService.showCommonAlertMessage(
        ErrorMessage.START_DATE_GREATER_THAN_TODAY,
        ResponseCodeEnum.DATE_ERROR
      );
    } else {
      this.trialBalanceForm.get('startDate').setErrors(null);
    }

    if (endDate && endDate > this.today) {
      this.trialBalanceForm
        .get('endDate')
        .setErrors({ greaterThanToday: true });
      this.alertService.showCommonAlertMessage(
        ErrorMessage.END_DATE_GREATER_THAN_TODAY,
        ResponseCodeEnum.DATE_ERROR
      );
    } else {
      this.trialBalanceForm.get('endDate').setErrors(null);
    }
  }

  searchTrailBalance() {
    this.checkDateValidity();

    if (this.trialBalanceForm?.invalid) {
      return;
    }

    // Get current form values and format them for API
    const formValues = this.trialBalanceForm.value;
    const apiRequest = {
      startDate: this.formatDate(formValues.startDate),
      endDate: this.formatDate(formValues.endDate),
    };

    this.cbsReportService.getTrailBalance(apiRequest).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.isResponse = true;
          this.trailBalanceList = res.data;
          this.data = res.data.data;
          data = res;

          this.columnHeaders = res.data.columnHeaders;
          this.columnNames = this.columnHeaders.map(
            (column) => column.columnName
          );
          this.rows = this.data.map((column) => column.row);

          this.colSize = this.columnNames.length;
          this.noOfRows = this.rows.length;

          // Store selected dates in the data object
          data.selectedDates = {
            startDate: formValues.startDate,
            endDate: formValues.endDate,
            formattedStartDate: apiRequest.startDate,
            formattedEndDate: apiRequest.endDate,
          };
        }
        // this.alertService.showCommonAlertMessage(
        //   res.responseMessage,
        //   res.responseCode
        // );
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  exportReport() {
    this.queryModel.pageSize = -1;
    this.checkDateValidity();

    if (this.trialBalanceForm?.invalid) {
      return;
    }

    // Format dates to ISO format for export
    const formData = { ...this.trialBalanceForm.value };

    if (formData.startDate) {
      formData.startDate = this.commonService.formatDateToISO(formData.startDate, 'start', 'date');
    }

    if (formData.endDate) {
      formData.endDate = this.commonService.formatDateToISO(formData.endDate, 'end', 'date');
    }

    if (!formData.startDate || !formData.endDate) {
      return;
    }

    this.cbsReportService
      .exportTrailBalance(formData)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          this.queryModel.pageSize = 10;
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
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
    const fileName = 'Trail-Balance-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }

  formatCellValue(value: any, columnIndex: number): string {
    if (this.columnHeaders && this.columnHeaders[columnIndex]) {
      return this.columnHeaders[columnIndex].columnType === 'numeric'
        ? this.formatNumberWithFourDecimals(value)
        : value;
    }
    return value;
  }
}
