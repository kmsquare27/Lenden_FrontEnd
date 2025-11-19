import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { saveAs } from 'file-saver';
import { LazyLoadEvent } from 'primeng/api';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  MobileRechargeReportService,
  Transaction,
} from '../mobile-recharge-report.service';
import { TransactionFilter } from './mobile-recharge-transaction-history-list.model';

enum Status {
  INITIATED = 0,
  SUCCESS = 1,
  PENDING = 2,
  FAILED = 3,
  REVERSE = 4,
}

@Component({
  selector: 'app-mobile-recharge-transaction-history-list',
  templateUrl: './mobile-recharge-transaction-history-list.component.html',
  styleUrls: ['./mobile-recharge-transaction-history-list.component.scss'],
  providers: [DatePipe],
})
export class MobileRechargeTransactionHistoryListComponent implements OnInit {
  searchForm: FormGroup;
  transactions: Transaction[] = [];
  statusOptions = Object.entries(Status)
    .filter(([key, value]) => isNaN(Number(key)))
    .map(([key, value]) => ({ label: key, value: value }));
  private initialFormValues: any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  queryModel: TransactionFilter = new TransactionFilter(0, 10);
  totalSize: number = 0;

  constructor(
    private fb: FormBuilder,
    private transactionService: MobileRechargeReportService,
    private datePipe: DatePipe,
    private alertService: AlertService,
    private commonService: CommonService
  ) {
    this.searchForm = this.fb.group({
      transactionRefNo: [''],
      transactionStatus: [''],
      settlementStatus: [''],
      transactionRefundStatus: [''],
      fromDate: [null],
      toDate: [null],
    });
    this.initialFormValues = this.searchForm.value;
  }

  ngOnInit() {
    this.loadInitialTransactions();
  }

  private loadInitialTransactions() {
    this.transactionService.getTransactions(this.queryModel).subscribe({
      next: (res: any) => {
        console.log(res);
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.transactions = [...res.data.data];
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }
  // .subscribe((response) => {
  //   this.transactions = response.data.data;
  //   this.totalRecords = response.data.totalItems;
  //   this.rows = response.data.pageSize;
  //   this.currentPage = response.data.currentPage;
  // });
  search() {
    // Get values from the form and update queryModel
    const formValues = this.searchForm.value;
    this.queryModel.transactionRefNo = formValues.transactionRefNo;
    this.queryModel.transactionStatus = formValues.transactionStatus;
    this.queryModel.settlementStatus = formValues.settlementStatus;
    this.queryModel.transactionRefundStatus =
      formValues.transactionRefundStatus;
    this.queryModel.fromDate = formValues.fromDate;
    this.queryModel.toDate = formValues.toDate;

    // Format dates if they exist
    this.queryModel.fromDate = this.queryModel.fromDate
      ? this.commonService
          .getUTCDate(this.queryModel.fromDate)
          .toISOString()
          .split('T')[0]
      : null;
    this.queryModel.toDate = this.queryModel.toDate
      ? this.commonService
          .getUTCDate(this.queryModel.toDate)
          .toISOString()
          .split('T')[0]
      : null;

    // Reset pagination when searching
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;

    // Load transactions with updated query model
    this.loadInitialTransactions();
  }

  export() {
    const params = this.getParamsBasedOnFormState();
    this.transactionService.exportTransactions(params).subscribe((blob) => {
      saveAs(blob, 'Mobile Recharge Settlement Report.xlsx');
    });
  }

  private getParamsBasedOnFormState(): any {
    const formValue = this.searchForm.value;
    const params: any = {};

    Object.keys(formValue).forEach((key) => {
      const currentValue = formValue[key];
      const initialValue = this.initialFormValues[key];

      if (currentValue !== initialValue) {
        if (key === 'fromDate' || key === 'toDate') {
          const formattedDate = this.datePipe.transform(
            currentValue,
            'yyyy-MM-dd'
          );
          if (formattedDate) {
            params[key] = formattedDate;
          }
        } else {
          params[key] = currentValue;
        }
      }
    });

    return params;
  }

  loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.loadInitialTransactions();
  }

  reset() {
    // Reset form to initial values
    this.searchForm.reset(this.initialFormValues);

    // Reset queryModel to default values
    this.queryModel = new TransactionFilter(0, 10);
    this.queryModel.transactionRefNo = null;
    this.queryModel.transactionStatus = null;
    this.queryModel.settlementStatus = null;
    this.queryModel.transactionRefundStatus = null;
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;

    // Reload transactions with reset filters
    this.loadInitialTransactions();
  }

  hasActiveFilters(): boolean {
    const formValues = this.searchForm.value;
    return !!(
      (formValues.transactionRefNo && formValues.transactionRefNo.trim()) ||
      formValues.transactionStatus ||
      formValues.settlementStatus ||
      formValues.transactionRefundStatus ||
      formValues.fromDate ||
      formValues.toDate
    );
  }
}
