import {ChangeDetectorRef, Component} from '@angular/core';
import {ITEMS_PER_PAGE} from "../../../../config/pagination.constants";
import {ActivatedRoute, Router} from "@angular/router";
import {AlertService} from "../../../../shared/services/alert.service";
import {CommonService} from "../../../../shared/services/common.service";
import {ConfirmationService, LazyLoadEvent, MessageService} from "primeng/api";
import {PayoutService} from "../../../payout/payout.service";
import {OverlayPanel} from "primeng/overlaypanel";
import {saveAs} from "file-saver";
import {BanglaQrSettlementService} from "../bangla-qr-settlement.service";
import {IBanglaQrSettlementFilter} from "../bangla-qr-settlement.model";
import {ResponseCodeEnum} from "../../../../shared/Entity/response.enum";

@Component({
  selector: 'app-bangla-qr-settlement-list',
  templateUrl: './bangla-qr-settlement-list.component.html',
  styleUrls: ['./bangla-qr-settlement-list.component.scss']
})
export class BanglaQrSettlementListComponent {
  queryModel: IBanglaQrSettlementFilter = new IBanglaQrSettlementFilter(0, 10);

  payoutList: any[] = [];
  banglaQrSettlementList: any[] = [];
  selectedPayout: any;
  selectedActions: any = {};


