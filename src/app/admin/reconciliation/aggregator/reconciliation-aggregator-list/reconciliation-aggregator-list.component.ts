import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import saveAs from 'file-saver';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IReconciliationAggregatorFilter } from '../../reconciliation.model';
import { ReconciliationService } from '../../reconciliation.service';

@Component({
    selector: 'app-reconciliation-aggregator-list',
    templateUrl: './reconciliation-aggregator-list.component.html',
    styleUrls: ['./reconciliation-aggregator-list.component.scss'],
    standalone: false
})
export class ReconciliationAggregatorListComponent {
  queryModel: IReconciliationAggregatorFilter = new IReconciliationAggregatorFilter(0, 10);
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
  aggregators: any = [
    { aggregatorName: 'Ek Pay', aggregatorCode: '101' },
    { aggregatorName: 'SSL WIRELESS', aggregatorCode: '102' },
  ];
  isExportable: boolean = false;
  maxDate: any = new Date();
  minDate: any = new Date();

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private reconciliationService: ReconciliationService
  ) { }


  ngOnInit() {
    this.getAggregatorList();
  }

  setMinMaxDate() {
    // this.maxDate = new Date(this.queryModel.toDate);
    // this.minDate = new Date(this.queryModel.fromDate);
  }

  getAggregatorList() {
    this.commonService.aggregatorList()
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.aggregators = res.body.data;
        },
        error: (err: any) => console.log(err)
      })
  }

  protected getList() {
    this.reconciliationService.queryAggregator(this.queryModel)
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
    if (this.queryModel.aggregatorCode || 
      this.queryModel.transactionCategoryCode || 
      this.queryModel.featureCode || 
      this.queryModel.fromDate || 
      this.queryModel.toDate || 
      this.queryModel.reconcileApprovedStatus) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.isExportable = this.reconciliationList.length > 0 && this.queryModel.aggregatorCode && this.queryModel.reconcileApprovedStatus;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IReconciliationAggregatorFilter(0, 10);
    this.isExportable = false;
    this.getList();
    op.hide();
  }

  showAll() {
    this.queryModel = new IReconciliationAggregatorFilter(0, -1);
    this.getList();
  }

  submit() {
    console.log(this.selectedItems);
    const aggregatorCode = this.queryModel.aggregatorCode;
    const transactionRefs = this.selectedItems.map((item: any) => {
      return item.transactionRefNo
    });
    const approveRequest = {
      aggregatorCode,
      transactionRefs
    };
    
    console.log(approveRequest);
    const displayData = JSON.stringify(approveRequest);
    const remarksDetails = "Bill Payment reconciliations approval request has been made";
    this.reconciliationService.approveRequestAggregator(approveRequest, displayData, remarksDetails).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  exportReport() {
    this.reconciliationService.reportAggregator(this.queryModel.aggregatorCode)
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
    const fileName = 'Bill-Payment-Reconciliation-Report-' + this.queryModel.aggregatorCode;
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], fileName + '.pdf', { type: 'application/pdf' });
    saveAs(file);
  }
}
