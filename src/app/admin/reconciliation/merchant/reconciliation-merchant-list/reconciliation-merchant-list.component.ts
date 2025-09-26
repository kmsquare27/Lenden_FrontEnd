import { Component } from '@angular/core';
import { ReconciliationService } from '../../reconciliation.service';
import { IReconciliationMerchantFilter } from '../../reconciliation.model';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import saveAs from 'file-saver';

@Component({
    selector: 'app-reconciliation-merchant-list',
    templateUrl: './reconciliation-merchant-list.component.html',
    styleUrls: ['./reconciliation-merchant-list.component.scss'],
    standalone: false
})
export class ReconciliationMerchantListComponent {
  queryModel: IReconciliationMerchantFilter = new IReconciliationMerchantFilter(0, 10);
  reconciliationList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  selectedItems: any = [];
  status = [
    { name: 'Active', value: true },
    { name: 'Inactive', value: false },
  ];
  isExportable: boolean = false;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private reconciliationService: ReconciliationService
  ) { }


  ngOnInit() { }

  protected getList() {
    this.reconciliationService.queryMerchant(this.queryModel)
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.reconciliationList = [...res.body.data.data];
          console.log(this.reconciliationList);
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
    if (this.queryModel.merchantIdentity || 
      this.queryModel.transactionRefNo || 
      this.queryModel.reconcileApprovedStatus) {
      this.queryModel.pageNumber = 0;
      // this.queryModel.pageSize = 10;
      this.isExportable = this.reconciliationList.length > 0 && this.queryModel.merchantIdentity && this.queryModel.reconcileApprovedStatus;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IReconciliationMerchantFilter(0, 10);
    this.isExportable = false;
    this.getList();
    op.hide();
  }

  showAll() {
    this.queryModel = new IReconciliationMerchantFilter(0, -1);
    this.getList();
  }

  submit() {
    console.log(this.selectedItems);
    const merchantWallet = this.queryModel.merchantIdentity;
    const transactionRefs = this.selectedItems.map((item: any) => {
      return item.transactionRefNo
    });
    const approveRequest = {
      merchantWallet,
      transactionRefs
    };
    
    console.log(approveRequest);
    
    const displayData = JSON.stringify(approveRequest);
    const remarksDetails = "Merchant reconciliations approval request has been made";
    this.reconciliationService.approveRequestMerchant(approveRequest, displayData, remarksDetails).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  exportReport() {
    this.reconciliationService.reportMerchant(this.queryModel.merchantIdentity)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });
  }

  downloadFile(res: any) {
    const fileName = 'Merchant-Reconciliation-Report-' + this.queryModel.merchantIdentity;
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], fileName + '.pdf', { type: 'application/pdf' });
    saveAs(file);
  }

}
