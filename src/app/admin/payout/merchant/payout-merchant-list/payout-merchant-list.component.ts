import { Component } from '@angular/core';
import { PayoutService } from '../../payout.service';
import { Router, ActivatedRoute } from '@angular/router';
import saveAs from 'file-saver';
import { ConfirmationService, MessageService ,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ALL_ITEMS, ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IPayoutMerchantFilter } from '../../payout.model';

@Component({
    selector: 'app-payout-merchant-list',
    templateUrl: './payout-merchant-list.component.html',
    styleUrls: ['./payout-merchant-list.component.scss'],
    standalone: false
})
export class PayoutMerchantListComponent {
  queryModel: IPayoutMerchantFilter = new IPayoutMerchantFilter(0, 10);
  payoutList: any[] = [];
  initialPayoutList: any[] = [];
  isLoading = false;
  isToggle: boolean = false;
  isHeaderCheckBoxDisable: boolean = false;
  predicate = 'id';
  ascending = true;
  isInValidPartialPaymentAmount: boolean = false;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;
  isMesssageShow: boolean = false;
  requestSummary: any = [];

  totalSize = 0;
  selectedItems: any = [];
  glAccountList: any = [];
  status = [
    { name: 'Active', value: true },
    { name: 'Inactive', value: false },
  ];
  isExportable: boolean = false;
  reqModel: any = {
    merchantWallet: '',
    glAccountId: '',
    glAccountName: '',
  }
  showDialog: boolean = false;
  requestPayload: any;
  maxDate: any = new Date();
  minDate: any = new Date();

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

