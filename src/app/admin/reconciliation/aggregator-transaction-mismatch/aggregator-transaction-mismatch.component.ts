import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { IAggregatorReportFilter } from '../reconciliation.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { ReconciliationService } from '../reconciliation.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { AggregatorTransactionMismatchDetailsComponent } from '../aggregator-transaction-mismatch-details/aggregator-transaction-mismatch-details.component';
import {
  AggregatorTransactionMismatch,
  AggregatorTransactionMismatchDataResponse,
} from './AggregatorTransactionMismatchResponse';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { addDays, format, isAfter } from 'date-fns';
import saveAs from 'file-saver';

const MAX_DAYS_RANGE = 30;

@Component({
    selector: 'app-aggregator-transaction-mismatch',
    templateUrl: './aggregator-transaction-mismatch.component.html',
    styleUrls: ['./aggregator-transaction-mismatch.component.scss'],
    providers: [DialogService, DynamicDialogRef],
    standalone: false
})
export class AggregatorTransactionMismatchComponent
  implements OnInit, OnDestroy
{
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
  minTodate: Date = new Date();
  transactionStatus: any[] | any = [
    { value: false, label: 'Not Resolved' },
    { value: true, label: 'Resolved' },
  ];
  $unsubscribe = new Subject<boolean>();

  constructor(
    private commonService: CommonService,
    private reconciliationService: ReconciliationService,
    private alertService: AlertService,
    private dialogService: DialogService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();

    // Subscribe to query parameters
    this.route.queryParams
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe((params) => {
        const date = params['date'];
        const featureCode = params['featureCode'];

        if (date) {
          this.dateForm.get('fromDate')?.setValue(new Date(date));
          this.dateForm.get('toDate')?.setValue(new Date(date));

          const fromDate = new Date(date);
          this.queryModel.fromDate = this.commonService.formatDate(fromDate);
          this.queryModel.toDate = this.commonService.formatDate(fromDate);

          if (featureCode) {
            this.queryModel.featureCode = featureCode;
          }

          this.applyFilter(false);
        }
      });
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

    let nextNumberDays = addDays(value, MAX_DAYS_RANGE);
    if (isAfter(nextNumberDays, new Date())) {
      nextNumberDays = new Date();
    }
    this.maxTodate = new Date(nextNumberDays);
    this.minTodate = new Date(value);
  }

  onSearch(event: any) {
    event.preventDefault();
    this.queryModel = {};

    if (this.dateForm.valid) {
      const fromDate = this.dateForm.get('fromDate')?.value;
      const toDate = this.dateForm.get('toDate')?.value;
      // const toDate = fromDate;

      this.queryModel.fromDate = fromDate
        ? this.commonService.formatDate(fromDate)
        : null;
      this.queryModel.toDate = toDate
        ? this.commonService.formatDate(toDate)
        : null;

      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.queryModel.sortBy = 'id';
      this.queryModel.sortOrder = 'desc';
      if (this.dataTable) {
        this.dataTable.first = 0;
      }
      this.getAggregatorTransactionMismatch();
    } else {
      this.alertService.showWarningMessage(
        'Please select date to search the mismatch data'
      );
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
              this.alertService.showResponseAlert(
                'Warning',
                'No records found in this date range'
              );
            }
          } else {
            this.alertService.showErrorMessage(
              res.responseMessage ||
                'Error fetching aggregator transaction report'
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

  loadData(event: TableLazyLoadEvent) {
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

  applyFilter(hideOverlay: boolean = true) {
    // this.queryModel.walletAccount ||
    if (
      this.queryModel.featureCode ||
      this.queryModel.isResolved ||
      this.queryModel.transactionAmount ||
      this.queryModel.transactionRefNo ||
      this.queryModel.aggregatorRefId
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.queryModel.sortBy = 'id';
      this.queryModel.sortOrder = 'desc';
      if (this.dataTable) {
        this.dataTable.first = 0;
      }

      if (this.dateForm.valid) {
        const fromDate = this.dateForm.get('fromDate')?.value;
        // const toDate = fromDate;
        const toDate = this.dateForm.get('toDate')?.value;

        this.queryModel.fromDate = fromDate
          ? this.commonService.formatDate(fromDate)
          : null;
        this.queryModel.toDate = toDate
          ? this.commonService.formatDate(toDate)
          : null;
        this.getAggregatorTransactionMismatch();
      }
      // this.getAggregatorTransactionMismatch();
    }
  }

  onFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    this.applyFilter();
    op.hide();
  }

  onResetFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    this.isResetting = true;
    this.queryModel = new IAggregatorReportFilter(0, 10, 'id', 'desc');

    if (this.dateForm.valid) {
      const fromDate = this.dateForm.get('fromDate')?.value;
      // const toDate = fromDate;
      const toDate = this.dateForm.get('toDate')?.value;

      this.queryModel.fromDate = fromDate
        ? this.commonService.formatDate(fromDate)
        : null;
      this.queryModel.toDate = toDate
        ? this.commonService.formatDate(toDate)
        : null;
      this.getAggregatorTransactionMismatch();
    }

    if (this.dataTable) {
      // Clear query parameters without navigating away from the current page
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: {},
        replaceUrl: true
      });
      this.dataTable.reset();
    }
    this.isResetting = false;
    op.hide();
  }

  onShowDetails(transaction: any) {
    this.dialogService
      .open(AggregatorTransactionMismatchDetailsComponent, {
        data: {
          transaction: transaction,
        },
        header: 'Mismatch Details',
        width: '800px',
        contentStyle: { overflow: 'auto' },
        baseZIndex: 10000,
        maximizable: true,
      })
      .onClose.pipe(takeUntil(this.$unsubscribe))
      .subscribe((res) => {
        if (res) {
          this.getAggregatorTransactionMismatch();
        }
      });
  }

  onDownloadMismatch(event: any) {
    event.preventDefault();
    if (!this.dateForm.valid) {
      this.alertService.showWarningMessage(
        'Please select date to download the report'
      );
      return;
    }
    const fromDate = this.dateForm.get('fromDate')?.value;
    const toDate = this.dateForm.get('toDate')?.value;
    // const toDate = fromDate;

    this.queryModel.fromDate = fromDate ? format(fromDate, 'yyyy-MM-dd') : null;
    this.queryModel.toDate = toDate ? format(toDate, 'yyyy-MM-dd') : null;

    this.reconciliationService.downloadMismatchData(this.queryModel).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  private downloadFile(res: any) {
    const fileName = `Aggregator Transaction Mismatch ${format(
      new Date(),
      'yyyy-MM-dd'
    )}`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/xlsx',
    });
    saveAs(file);
  }

  private reset() {
    this.dateForm.reset();
    this.queryModel = {};
    this.aggregatorTransactionMismatch = [];
    this.totalSize = 0;
  }
}
