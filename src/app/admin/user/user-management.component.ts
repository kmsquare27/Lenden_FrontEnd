import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { UserManagementService } from './user-management.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';
import { AdminUser, UserFilter } from './user.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
    selector: 'app-user-management',
    templateUrl: './user-management.component.html',
    styleUrls: ['./user-management.component.scss'],
    providers: [ConfirmationService],
    standalone: false
})
export class UserManagementComponent implements OnInit {
  userList: AdminUser[] = [];
  isLoading: boolean = false;
  queryModel: UserFilter = new UserFilter(0, 10);
  totalSize: number = 0;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;


  constructor(private router: Router,
    private confirmationService: ConfirmationService,
    private alertService: AlertService, private userService: UserManagementService, private commonService: CommonService) { }

  ngOnInit(): void {
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  getUserList() {
    this.userService.getUserList(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.userList = [...res?.data.data];
        }
        else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }


  filterPanel(pane: OverlayPanel, event: any) {
    pane.toggle(event);
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getUserList();
  }

  onFilter(op: OverlayPanel, event: any) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel?.fromDate ? this.commonService.getUTCDate(this.queryModel.fromDate).toISOString().split('T')[0] : null;
      this.queryModel.toDate = this.queryModel?.toDate ? this.commonService.getUTCDate(this.queryModel.toDate).toISOString().split('T')[0] : null;
    }
    if (this.queryModel?.name || this.queryModel?.email || this.queryModel?.isActive !== null || (this.queryModel.fromDate && this.queryModel.toDate)) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getUserList();
      op.hide();
    }
  }

  onReset(op: OverlayPanel, event: any) {
    this.queryModel = new UserFilter(0, 10);
    this.getUserList();
    op.hide();
  }

  sendResetEmail(id: any) {
    this.confirmationService.confirm({
      message: `Are you sure that you want to Send Password Reset Email`,
      header: 'Send Password Reset Email',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: 'confirm-dialog__accept',
      acceptButtonStyleClass: 'confirm-dialog__reject',
      accept: () => {
        this.userService.sendResetEmail(id).subscribe({
          next: (res: any) => {            
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          }
        })
      },
      reject: () => {
        this.alertService.showWarningMessage();
      }
    });
  }

}
