import { Component } from '@angular/core';
import { CampaignFilter } from '../campaign.model';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { CommonService } from 'src/app/shared/services/common.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router } from '@angular/router';
import { CampaignService } from '../campaign.service';
import { OverlayPanel } from 'primeng/overlaypanel';

@Component({
    selector: 'app-campaign-management-maker-list',
    templateUrl: './campaign-management-maker-list.component.html',
    styleUrls: ['./campaign-management-maker-list.component.scss'],
    standalone: false
})
export class CampaignManagementMakerListComponent {
  queryModel: CampaignFilter = new CampaignFilter(0, 10);
  requestList: any[] = [];
  totalSize = 0;
  currentRequestData: any;
  comments: any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  categoryTypes: any;
  campaignAppliedTypes: any;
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
  ) { }

  ngOnInit() { }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    // this.campaignService.queryMaker(this.queryModel)
    //   .subscribe({
    //     next: (res: any) => {          
    //       this.queryModel.pageNumber = res.body.data.currentPage-1;
    //       this.queryModel.pageSize = res.body.data.pageSize;
    //       this.totalSize = res.body.data.totalItems;
    //       this.requestList = [...res.body.data.data];
    //     },
    //     error: (err: any) => {
    //       console.log(err);
    //     }
    //   });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getList();
  }

  closeCommentForm(op: OverlayPanel, event: any) {
    op.toggle(event);
  }

  updateStatus(id: any, status: any) {
    // console.log(id);
    // const payload = {
    //   id,
    //   status,
    //   comments: this.comments
    // }
    // const type = status === 2 ? 'Approve' : 'Reject';
    // this.confirmationService.confirm({
    //   message: `Are you sure that you want to ${type}?`,
    //   header: 'Update Status',
    //   icon: 'pi pi-exclamation-triangle',
    //   rejectButtonStyleClass: status === 2 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
    //   acceptButtonStyleClass: status !== 2 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
    //   accept: () => {
    //     this.campaignService.updateStatus(payload)
    //       .subscribe({
    //         next: (res) => {
    //           this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
    //           // this.queryModel.pageNumber = 0;
    //           this.getList();
    //         },
    //         error: (err) => {
    //           this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
    //         }
    //       })
    //   },
    //   reject: () => {
    //     this.alertService.showWarningMessage();
    //   }
    // });
  }
  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      // this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      // this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }

    if (
      (this.queryModel.campaignCategory || this.queryModel.campaignAppliedCategory || this.queryModel.ownership)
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

}