  isLoading = false;
  remarksDetails: any;
  actionOptions: any[] = [
    { label: 'Do Settlement', value: 1 },
    { label: 'Do Deposit', value: 2 },
    { label: 'Do Reverse', value: 3 },
    { label: 'Do Status Update', value: 4 }
  ];
  selectedAction: any;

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
    private payoutService: PayoutService,
    private banglaQrSettlementService:BanglaQrSettlementService,
  ) { }


  ngOnInit() {
    /*this.getGlAccounts();
    this.getList();*/
    this.setDefaultFilters();
this.getBanglaQrSettlementHistories();
  }
  setDefaultFilters(): void {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1); // Yesterday's date

    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30); // Date 30 days ago

    this.queryModel.pocketRole = 1;
    this.queryModel.fromDate = this.formatDate(last30Days);
    this.queryModel.toDate = this.formatDate(yesterday);
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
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
  getBanglaQrSettlementHistories(): void {
    this.banglaQrSettlementService.getBanglaQrSettlementHistories(this.queryModel)
      .subscribe({
        next: (res: any) => {
          console.log("get settlement history: ",res)
          this.banglaQrSettlementList = res.data;
          console.log("settlement list : ",this.banglaQrSettlementList);
        },
        error: (err: any) => {
          console.log(err);
        }
      });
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
   // this.getList();
    this.getBanglaQrSettlementHistories()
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
    this.queryModel = new IBanglaQrSettlementFilter(0, 10);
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
  onExport() {
    const model = this.queryModel;
    model.pageNumber = 0;
    model.pageSize = -1;
    this.banglaQrSettlementService.exportTransactionHistory(model).subscribe({
      next: (res: any) => {
        console.log(res);
        this.downloadFile(res);
        this.queryModel.pageSize = 10;
      },
      error: (err: any) => {
        console.log(err);

      }
    })
  }
  downloadFile(res: any) {
    const fileName = 'Merchant-Payout-Pending';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', { type: 'application/vnd.ms.excel' });
    saveAs(file);
  }

  getPayoutStatus(value: any) {
    return this.payoutStatus.find((el) => el.value === value)?.name;
  }

  showSettlementDialog: boolean = false;
  showReverseDialog: boolean = false;
  showDepositDialog: boolean = false;
  cancel() {
    this.showSettlementDialog = false;
    this.showReverseDialog = false;
    this.showDepositDialog = false;
  }
  doSettlement(selectedPayout: any) {
    console.log("this is selected payout inside settlement method", selectedPayout)
    console.log("inside create qr datalist :",    this.requestPayload.status);
    const displayData = JSON.stringify(this.requestPayload);
    //this.remarksDetails = "New Bulk Bangla QR code creation has been requested";
    this.banglaQrSettlementService.doSettlement(this.requestPayload,displayData, this.remarksDetails).subscribe({
      next: (res: any) => {
        console.log(res);
        console.log(res);
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showSuccessMessage();
        }
        else {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        }
        this.router.navigate(['/admin/bangla-qr-settlement']);
        this.showSettlementDialog = false;
      },
      error: (err: any) => {
        console.log(err);
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    });
  }
  /*
  doReverse() {
    this.requestPayload.status = 4;
    this.requestPayload.remarks = this.comments;
    this.banglaQrSettlementService.doReverse(this.requestPayload).subscribe({
      next: (res: any) => {
        this.queryModel = new IBanglaQrSettlementFilter(0, 10);
        this.getList();
        this.showDialog = false;
        this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
      },
      error: (err: any) => {
        this.queryModel = new IBanglaQrSettlementFilter(0, 10);
        this.getList();
        this.showDialog = false;
        this.alertService.showCommonAlertMessage(err.responseMessage, err.responseCode);
      }
    })
  }

  doDeposit() {
    this.requestPayload.status = 4;
    this.requestPayload.remarks = this.comments;
    this.banglaQrSettlementService.doDeposit(this.requestPayload).subscribe({
      next: (res: any) => {
        this.queryModel = new IBanglaQrSettlementFilter(0, 10);
        this.getList();
        this.showDialog = false;
        this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
      },
      error: (err: any) => {
        this.queryModel = new IBanglaQrSettlementFilter(0, 10);
        this.getList();
        this.showDialog = false;
        this.alertService.showCommonAlertMessage(err.responseMessage, err.responseCode);
      }
    })
  }*/
//--------------------------------------------------------------------
  // Method to handle action option and show dialog with details
/*
  handleActionAndShowDetails(id: any, index: any, status: any, action: number) {
*/
  handleActionAndShowDetails(index: any, action: number) {
    // Reset comments and set necessary values
    console.log("index",index);
    console.log("status",status);
    console.log("action",action);
    this.comments = '';
   // this.requestPayload.settlementGroupId = id;
    this.dialogIndex = index;
    //this.exportId = id;
    this.totalTransaction = 0;
   // this.selectedPayout = this.banglaQrSettlementList[index];
    this.selectedPayout = this.banglaQrSettlementList[index];

    console.log("selected payout bqr:",this.selectedPayout)
    console.log('Settlement Data:', this.banglaQrSettlementList); // Check settlement data
    console.log('Dialog Index:', this.dialogIndex); // Check dialog index
/*
    this.selectedActions[index] = action;
*/

    // Show the dialog based on the selected action
    switch(action) {
      case 1:
/*
        this.showSettlementDialog = true;
*/      this.showSettlementDialog = true;
        break;
      case 2:
        this.showDepositDialog = true;
        break;
      case 3:
        this.showReverseDialog = true;
        break;
      default:
        break;
    }

    // Set showRemarksButton based on status
  //  this.showRemarksButton = status === 1 || status === 2 || status === 3;
  }
  doDeposit(id: any) {
    // Implement your logic for deposit method
  }

// Method to perform reverse
  doReverse(selectedPayout: any) {
    console.log("this is selected payout inside settlement method", selectedPayout)
    console.log("inside create qr datalist :",    this.requestPayload.status);
    const displayData = JSON.stringify(this.selectedPayout);
    this.remarksDetails = "Do Reverse has been requested";
    const reverseRequestBody = {
      traceId: selectedPayout.traceId,
      retrievalReferenceNumber: selectedPayout.retrievalReferenceNumber,
      transactionStatus: selectedPayout.transactionStatus,
      amount: selectedPayout.amount
    };
    console.log("reverse requet data in component: ",reverseRequestBody);
    this.banglaQrSettlementService.doReverse(reverseRequestBody, displayData, this.remarksDetails).subscribe({
      next: (res: any) => {
        console.log(res);
        console.log(res);
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showSuccessMessage();
        }
        else {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        }
        this.router.navigate(['/admin/bangla-qr-settlement']);
        this.showSettlementDialog = false;
      },
      error: (err: any) => {
        console.log(err);
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    });
  }


}
