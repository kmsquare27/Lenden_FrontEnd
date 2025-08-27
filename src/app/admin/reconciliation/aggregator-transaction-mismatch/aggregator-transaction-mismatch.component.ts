import { Component, OnInit, ViewChild } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { OverlayPanel } from 'primeng/overlaypanel';
import { IAggregatorReportFilter } from '../reconciliation.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { ReconciliationService } from '../reconciliation.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { AggregatorTransactionMismatchDetailsComponent } from '../aggregator-transaction-mismatch-details/aggregator-transaction-mismatch-details.component';

@Component({
  selector: 'app-aggregator-transaction-mismatch',
  templateUrl: './aggregator-transaction-mismatch.component.html',
  styleUrls: ['./aggregator-transaction-mismatch.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class AggregatorTransactionMismatchComponent implements OnInit {
  isResetting = false;
  totalSize = 0;
  // @ViewChild('dataTable') dataTable: any;
  queryModel: any = {};
  aggregatorTransactionMismatch: any[] = [];
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    private commonService: CommonService,
    private reconciliationService: ReconciliationService,
    private alertService: AlertService,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    // this.queryModel = new IAggregatorReportFilter(0, 10);
    // this.getAggregatorTransactionMismatch();
    console.log('mismatch');

  }

  getAggregatorTransactionMismatch() {
    this.reconciliationService
      .getAggregatorTransactionMismatch(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.aggregatorTransactionMismatch = res.data.data;
        },
        error: (err: any) => {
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

    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getAggregatorTransactionMismatch();
  }

  // onFilter(op: OverlayPanel, event: any) {
  //   event.preventDefault();
  //   if (
  //     this.queryModel.fromDate ||
  //     this.queryModel.toDate ||
  //     this.queryModel.fromWalletAccount ||
  //     this.queryModel.transactionCategoryCode ||
  //     this.queryModel.transactionFeatureCode ||
  //     this.queryModel.transactionStatus ||
  //     this.queryModel.amount
  //   ) {
  //     this.queryModel.pageNumber = 0;
  //     this.queryModel.pageSize = 10;
  //     if (this.dataTable) {
  //       this.dataTable.first = 0;
  //     }
  //     this.getAggregatorTransactionMismatch();
  //   }
  //   op.hide();
  // }

  // onReset(op: OverlayPanel, event: any) {
  //   event.preventDefault();
  //   this.isResetting = true;
  //   this.queryModel = new IAggregatorReportFilter(0, 10);
  //   this.getAggregatorTransactionMismatch();
  //   if (this.dataTable) {
  //     this.dataTable.reset();
  //   }
  //   this.isResetting = false;
  //   op.hide();
  // }

  onShowDetails(transaction: any) {
    this.dialogService.open(
      AggregatorTransactionMismatchDetailsComponent,
      {
        data: {
          transaction: transaction
        },
        header: 'Mismatch Details - ' + transaction?.featureCode,
        width: '800px',
        contentStyle: { overflow: 'auto' },
        baseZIndex: 10000,
        maximizable: true,
      }
    );
  }
}
