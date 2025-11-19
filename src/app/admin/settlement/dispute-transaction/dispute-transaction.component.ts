import { Component, ViewChild } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import * as saveAs from 'file-saver';
import { finalize } from 'rxjs/operators';
import { ConfirmationService } from 'primeng/api';
import { IDisputeTransactionFilter } from '../settlement.model';
import { SettlementService } from '../settlement.service';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { AlertService } from '../../../shared/services/alert.service';
import { CommonService } from '../../../shared/services/common.service';
import { formatNumberWithFourDecimals } from '../../../shared/common/common.constant';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { DisputeDetailsListDialogueComponent } from '../dispute-details-list-dialogue/dispute-details-list-dialogue.component';
import { catchError, forkJoin, of } from 'rxjs';
import { ChargeService } from '../../charges-fees/charge.service';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';
import { OverlayPanel } from 'primeng/overlaypanel';

@Component({
  selector: 'app-dispute-transaction',
  templateUrl: './dispute-transaction.component.html',
  styleUrls: ['./dispute-transaction.component.scss'],
  providers: [ConfirmationService, DialogService, DynamicDialogRef],
})
export class DisputeTransactionComponent {
  @ViewChild('dataTable') dataTable: any;
  queryModel: IDisputeTransactionFilter = new IDisputeTransactionFilter(0, 10);
  disputeList: any[] = [];
  totalSize: number = 0;
  isExporting: boolean = false;
  isResolving: boolean = false;
  isLoading: boolean = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  ref: DynamicDialogRef | undefined;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  transactionCategories: any[] | any = [
    { transactionCategoryName: 'All', transactionCategoryCode: null },
  ];
  transactionFeatures: any[] | any;
  private isInitialLoad: boolean = true;
  private isManualFilter: boolean = false;

  constructor(
    private settlementService: SettlementService,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef,
    private chargeService: ChargeService,
    protected transactionFeatureService: TransactionFeatureService
  ) {}

  ngOnInit(): void {
    this.getDropDowns();
    this.getDisputeTransaction();
  }

