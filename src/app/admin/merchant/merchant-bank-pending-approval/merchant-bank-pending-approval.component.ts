import { Component } from '@angular/core';
import { CommonService } from 'src/app/shared/services/common.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { catchError, of } from 'rxjs';
import { MerchantService } from '../merchant.service';
import { BankPendingRequestFilter } from '../merchant.model';

@Component({
    selector: 'app-merchant-bank-pending-approval',
    templateUrl: './merchant-bank-pending-approval.component.html',
    styleUrls: ['./merchant-bank-pending-approval.component.scss'],
    standalone: false
})
export class MerchantBankPendingApprovalComponent {
  totalSize = 0;
  pendingRequestList: any[] = [];
  comments: any;
  currentRequestData: any;
  queryModel: BankPendingRequestFilter = new BankPendingRequestFilter(0, 10);

  constructor(
    private commonService: CommonService,
    private alertService: AlertService,
    private router: Router,
    private confirmationService: ConfirmationService,
    private merchantService: MerchantService
  ) {}

  ngOnInit() {}

  protected getList() {
    this.merchantService.queryChecker(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.pendingRequestList = [...res.body.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  closeCommentForm(op: OverlayPanel, event: any) {
    op.toggle(event);
  }

  updateStatus(id: number, typeCode: string, status: number) {
    const payload = {
      id: id,
      remarks: this.comments,
      actionTypeCode: typeCode,
      actionCode: status,
    };
    const type = status === 2 ? 'Approve' : 'Reject';
    this.confirmationService.confirm({
      message: `Are you sure that you want to ${type}?`,
      header: 'Update Status',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass:
        status === 2 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      acceptButtonStyleClass:
        status !== 2 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      accept: () => {
        this.merchantService.approveBankRequest(payload).subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = 10;
            this.getList();
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
      },
      reject: () => {
        this.alertService.showWarningMessage();
      },
    });
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.userIdentity) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    op.hide();
    this.queryModel = new BankPendingRequestFilter(0, 10);
    this.getList();
  }
}
