import { Component } from '@angular/core';
import { QueryModel } from 'src/app/shared/common/query.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ProfileMakerCheckerService } from './profile-maker-checker.service';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { ProfileCheckerDetailsComponent } from '../profile-checker-details/profile-checker-details.component';

export class BankPendingRequestFilter extends QueryModel {
  userIdentity?: string;
}

@Component({
    selector: 'app-merchant-profile-maker-checker',
    templateUrl: './merchant-profile-maker-checker.component.html',
    styleUrls: ['./merchant-profile-maker-checker.component.scss'],
    providers: [DialogService],
    standalone: false
})
export class MerchantProfileMakerCheckerComponent {
  totalSize = 0;
  pendingRequestList: any[] = [];
  comments: any = '';
  currentRequestData: any;
  queryModel: BankPendingRequestFilter = new BankPendingRequestFilter(0, 10);
  ref: DynamicDialogRef | any;

  constructor(
    private commonService: CommonService,
    private alertService: AlertService,
    private router: Router,
    private confirmationService: ConfirmationService,
    public dialogService: DialogService,
    private merchantProfileService: ProfileMakerCheckerService
  ) {}

  ngOnInit() {}

  protected getList() {
    this.merchantProfileService.pendingList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage - 1;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.pendingRequestList = [...res.body.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  showDetails(data: any) {
    this.ref = this.dialogService.open(ProfileCheckerDetailsComponent, {
      data: {
        currentRequestData: data,
      },
      header: 'Approval Form',
      width: '70%',
      maximizable: true,
    });

    this.ref.onClose.subscribe((data: any) => {
      this.getList();
    });
  }

  getRequestDetails(data: any): { key: string; value: string }[] {
    const detailsObject = JSON.parse(data);
    return Object.keys(detailsObject).map((key) => ({
      key,
      value: detailsObject[key],
    }));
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
    const statusPayload = status === 2 ? 'APPROVED' : 'REJECTED';
    const payload = {
      id: id,
      remarks: this.comments,
      status: statusPayload,
    };
    this.comments = '';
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
        this.merchantProfileService.checkProfileRequest(payload).subscribe({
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
