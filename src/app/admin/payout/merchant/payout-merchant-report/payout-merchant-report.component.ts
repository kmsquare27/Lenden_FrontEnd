import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import saveAs from 'file-saver';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ALL_ITEMS, ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IPayoutReportFilter } from '../../payout.model';
import { PayoutService } from '../../payout.service';

@Component({
    selector: 'app-payout-merchant-report',
    templateUrl: './payout-merchant-report.component.html',
    styleUrls: ['./payout-merchant-report.component.scss'],
    standalone: false
})
export class PayoutMerchantReportComponent {
  queryModel: IPayoutReportFilter = new IPayoutReportFilter(0, 10);
  payoutList: any[] = [];
  isLoading = false;
  showDialog = false;
  predicate = 'id';
  ascending = true;
  showTransactionDetails: any[] = [];
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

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
    private payoutService: PayoutService
  ) { }


  ngOnInit() {

    this.queryModel.settlementStatus = true;
    this.queryModel.status = 4;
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

  protected getList() {
    this.queryModel.sortBy = 'approvedDate';
    this.queryModel.sortOrder = 'desc';
    this.queryModel.settlementStatus = null;
    this.payoutService.queryMerchant(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage - 1;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.payoutList = [...res.body.data.data];
          this.queryModel.fromDate = this.queryModel.approvedFromDate;
          this.queryModel.toDate = this.queryModel.approvedToDate;
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.queryModel.approvedFromDate = this.queryModel.fromDate;
    this.queryModel.approvedToDate = this.queryModel.toDate;
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    this.queryModel.settlementStatus = true;
    if (this.queryModel.merchantIdentity ||
      this.queryModel.glAccountId ||
      this.queryModel.fromDate ||
      this.queryModel.toDate) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.queryModel.approvedFromDate = this.queryModel.fromDate;
      this.queryModel.approvedToDate = this.queryModel.toDate;
      this.queryModel.fromDate = null;
      this.queryModel.toDate = null;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IPayoutReportFilter(0, 10);
    this.getList();
    op.hide();
  }

  showAll() {
    this.queryModel = new IPayoutReportFilter(0, ALL_ITEMS);
    this.getList();
  }

  getGlAccountName(id: any) {
    return this.glAccountList.find((el: any) => el.id === id)?.name ?? '';
  }

  exportReport() {
    // let model = new IPayoutMerchantFilter(0, -1);
    this.queryModel.pageSize = -1;
    this.payoutService.reportMerchant(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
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
    const fileName = 'Merchant-Payout-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', { type: 'application/vnd.ms.excel' });
    saveAs(file);
  }

  submit() {
    let myArray: any = [];
    const merchantList = this.selectedItems.map((item: any) => {
      return { wallet: item.toWallet, name: item.toAccountName }
    });

    merchantList.forEach((merchant: any) => {
      const merchantSettlementIds = this.selectedItems.map((item: any) => {
        if (merchant.wallet === item.toWallet) {
          return item.id
        }
      }).filter(Number);
      const wltObj = {
        merchantSettlementIds,
        merchantWallet: merchant.wallet,
        merchantName: merchant.name,
        glAccountId: this.queryModel.glAccountId,
        glAccountName: this.getGlAccountName(this.queryModel.glAccountId)
      }
      myArray.push(wltObj);
    })

    const approveRequest = myArray;

    // const settlementIds = this.selectedItems.map((item: any) => {
    //   return item.id
    // });
    // const approveRequest = {
    //   settlementIds,
    //   glAccountId: this.reqModel.glAccountId,
    //   merchantWallet: this.queryModel.merchantIdentity,
    // };

    this.payoutService.merchantPayoutApprove(approveRequest).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  getPayoutStatus(value: any) {
    return this.payoutStatus.find((el) => el.value === value)?.name;
  }

  showDetails(settlementDetailsTrackingCode: any) {
    this.showDialog = true;
    this.payoutService.getReportTransactionDetails(settlementDetailsTrackingCode).subscribe({
      next: (res: any) => {
        this.showTransactionDetails = res.body.data;
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    });
  }

  cancel() {
    this.showDialog = false;
  }
}
