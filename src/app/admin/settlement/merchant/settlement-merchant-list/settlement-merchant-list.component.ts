import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { SettlementService } from '../../settlement.service';
import { ISettlementMerchantFilter } from '../../settlement.model';
import saveAs from 'file-saver';

@Component({
    selector: 'app-settlement-merchant-list',
    templateUrl: './settlement-merchant-list.component.html',
    styleUrls: ['./settlement-merchant-list.component.scss'],
    standalone: false
})
export class SettlementMerchantListComponent {
  queryModel: ISettlementMerchantFilter = new ISettlementMerchantFilter(0, 10);
  settlementList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;
  activeStatus: any;

  totalSize = 0;
  selectedItems: any = [];
  status = [
    { name: 'Active', value: true },
    { name: 'Inactive', value: false },
  ];
  isExportable: boolean = false;

  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  fromDate: string | null = null;
  toDate: string | null = null;
  applyButtonDisabled: boolean = false;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private settlementService: SettlementService
  ) { }


  ngOnInit() { }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.activeStatus = this.activatedRoute.snapshot.params['settlementApprovedStatus'];

    if(this.activeStatus == 1) {
      this.queryModel.settlementApprovedStatus = true;
    }

    this.settlementService.merchantSettlementPending(this.queryModel)
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.settlementList = [...res.body.data.data];
          console.log(this.settlementList);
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

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }

    if (this.queryModel.merchantIdentity || 
      this.queryModel.transactionRefNo || 
      (this.queryModel.fromDate && this.queryModel.toDate)) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.isExportable = this.settlementList.length > 0 && this.queryModel.merchantIdentity && this.queryModel.settlementStatus;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new ISettlementMerchantFilter(0, 10);
    this.isExportable = false;
    this.getList();
    op.hide();
  }

  showAll() {
    this.queryModel = new ISettlementMerchantFilter(0, -1);
    this.getList();
  }

  submit() {
    console.log(this.selectedItems);
    const toAccountName = this.selectedItems[0].toAccountName;
    const merchantWallet = this.queryModel.merchantIdentity;
    const transactionRefs = this.selectedItems.map((item: any) => {
      return item.transactionRefNo
    });
    const approveRequest = {
      toAccountName,
      merchantWallet,
      transactionRefs
    };
    
    const displayData = JSON.stringify(approveRequest);
    const remarksDetails = "'All Merchant Settlement Pending Requests' approval request has been made";
    console.log(approveRequest);
    this.settlementService.merchantSettlementApprove(approveRequest, displayData, remarksDetails).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  onPageChange(event: any) {
    console.log(event);
    
  }

  onExport() {
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = -1;
    // this.queryModel.transactionCategoryName = 'Payment';

    this.settlementService.exportMerchantSettlementPendingRequests(this.queryModel).subscribe({
      next: (res: any) => {
        console.log(res);
        this.downloadFile(res)
      },
      error: (err: any) => {
        console.log(err);

      }
    })
  }
  downloadFile(res: any) {
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], "All Merchant Settlement Pending Requests Report" + '.pdf', { type: 'application/pdf' });
    saveAs(file);
  }

}
