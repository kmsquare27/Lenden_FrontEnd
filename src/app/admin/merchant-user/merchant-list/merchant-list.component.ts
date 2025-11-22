import { Component, OnInit } from '@angular/core';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantFilter } from '../merchant-user.models';
import { MerchantUserService } from '../merchant-user.service';

@Component({
    selector: 'app-merchant-list',
    templateUrl: './merchant-list.component.html',
    styleUrls: ['./merchant-list.component.scss'],
    standalone: false
})
export class MerchantListComponent implements OnInit {
  queryModel: MerchantFilter = new MerchantFilter(0, 10);
  totalSize: number = 0;
  merchantList: any[] = [];
  isLoading: boolean = false;
  status: any;
  roles = [
    { label: 'Admin', value: 1001 },
    { label: 'User', value: 1002 },
    { label: 'Scanner User', value: 1003 },
    { label: 'Counter User', value: 1004 },
    { label: 'Merchant', value: 1005 },
  ];

  constructor(
    private merchantService: MerchantUserService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.status = [
      { label: 'Active', value: true },
      { label: 'Inactive', value: false },
    ];
    // this.getMerchantList();
  }

  getMerchantList() {
    this.merchantService.getList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.merchantList = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getMerchantList();
  }

  onFilter(op: OverlayPanel, event: any) {
    if (
      this.queryModel?.status ||
      this.queryModel?.status === false ||
      this.queryModel.userName ||
      this.queryModel.merchantIdentity ||
      this.queryModel.role
    ) {
      // if ( this.queryModel.userName || this.queryModel.isActive) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getMerchantList();
    }
    op.toggle(event);
  }

  onReset(op: OverlayPanel, event: any) {
    op.toggle(event);
    this.queryModel = new MerchantFilter(0, 10);
    this.getMerchantList();
  }

  sendResetEmail(merchantIdentity: any) {
    this.confirmationService.confirm({
      message: `Are you sure that you want to Send Password Reset Email`,
      header: 'Send Password Reset Email',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: 'confirm-dialog__accept',
      acceptButtonStyleClass: 'confirm-dialog__reject',
      accept: () => {
        this.merchantService.sendResetEmail(merchantIdentity).subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          },
          error: (err: any) => {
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

  getRoleLabel(value: any) {
    return this.roles.find((el: any) => el.value === value)?.label;
  }
}