  onPageChange() {
    this.isToggle = false;
    this.selectedItems = [];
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

  protected getList() {
    this.queryModel.glAccountId = null;
    this.payoutService.queryMerchant(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.payoutList = [...res.body.data.data];
          this.initialPayoutList = this.payoutList;
          const length = this.payoutList.filter(payout => payout.status !== 2).length;
          this.isHeaderCheckBoxDisable = length > 0 ? false : true;
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  getPayoutStatus(value: any) {
    return this.payoutStatus.find((el) => el.value === value)?.name;
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.isMesssageShow = false;
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.merchantIdentity ||
      this.queryModel.fromDate ||
      this.queryModel.glAccountId ||
      this.queryModel.toDate) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IPayoutMerchantFilter(0, 10);
    this.queryModel.settlementStatus = false;
    this.getList();
    op.hide();
  }

  protected showAll() {
    this.queryModel = new IPayoutMerchantFilter(0, ALL_ITEMS);
    this.queryModel.settlementStatus = false;
    this.getList();
  }

  getGlAccountName(id: any) {
    return this.glAccountList.find((el: any) => el.id === id)?.name ?? '';
  }

  calculateTotalAmount(): number {
    return this.requestSummary.reduce((total:any, data:any) => total + data.settlementTotalAmount, 0);
  }

  exportReport() {
    const model = this.queryModel;
    model.pageNumber = 0;
    model.pageSize = -1;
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
    const fileName = 'Merchant-Payout-Initiate';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', { type: 'application/vnd.ms.excel' });
    saveAs(file);
  }

  confirmSubmit() {
    this.showDialog = true;
    this.requestSummary = [];
    const merchantList = this.selectedItems.map((item: any) => {
      return {
        wallet: item.toWallet,
        name: item.toAccountName,
        settlementStatus: item.settlementStatus,
        numberOfTransaction: item.numberOfTransaction,
        holdAmount: item.holdAmount,
        settlementTotalAmount: item.settlementTotalAmount,
        unpaidAmount: item.unpaidAmount,
        settlementDetailsTrackingCode: item.settlementDetailsTrackingCode
      }
    });

    merchantList.forEach((merchant: any) => {

      const summary = {
        merchantWallet: merchant.wallet,
        merchantName: merchant.name,
        settlementTotalAmount: merchant.settlementTotalAmount,
        numberOfTransaction: merchant.numberOfTransaction,
        holdAmount: merchant.holdAmount,
        glAccountName: this.getGlAccountName(this.queryModel.glAccountId),
        unpaidAmount: merchant.unpaidAmount,
        partialPaymentAmount: merchant.unpaidAmount,
        percentPartialPaymentAmount: 100,
        settlementTrackingCode: merchant.settlementDetailsTrackingCode,
        glAccountId: this.queryModel.glAccountId
      }
      this.requestSummary.push(summary);
    })
  }

  isCurrentPayoutList(): boolean {

    return this.selectedItems.every((payout: any) => {
      const today = new Date();
      const currentTime = today.getTime();
      const settlementDate = new Date(payout.settlementDate);
      const settlementTime = settlementDate.getTime();
      const isPayoutActive = settlementTime <= currentTime;
    })
  }

  get isPayoutActive() {
    return this.selectedItems.every(this.checkPayoutListforActive);
  }

  checkPayoutListforActive(el: any, i: any, array: any) {
    const today = new Date();
    const currentTime = today.getTime();
    const settlementDate = new Date(el.settlementDate);
    const settlementTime = settlementDate.getTime();
    return settlementTime <= currentTime;
  }

  submit() {
    const settlementDetails: any[] = this.requestSummary.map((item: any) => ({
      settlementTrackingCode: item.settlementTrackingCode,
      settlementAmount: Number(item.partialPaymentAmount)
    }));

    const requestPayload = {
      settlementDetailsRequests: [...settlementDetails],
      glAccountId: this.requestSummary[0].glAccountId,
      status: 2,
    }

    this.payoutService.merchantPayoutApprove(requestPayload).subscribe({
      next: (res: any) => {
        this.queryModel = new IPayoutMerchantFilter(0, 10);
        this.getList();
        this.showDialog = false;
        this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
      },
      error: (err: any) => {
        this.queryModel = new IPayoutMerchantFilter(0, 10);
        this.getList();
        this.showDialog = false;
        this.alertService.showCommonAlertMessage(err.responseMessage, err.responseCode);
      }
    })
  }

  cancel() {
    this.showDialog = false;
    this.requestSummary = [];
    this.requestPayload = null;
  }
  
  isInValid(required: any, data: any) {
    const numberValue = parseFloat(data.partialPaymentAmount);
    
    if (required != null || data.partialPaymentAmount <= 0 || data.partialPaymentAmount > data.unpaidAmount || isNaN(data.partialPaymentAmount) ||  numberValue.toString() != data.partialPaymentAmount) {
      this.isInValidPartialPaymentAmount = true;
    }
    else {
      this.isInValidPartialPaymentAmount = false;
    }

    data.percentPartialPaymentAmount = ((data.partialPaymentAmount / data.unpaidAmount) * 100).toFixed(2);
    return this.isInValidPartialPaymentAmount;
  }

  convertPercentToAmount(data: any) {
    data.partialPaymentAmount = ((data.percentPartialPaymentAmount / 100) * data.unpaidAmount).toFixed(2);

    if(data.partialPaymentAmount > data.unpaidAmount || data.partialPaymentAmount <= 0 || isNaN(data.partialPaymentAmount)){
      this.isInValidPartialPaymentAmount = true;
    }
    else{
      this.isInValidPartialPaymentAmount = false;
    }
  }

  onHeaderCheckboxToggle(event: Event) {
    if (this.isHeaderCheckBoxDisable) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    this.isToggle = !this.isToggle;
    if (this.isToggle) {
      this.payoutList = this.initialPayoutList.filter(payout => payout.status !== 2);
      this.selectedItems = this.payoutList;
    }
    else {
      this.payoutList = this.initialPayoutList;
      this.selectedItems = [];
    }
    this.isMesssageShow = this.payoutList.length != this.initialPayoutList.length ? true : false;
  }
}
