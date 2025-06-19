import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import * as saveAs from 'file-saver';
import { LazyLoadEvent } from 'primeng/api';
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
    this.initiateForm();
  }

  initiateForm() {
    this.trialBalanceForm = this.formBuilder.group({
      endDate: ['', [Validators.required]],
      startDate: ['', [Validators.required]],
    });
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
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

  private formatDate(date: Date): string {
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

    this.trialBalanceForm?.patchValue({
      startDate: this.formattedStartDate,
      endDate: this.formattedEndDate,
    });

    this.cbsReportService
      .getTrailBalance(this.trialBalanceForm?.value)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.isResponse = true;
            this.trailBalanceList = res.data;
            this.data = res.data.data; // Store row data array

            this.columnHeaders = res.data.columnHeaders;
            // Store columnHeaders array
            this.columnNames = this.columnHeaders.map(
              (column) => column.columnName
            ); // Store all columnName values
            this.rows = this.data.map((column) => column.row); // Store all rows

            this.colSize = this.columnNames.length;
            this.noOfRows = this.rows.length;

            // this.router.navigate(['/admin/cbs-report/balance-sheet/list'], {});
          }
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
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

    // this.trialBalanceForm?.patchValue({
    //   startDate: this.formattedDate,
    //   endDate: this.formattedDate,
    // });
    this.cbsReportService
      .exportTrailBalance(this.trialBalanceForm?.value)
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
