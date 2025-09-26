import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import saveAs from 'file-saver';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITcsReconciliationFilter } from '../reconciliation.model';
import { ReconciliationService } from '../reconciliation.service';

@Component({
    selector: 'app-tcs-reconciliation',
    templateUrl: './tcs-reconciliation.component.html',
    styleUrls: ['./tcs-reconciliation.component.scss'],
    standalone: false
})
export class TcsReconciliationComponent {
  queryModel: ITcsReconciliationFilter = new ITcsReconciliationFilter(0, 10);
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
  reconciliationStatus = [
    { name: 'Pending', value: '1' },
    { name: 'Done', value: '2' },
  ];
  institutes = [
    { name: 'UCB', value: '101' },
    { name: 'MTBL', value: '102' },
  ];
  isExportable: boolean = false;

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private reconciliationService: ReconciliationService
  ) { }


  ngOnInit() { }

  protected getList() {
    this.reconciliationService.queryTcs(this.queryModel)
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
    if (this.queryModel.institutionCode) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      // this.isExportable = this.reconciliationList.length > 0;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new ITcsReconciliationFilter(0, 10);
    this.isExportable = false;
    this.getList();
    op.hide();
  }

  submit() {
    console.log(this.selectedItems);
    const idListForApproval = this.selectedItems.map((item: any) => {
      return item.id
    });
    const approveRequest = {
      idListForApproval
    };
    
    console.log(approveRequest);
    this.reconciliationService.approveRequestTcs(approveRequest).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  exportReport() {
    this.reconciliationService.reportTcs(this.queryModel)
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
    const fileName = 'TCS-Reconciliation-Report';
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], fileName + '.pdf', { type: 'application/pdf' });
    saveAs(file);
  }
}
