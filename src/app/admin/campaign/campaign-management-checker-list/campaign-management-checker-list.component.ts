import { Component } from '@angular/core';
import { Campaign, CampaignFilter, Status } from '../campaign.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router } from '@angular/router';
import { CampaignService } from '../campaign.service';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { catchError, of } from 'rxjs';
import { CbsReportService } from '../../cbs-report/cbs-report.service';

@Component({
    selector: 'app-campaign-management-checker-list',
    templateUrl: './campaign-management-checker-list.component.html',
    styleUrls: ['./campaign-management-checker-list.component.scss'],
    standalone: false
})
export class CampaignManagementCheckerListComponent {
  queryModel: CampaignFilter = new CampaignFilter(0, 10);
  requestList!: Campaign[];
  totalSize = 0;
  currentRequestData: any;
  comments: any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  categoryTypes: any;
  campaignAppliedTypes: any;
  dialogIndex!: number;
  showDialog!: boolean;
  statusList!: Status[];
  dialogData: any;
  display: boolean = false;
  merchantIdList: any;
  targetUserList: any;
  glTypes: any;
  ownerShipTypes = [
    { label: 'POCKET Owned', value: 1 },
    { label: 'Merchant Owned', value: 2 },
    { label: 'Partnership', value: 3 }
  ];

  constructor(
    private commonService: CommonService,
    private alertService: AlertService,
    private router: Router,
    private campaignService: CampaignService,
    private confirmationService: ConfirmationService,
    private cbsReportService: CbsReportService
  ) { }

  ngOnInit() {
    this.getDropDowns();
    this.statusList = [
      { label: 'Active', value: 1 },
      { label: 'Paused', value: 2 },
      { label: 'Ended', value: 3 },
      { label: 'Pending Approval', value: 4 },
      { label: 'Rejected', value: 5 }
    ];
  }

  protected getList() {
    this.campaignService.queryChecker(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.requestList = [...res.body.data.data];
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getList();
  }

  closeCommentForm(op: OverlayPanel, event: any) {
    this.comments = '';
    op.toggle(event);
  }

  updateStatus(campaignId: any, status: any) {
    const payload = {
      campaignId,
      status,
      comments: this.comments
    }
    const type = status === true ? 'Approve' : 'Reject';
    this.confirmationService.confirm({
      message: `Are you sure that you want to ${type}?`,
      header: 'Update Status',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: status === true ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      acceptButtonStyleClass: status !== true ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      accept: () => {
        this.campaignService.updateStatusChecker(payload)
          .subscribe({
            next: (res) => {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
              this.queryModel.pageNumber = 0;
              this.queryModel.pageSize = 10;
              this.comments = '';
              this.getList();
            },
            error: (err) => {
              this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
            }
          })
      },
      reject: () => {
        this.comments = '';
        this.alertService.showWarningMessage();
      }
    });
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      // this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      // this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }

    if (
      (this.queryModel.campaignNameOrId)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new CampaignFilter(0, 10);
    this.getList();
    op.hide();
  }

  getDropDowns() {
    this.campaignService.getCategoryList().pipe(catchError(error => of(error)))
      .subscribe({
        next: (res: any) => {
          this.campaignAppliedTypes = res?.data
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
          this.router.navigateByUrl("/admin/campaign");
        }
      });
  }

  getCampaignAppliedLabel(Code: any) {
    return this.campaignAppliedTypes.find((item: any) => item.campaign_category_code === Code)?.campaign_category_name ?? "Unknown";
  }

  formatDate(timestamp: string) {
    return timestamp ? new Date(timestamp).toISOString().substring(0, 10) : '';
  }

  merchantIDDetails(list: any){
    this.merchantIdList = list;
    this.showDialog = true;
  }

  targetUsers(list: any) {
    this.targetUserList = list;
  }

  getStatusLabel(value: number): string | undefined {
    const status = this.statusList.find(status => status.value === value);
    return status ? status.label : 'Unknown';
  }

  getBillerLabel(appliedCategoryCode: string, billerType: string): string {
    const category = this.campaignAppliedTypes.find((item: any) => item.campaign_category_code === appliedCategoryCode);
    return category?.options?.find((item: any) => item.identifier_code === billerType)?.identifier_name ?? '';
  }

  showDialogBox(campaignId: string) {
    this.getGlList();

    this.campaignService.getPendingApprovalDetails(campaignId)
      .subscribe({
        next: (res: any) => {
          this.dialogData = res?.body?.data;
          this.display = true;
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
        }
      });
  }
  
  getGlList() {
    this.campaignService.getAllGlAccounts().pipe(catchError(error => of(error)))
      .subscribe({
        next: (res: any) => {
          this.glTypes = res?.data
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
        }
      });
  }

  getGlLabel(code: any, sign: number) {
    if (code && sign == 1)
      code = 1060;
    else if (code && sign == 2)
      code = 1030;

    const status = this.glTypes.find((status: any) => status.code === code);
    return status ? status.name : '';
  }

  closeDialogBox() {
    this.display = false;
  }
}
