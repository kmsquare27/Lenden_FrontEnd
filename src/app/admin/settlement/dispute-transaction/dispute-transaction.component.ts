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
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  ref: DynamicDialogRef | undefined;
  // For dispute resolution
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private settlementService: SettlementService,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef
  ) {}

  ngOnInit(): void {
    this.getDisputeTransaction();
  }

  private getDisputeTransaction() {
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
    });
  }

  loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getDisputeTransaction();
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
          this.alertService.showErrorMessage(
            'Error exporting dispute transaction data'
          );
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
      message: `Are you sure you want to approve this dispute for transaction ${transaction.transactionRefNo}?`,
      header: 'Confirm Dispute Approval',
      icon: 'pi pi-check-circle',
      accept: () => {
        this.resolveDispute(transaction, true);
      },
      reject: () => {
        // User cancelled
      },
    });
  }

  declineDispute(transaction: any) {
    this.confirmationService.confirm({
      message: `Are you sure you want to decline this dispute for transaction ${transaction.transactionRefNo}?`,
      header: 'Confirm Dispute Decline',
      icon: 'pi pi-times-circle',
      accept: () => {
        this.resolveDispute(transaction, false);
      },
      reject: () => {
        // User cancelled
      },
    });
  }

  private resolveDispute(transaction: any, isSuccess: boolean) {
    if (this.isResolving) return;

    this.isResolving = true;
    const data = {
      transactionRefNo: transaction.transactionRefNo,
      isSuccess: isSuccess,
    };

    this.displayData = JSON.stringify(data);
    this.remarksDetails = isSuccess
      ? `Dispute approved for transaction ${transaction.transactionRefNo}`
      : `Dispute declined for transaction ${transaction.transactionRefNo}`;

    this.settlementService
      .disputeResolve(data, this.displayData, this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showSuccessMessage(
              res.body.responseCode,
              res.body.responseMessage
            );
          } else {
            this.alertService.showResponseAlert(
              res.body.responseCode,
              res.body.responseMessage
            );
          }
        },
        error: (err: any) => {
          this.alertService.showErrorMessage('Error resolving dispute');
        },
        complete: () => {
          this.isResolving = false;
        },
      });
  }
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
}
