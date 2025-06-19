import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as saveAs from 'file-saver';
import { LazyLoadEvent } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { forkJoin, of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ChargeService } from '../../charges-fees/charge.service';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';
import { AggregatorTransactionReportDetailsComponent } from '../aggregator-transaction-report-details/aggregator-transaction-report-details.component';
import {
  IAggregatorReportFilter,
  TRANSACTION_STATUS,
} from '../reconciliation.model';
import { ReconciliationService } from '../reconciliation.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
@Component({
  selector: 'app-aggregator-transaction-report',
  templateUrl: './aggregator-transaction-report.component.html',
  styleUrls: ['./aggregator-transaction-report.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class AggregatorTransactionReportComponent {
  queryModel: IAggregatorReportFilter = new IAggregatorReportFilter(0, 10);
  totalSize: number = 0;
  aggregatorTransactionReport: any[] = [];
  isLoading: boolean = false;
  groupwiseSummary: any[] = [];
  transactionCategories: any[] | any = [
    { transactionCategoryName: 'All', transactionCategoryCode: null },
  ];
  transactionFeatures: any[] | any;
  transactionStatus: any[] | any = [...TRANSACTION_STATUS];
  ref: DynamicDialogRef | undefined;
  isExporting: boolean = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  constructor(
    private reconciliationService: ReconciliationService,
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private chargeService: ChargeService,
    protected transactionFeatureService: TransactionFeatureService,
    public dialogService: DialogService
  ) {}

  ngOnInit() {
    this.getDropDowns();
    this.getAggregatorTransactionReport();
    this.queryModel.transactionCategoryCode = null;
  }

  exportAggregatorTransactionReport() {
    this.isExporting = true;
    const originalPageSize = this.queryModel.pageSize;
    this.queryModel.pageSize = -1;

    this.reconciliationService
      .downloadAggregatorTransactionReport(this.queryModel)
      .pipe(
        finalize(() => {
          this.isExporting = false;
          this.queryModel.pageSize = originalPageSize;
        })
      )
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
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

  private getDropDowns() {
    forkJoin({
      categories: this.chargeService
        .getCategoryCodeDropDown()
        .pipe(catchError((error) => of(error))),
    
    }).subscribe((res: any) => {
      this.transactionCategories = [
        { transactionCategoryName: 'All', transactionCategoryCode: null },
        ...res.categories.data,
      ];
    });
  }
  getTransactionFeaturesByCategory(categoryCode: any) {
    if (categoryCode != null) {
      this.transactionFeatureService.queryByCategory(categoryCode).subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.transactionFeatures = [...res?.body?.data];
          } else {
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
    } else {
      this.transactionFeatures = [];
    }
  }
  show(content: string) {
    console.log('content', content);
    this.ref = this.dialogService.open(
      AggregatorTransactionReportDetailsComponent,
      {
        data: {
          content: content,
        },
        header: 'Aggregator Transaction Report Details',
        width: '60%',
        contentStyle: { overflow: 'auto' },
        baseZIndex: 10000,
        maximizable: true,
      }
    );
  }
  // calculateGroupwiseSummary() {
  //   const summary = this.aggregatorTransactionReport.reduce(
  //     (acc, transaction) => {
  //       const {
  //         transactionFeatureCode,
  //         transactionFeatureName,
  //         transactionAmount,
  //       } = transaction;

  //       // Skip if feature code is null/undefined or transaction amount is null
  //       if (!transactionFeatureCode || transactionAmount == null) {
  //         return acc;
  //       }

  //       // Initialize group if it doesn't exist
  //       if (!acc[transactionFeatureCode]) {
  //         acc[transactionFeatureCode] = {
  //           transactionFeatureCode,
  //           transactionFeatureName: transactionFeatureName || 'Unknown',
  //           totalAmount: 0,
  //           count: 0,
  //         };
  //       }

  //       // Update group totals
  //       acc[transactionFeatureCode].totalAmount += transactionAmount;
  //       acc[transactionFeatureCode].count += 1;

  //       return acc;
  //     },
  //     {}
  //   );

  //   this.groupwiseSummary = Object.values(summary);
  //   console.log('Groupwise summary:', this.groupwiseSummary);
  //   return this.groupwiseSummary;
  // }

  getAggregatorTransactionReport() {
    this.reconciliationService
      .getAggregatorTransactionReport(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.aggregatorTransactionReport = [...res.data.data];
          // this.calculateGroupwiseSummary();
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(
            'Error fetching aggregator transaction report'
          );
        },
      });
  }

  loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getAggregatorTransactionReport();
  }

  onFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    if (
      this.queryModel.fromDate ||
      this.queryModel.toDate ||
      this.queryModel.fromWalletAccount ||
      this.queryModel.transactionCategoryCode ||
      this.queryModel.featureCode ||
      this.queryModel.transactionStatus ||
      this.queryModel.amount
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getAggregatorTransactionReport();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: any) {
    event.preventDefault();
    this.queryModel = new IAggregatorReportFilter(0, 10);
    this.getAggregatorTransactionReport();
    op.hide();
  }

  downloadFile(res: any) {
    const fileName = `Aggregator Transaction Report ${
      new Date().toISOString().split('T')[0]
    }`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/xlsx',
    });
    saveAs(file);
  }
}
