import { Component } from '@angular/core';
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
export class MobileRechargeTransactionHistoryListComponent {
  searchForm: FormGroup;
  transactions: Transaction[] = [];
  statusOptions = Object.entries(Status)
    .filter(([key, value]) => isNaN(Number(key)))
    .map(([key, value]) => ({ label: key, value: value }));

  constructor(
    private fb: FormBuilder,
    private transactionService: MobileRechargeReportService,
    private datePipe: DatePipe
  ) {
    this.searchForm = this.fb.group({
      transactionRefNo: [''],
      transactionStatus: [Status.SUCCESS],
      settlementStatus: [Status.SUCCESS],
      transactionRefundStatus: [Status.SUCCESS],
      fromDate: [null],
      toDate: [null],
    });
  }
  ngOnInit() {
    this.loadInitialTransactions();
  }
  private loadInitialTransactions() {
    this.transactionService.getTransactions().subscribe((response) => {
      this.transactions = response.data.data;
    });
  }
  search() {
    const formValue = this.searchForm.value;
    const params = {
      transactionRefNo: formValue.transactionRefNo,
      transactionStatus: formValue.transactionStatus,
      settlementStatus: formValue.settlementStatus,
      transactionRefundStatus: formValue.transactionRefundStatus,
      fromDate:
        this.datePipe.transform(formValue.fromDate, 'yyyy-MM-dd') ?? undefined,
      toDate:
        this.datePipe.transform(formValue.toDate, 'yyyy-MM-dd') ?? undefined,
    };

    this.transactionService
      .getTransactions(
        0,
        10,
        params.transactionStatus,
        params.settlementStatus,
        params.transactionRefundStatus,
        params.transactionRefNo,
        params.fromDate,
        params.toDate
      )
      .subscribe((response) => {
        this.transactions = response.data.data;
      });
  }
  export() {
    const formValue = this.searchForm.value;
    const params = {
      transactionRefNo: formValue.transactionRefNo,
      transactionStatus: formValue.transactionStatus,
      settlementStatus: formValue.settlementStatus,
      transactionRefundStatus: formValue.transactionRefundStatus,
      fromDate:
        this.datePipe.transform(formValue.fromDate, 'yyyy-MM-dd') ?? undefined,
      toDate:
        this.datePipe.transform(formValue.toDate, 'yyyy-MM-dd') ?? undefined,
    };

    this.transactionService.exportTransactions(params).subscribe((blob) => {
      saveAs(blob, 'Mobile Recharge Settlement Report.xlsx');
    });
  }
}
