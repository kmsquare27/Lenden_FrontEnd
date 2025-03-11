import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DatePipe } from '@angular/common';
import {
  MobileRechargeReportService,
  Transaction,
  ApiResponse,
} from '../mobile-recharge-report.service';
import { saveAs } from 'file-saver';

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

  totalRecords: number = 0;
  rows: number = 5;
  first: number = 0;
  currentPage: number = 1;

  constructor(
    private fb: FormBuilder,
    private transactionService: MobileRechargeReportService,
    private datePipe: DatePipe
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
    const params = this.getParamsBasedOnFormState();
    this.transactionService.getTransactions().subscribe((response) => {
      this.transactions = response.data.data;
      this.totalRecords = response.data.totalItems;
      this.rows = response.data.pageSize;
      this.currentPage = response.data.currentPage;
    });
  }

  search() {
    const params = this.getParamsBasedOnFormState();
    this.transactionService
      .getTransactions(
        this.currentPage,
        this.rows,
        params.transactionStatus,
        params.settlementStatus,
        params.transactionRefundStatus,
        params.transactionRefNo,
        params.fromDate,
        params.toDate
      )
      .subscribe((response) => {
        this.transactions = response.data.data;
        this.totalRecords = response.data.totalItems;
        this.rows = response.data.pageSize;
        this.currentPage = response.data.currentPage;
      });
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

  onPageChange(event: any) {
    this.first = event.first;
    this.rows = event.rows;
    this.currentPage = event.page + 1;
    this.search();
  }
}
