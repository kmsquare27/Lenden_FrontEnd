import { Component } from '@angular/core';
import { PayoutService } from '../../payout.service';
import { Router, ActivatedRoute } from '@angular/router';
import * as saveAs from 'file-saver';
import { ConfirmEventType, ConfirmationService, LazyLoadEvent, MessageService } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ALL_ITEMS, ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IPayoutPendingFilter } from '../../payout.model';

@Component({
  selector: 'app-payout-pending-list',
  templateUrl: './payout-pending-list.component.html',
  styleUrls: ['./payout-pending-list.component.scss']
})
export class PayoutPendingListComponent {
  queryModel: IPayoutPendingFilter = new IPayoutPendingFilter(0, 10);
  payoutList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  selectedItems: any = [];
  glAccountList: any = [];

  showDialog: boolean = false;
  showRemarksButton: boolean = true;
  requestPayload = {
    status: 5,
    settlementGroupId: null,
    remarks: null
  };

  showApproveButton: boolean = true;
  showRejectButton: boolean = true;
  dialogIndex: any;
  exportId: any;
  payoutStatusCheck: boolean = false;
  totalTransaction: number = 0;

  comments: any;

  payoutStatus = [
    { value: 1, name: 'Pending'},
    { value: 2, name: 'Initiated'},
    { value: 3, name: 'Rejected'},
    { value: 4, name: 'Approved'},
  ]

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private payoutService: PayoutService
  ) { }


  ngOnInit() {
    this.getGlAccounts();
    this.getList();
  }

  getGlAccounts() {
    this.payoutService.queryGlAccountList()
      .subscribe({
        next: (res: any) => {
          this.glAccountList = [...res.body.data];
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  getGlAccountName(id: any) {
    return this.glAccountList.find((el: any) => el.id === id)?.name ?? '';
  }

  protected getList() {
    this.payoutService.queryPending(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.payoutList = [...res.body.data.data];
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  showDetails(id: any, index: any, status: any) {
    if(status == 1) this.showRemarksButton = false;
    else this.showRemarksButton = true;
    this.comments = '';
    this.showDialog = true;
    this.requestPayload.settlementGroupId = id;
    this.dialogIndex = index;
    this.exportId = id;
    this.payoutStatusCheck = this.payoutList[this.dialogIndex]?.status == 2 ? false : true;

    this.totalTransaction = 0;
    for(let x of this.payoutList[this.dialogIndex]?.merchantPayoutProcessResponseList) {
      this.totalTransaction += x.numberOfTransaction;
    }
  }

  merchantWalletDetails(index: any, id:any) {
    this.dialogIndex = index;
    this.showDialog = true;
    this.showApproveButton = false;
    this.showRejectButton = false;
    this.exportId = id;
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if ( this.queryModel.glAccountId ||
      this.queryModel.merchantWallet ||
      this.queryModel.fromDate ||
      this.queryModel.toDate) {
      this.queryModel.updatedFromDate = this.queryModel.fromDate;
      this.queryModel.updatedToDate = this.queryModel.toDate;
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.toggle(event);
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IPayoutPendingFilter(0, 10);
    this.getList();
    op.toggle(event);
  }

  exportReport() {
    const model = this.queryModel;
    model.pageNumber = 0;
    model.pageSize = -1;
    model.settlementGroupId = this.exportId;
    model.status = 2;
    model.settlementStatus = false;
    model.sortBy = 'updatedDate'
    model.sortOrder = 'asc'
    this.payoutService.reportMerchant(model)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          this.queryModel.pageSize = 10;
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.responseMessage, err.responseCode);
        },
      });
  }

  downloadFile(res: any) {
    const fileName = 'Merchant-Payout-Pending';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', { type: 'application/vnd.ms.excel' });
    saveAs(file);
  }

  approve() {
    this.requestPayload.status = 4;
    this.requestPayload.remarks = this.comments;
    this.payoutService.pendingPayoutApprove(this.requestPayload).subscribe({
      next: (res: any) => {
        this.queryModel = new IPayoutPendingFilter(0, 10);
        this.getList();
        this.showDialog = false;
        this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
      },
      error: (err: any) => {
        this.queryModel = new IPayoutPendingFilter(0, 10);
        this.getList();
        this.showDialog = false;
        this.alertService.showCommonAlertMessage(err.responseMessage, err.responseCode);
      }
    })
  }

  reject() {
    this.requestPayload.status = 3;
    this.requestPayload.remarks = this.comments;
    this.payoutService.pendingPayoutApprove(this.requestPayload).subscribe({
      next: (res: any) => {
        this.queryModel = new IPayoutPendingFilter(0, 10);
        this.getList();
        this.showDialog = false;
        this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
      },
      error: (err: any) => {
        this.queryModel = new IPayoutPendingFilter(0, 10);
        this.getList();
        this.showDialog = false;
        this.alertService.showCommonAlertMessage(err.responseMessage, err.responseCode);
      }
    })
  }

  cancel() {
    this.showApproveButton = true;
    this.showRejectButton = true;
    this.showDialog = false;
    this.requestPayload = {
        status: 5,
        settlementGroupId: null,
        remarks: null
      };
  }

  getPayoutStatus(value: any) {
    return this.payoutStatus.find((el) => el.value === value)?.name;
  }
}