  private getDisputeTransaction() {
    if (this.isLoading) return;

    this.isLoading = true;
    this.settlementService.getDisputeTransaction(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.disputeList = [...res.body.data.data];
        } else {
          this.alertService.showResponseAlert(
            res.body.responseCode,
            res.body.responseMessage
          );
        }
      },
      error: (err: any) => {
        console.log(err);
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  loadData(event: LazyLoadEvent) {
    if (
      this.isManualFilter ||
      (this.isInitialLoad && this.disputeList.length > 0)
    ) {
      this.isInitialLoad = false;
      this.isManualFilter = false;
      return;
    }

    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getDisputeTransaction();
    this.isInitialLoad = false;
  }

  exportDisputeTransaction() {
    this.isExporting = true;
    const originalPageSize = this.queryModel.pageSize;
    this.queryModel.pageSize = -1;

    this.settlementService
      .downloadDisputeTransaction(this.queryModel)
      .pipe(
        finalize(() => {
          this.isExporting = false;
          this.queryModel.pageSize = originalPageSize;
        })
      )
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
        },
        error: (err: any) => {
          console.log('error', err);
        },
      });
  }

  private downloadFile(res: any) {
    const fileName = `Dispute Transaction Report ${
      new Date().toISOString().split('T')[0]
    }`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/xlsx',
    });
    saveAs(file);
  }

  approveDispute(transaction: any) {
    this.confirmationService.confirm({
      message: `Are you sure you want to approve this dispute for transaction <strong>${transaction.transactionRefNo}</strong>?`,
      header: 'Confirm Dispute Approval',
      icon: 'pi pi-check-circle',
      acceptLabel: 'Yes, Approve',
      rejectLabel: 'No, Cancel',
      acceptButtonStyleClass: 'p-button-success p-button-raised',
      rejectButtonStyleClass: 'p-button-outlined p-button-secondary',
      accept: () => {
        this.resolveDispute(transaction, true);
      },
    });
  }

  declineDispute(transaction: any) {
    this.confirmationService.confirm({
      message: `Are you sure you want to decline this dispute for transaction <strong>${transaction.transactionRefNo}</strong>?`,
      header: 'Confirm Dispute Decline',
      icon: 'pi pi-times-circle',
      acceptLabel: 'Yes, Decline',
      rejectLabel: 'No, Cancel',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-outlined p-button-secondary',
      accept: () => {
        this.resolveDispute(transaction, false);
      },
    });
  }

  private resolveDispute(transaction: any, isSuccess: boolean): void {
    if (this.isResolving) {
      return;
    }

    this.isResolving = true;

    const disputeData = {
      transactionRefNo: transaction.transactionRefNo,
      isSuccess: isSuccess,
      userIdentity: transaction.userIdentity,
      transactionAmount: transaction.transactionAmount,
      transactionDate: transaction.transactionDate,
      featureCategoryCode: transaction.transactionCategoryCode,
      featureCode: transaction.transactionFeatureCode,
    };

    this.displayData = JSON.stringify(disputeData, null, 2);
    this.remarksDetails = isSuccess
      ? `Dispute approved for transaction ${transaction.transactionRefNo} by user ${transaction.userIdentity}`
      : `Dispute declined for transaction ${transaction.transactionRefNo} by user ${transaction.userIdentity}`;

    // Make API call with proper error handling
    this.settlementService
      .disputeResolve(
        {
          transactionRefNo: transaction.transactionRefNo,
          isSuccess: isSuccess,
          featureCategoryCode: transaction.transactionCategoryCode,
          featureCode: transaction.transactionFeatureCode,
        },
        this.displayData,
        this.remarksDetails
      )
      .pipe(
        finalize(() => {
          this.isResolving = false;
        })
      )
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(
              res.body?.responseMessage,
              res.body?.responseCode
            );
          } else {
            this.alertService.showResponseAlert(
              res.body.responseCode,
              res.body.responseMessage
            );
          }
        },
        error: (err: any) => {
          console.error('Error resolving dispute:', err);
        },
      });
  }

  // private resolveDispute(transaction: any, isSuccess: boolean) {
  //   if (this.isResolving) return;

  //   this.isResolving = true;
  //   const data = {
  //     transactionRefNo: transaction.transactionRefNo,
  //     isSuccess: isSuccess,
  //   };

  //   this.displayData = JSON.stringify(data);
  //   this.remarksDetails = isSuccess
  //     ? `Dispute approved for transaction ${transaction.transactionRefNo}`
  //     : `Dispute declined for transaction ${transaction.transactionRefNo}`;

  //   this.settlementService
  //     .disputeResolve(data, this.displayData, this.remarksDetails)
  //     .subscribe({
  //       next: (res: any) => {
  //         if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
  //           this.alertService.showSuccessMessage(
  //             res.body.responseCode,
  //             res.body.responseMessage
  //           );
  //         } else {
  //           this.alertService.showResponseAlert(
  //             res.body.responseCode,
  //             res.body.responseMessage
  //           );
  //         }
  //       },
  //       error: (err: any) => {
  //         this.alertService.showErrorMessage('Error resolving dispute');
  //       },
  //       complete: () => {
  //         this.isResolving = false;
  //       },
  //     });
  // }

  show(content: string, header: string) {
    this.ref = this.dialogService.open(DisputeDetailsListDialogueComponent, {
      data: {
        content: content,
      },
      header: header,
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }

  private getDropDowns() {
    forkJoin({
      categories: this.chargeService
        .getCategoryCodeDropDown()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      console.log(res);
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

  onFilter(op: OverlayPanel, event: Event): void {
    event.preventDefault();
    this.isManualFilter = true;
    this.queryModel.pageNumber = 0;
    this.getDisputeTransaction();
    if (this.dataTable) {
      this.dataTable.reset();
    }

    op.hide();
  }

  onReset(op: OverlayPanel, event: Event): void {
    event.preventDefault();
    this.isManualFilter = true;
    this.queryModel = new IDisputeTransactionFilter(0, 10);
    this.transactionFeatures = [];

    this.getDisputeTransaction();
    if (this.dataTable) {
      this.dataTable.reset();
    }

    op.hide();
  }

  hasActiveFilters(): boolean {
    return !!(
      this.queryModel.transactionCategoryCode ||
      this.queryModel.transactionRefNo ||
      this.queryModel.transactionFeatureCode
    );
  }
}
