import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { OverlayPanel } from 'primeng/overlaypanel';
import { IAggregatorReportFilter } from '../reconciliation.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { ReconciliationService } from '../reconciliation.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { AggregatorTransactionMismatchDetailsComponent } from '../aggregator-transaction-mismatch-details/aggregator-transaction-mismatch-details.component';
import { AggregatorTransactionMismatch, AggregatorTransactionMismatchDataResponse } from './AggregatorTransactionMismatchResponse';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { isAfter, addDays } from 'date-fns'

@Component({
  selector: 'app-aggregator-transaction-mismatch',
  templateUrl: './aggregator-transaction-mismatch.component.html',
  styleUrls: ['./aggregator-transaction-mismatch.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class AggregatorTransactionMismatchComponent implements OnInit, OnDestroy {
  isResetting = false;
  date = null;
  totalSize = 0;
  @ViewChild('dataTable') dataTable: any;
  queryModel: any = {};
  aggregatorTransactionMismatch: AggregatorTransactionMismatch[] = [];
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  dateForm!: FormGroup;
  today: Date = new Date();
  maxTodate: Date = new Date();
  transactionStatus: any[] | any = [
  { value: 0, label: 'Not Resolved' },
  { value: 1, label: 'Resolved' },
];

  $unsubscribe = new Subject<boolean>();

  constructor(
    private commonService: CommonService,
    private reconciliationService: ReconciliationService,
    private alertService: AlertService,
    private dialogService: DialogService,
    private fb: FormBuilder,
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next(true);
    this.$unsubscribe.complete();
  }

  initializeForm() {
    this.dateForm = this.fb.group({
      fromDate: [null, Validators.required],
      toDate: [null, Validators.required]
    });
  }

  setMaxToDate() {
    const value = this.dateForm.get('fromDate')?.value;
    this.dateForm.get('toDate')?.setValue(null);

    if (!value) {
      return;
    }

    let nextSevenDays = addDays(value, 6);
    if (isAfter(nextSevenDays, new Date())) {
      nextSevenDays = new Date();
    }
    this.maxTodate = new Date(nextSevenDays);
  }

  onSearch(event: any) {
    event.preventDefault();
    this.queryModel = {};

    if (this.dateForm.valid) {
      const fromDate = this.dateForm.get('fromDate')?.value;
      const toDate = this.dateForm.get('toDate')?.value;

      this.queryModel.fromDate = fromDate ? this.commonService.formatDate(fromDate) : null;
      this.queryModel.toDate = toDate ? this.commonService.formatDate(toDate) : null;

      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.queryModel.sortBy = 'id';
      this.queryModel.sortOrder = 'desc';
      if (this.dataTable) {
        this.dataTable.first = 0;
      }
      this.getAggregatorTransactionMismatch();
    } else {
      this.alertService.showWarningMessage('Please select both From Date and To Date');
    }

  }

  getAggregatorTransactionMismatch() {
    this.reconciliationService
      .getAggregatorTransactionMismatch(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: AggregatorTransactionMismatchDataResponse) => {
          if (res.responseCode == 'S100000') {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            this.aggregatorTransactionMismatch = res.data.data;

            if (this.aggregatorTransactionMismatch.length == 0) {
              this.alertService.showResponseAlert('Warning', 'No records found in this date range');
            }
          }
          else {
            this.alertService.showErrorMessage(
              res.responseMessage || 'Error fetching aggregator transaction report'
            );
          }
        },
        error: (err: any) => {
          this.reset();
          this.alertService.showErrorMessage(
            'Error fetching aggregator transaction report'
          );
        },
      });
  }

  loadData(event: LazyLoadEvent) {
    if (this.isResetting) {
      return;
    }

    if (!this.dateForm.valid) {
      return;
    }


    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getAggregatorTransactionMismatch();
  }

  setDays(dayCount: number) {
    const today = new Date();
    const startDate = addDays(today, -dayCount);
    this.dateForm.get('fromDate')?.setValue(startDate);
    this.dateForm.get('toDate')?.setValue(today);
  }

  resetCalenders() {
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    this.dateForm.reset();
  }

  onFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    if (
      this.queryModel.walletAccount ||
      this.queryModel.middlewareWalletAccount ||
      this.queryModel.featureCode ||
      this.queryModel.resolved ||
      this.queryModel.transactionAmount ||
      this.queryModel.transactionRefNo ||
      this.queryModel.aggregatorRefId ||
      this.queryModel.middlewareAggregatorRefId
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.queryModel.sortBy = 'id';
      this.queryModel.sortOrder = 'desc';
      if (this.dataTable) {
        this.dataTable.first = 0;
      }
      this.getAggregatorTransactionMismatch();
    }
    op.hide();
  }

  onResetFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    this.isResetting = true;

    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;
    this.queryModel.sortBy = 'id';
    this.queryModel.sortOrder = 'desc';

    if (this.dateForm.valid) {
      const fromDate = this.dateForm.get('fromDate')?.value;
      const toDate = this.dateForm.get('toDate')?.value;

      this.queryModel.fromDate = fromDate ? this.commonService.formatDate(fromDate) : null;
      this.queryModel.toDate = toDate ? this.commonService.formatDate(toDate) : null;
      this.getAggregatorTransactionMismatch();
    }

    if (this.dataTable) {
        this.dataTable.reset();
    }
    this.isResetting = false;
    op.hide();
  }

  onShowDetails(transaction: any) {
    this.dialogService.open(
      AggregatorTransactionMismatchDetailsComponent,
      {
        data: {
          transaction: transaction
        },
        header: 'Mismatch Details',
        width: '800px',
        contentStyle: { overflow: 'auto' },
        baseZIndex: 10000,
        maximizable: true,
      }
    );
  }

  private reset() {
    this.dateForm.reset();
    this.queryModel = {};
    this.aggregatorTransactionMismatch = [];
    this.totalSize = 0;
  }
}
