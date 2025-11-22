import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import saveAs from 'file-saver';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IPayoutAggregatorFilter } from '../../payout.model';
import { PayoutService } from '../../payout.service';

@Component({
    selector: 'app-payout-aggregator-list',
    templateUrl: './payout-aggregator-list.component.html',
    styleUrls: ['./payout-aggregator-list.component.scss'],
    standalone: false
})
export class PayoutAggregatorListComponent {
  queryModel: IPayoutAggregatorFilter = new IPayoutAggregatorFilter(0, 10);
  payoutList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  selectedItems: any = [];
  aggregators: any = [
    { aggregatorName: 'Ek Pay', aggregatorCode: '101' },
    { aggregatorName: 'SSL WIRELESS', aggregatorCode: '102' },
  ];
  glAccountList : any = [];
  status = [
    { name: 'Active', value: true },
    { name: 'Inactive', value: false },
  ];
  isExportable: boolean = false;
  reqModel: any = {
    aggregatorCode: '',
    glAccountId: '',
  }
  maxDate: any = new Date();
  minDate: any = new Date();

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private payoutService: PayoutService
  ) { }

  ngOnInit() {
    this.getGlAccounts();
    this.getAggregatorList();
  }

  setMinMaxDate() {
    // this.maxDate = new Date(this.queryModel.toDate);
    // this.minDate = new Date(this.queryModel.fromDate);
  }

  getGlAccounts() {
    this.payoutService.queryGlAccountList()
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.glAccountList = [...res.body.data];
          console.log(this.glAccountList);
        },
        error: (err: any) => {
          console.log(err);
        }
      });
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
    this.payoutService.queryAggregator(this.queryModel)
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.payoutList = [...res.body.data.data];
          console.log(this.payoutList);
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
      this.queryModel.fromDate || 
      this.queryModel.toDate) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IPayoutAggregatorFilter(0, 10);
    this.getList();
    op.hide();
  }

  showAll() {
    this.queryModel = new IPayoutAggregatorFilter(0, -1);
    this.getList();
  }

  exportReport() {
    this.payoutService.reportAggregator(this.queryModel)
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
    const fileName = 'Aggregator-Payout-Report-' + this.queryModel.aggregatorCode || 'All';
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], fileName + '.pdf', { type: 'application/pdf' });
    saveAs(file);
  }

  submit() {
    const settlementIds = this.selectedItems.map((item: any) => {
      return item.id
    });
    const approveRequest = {
      settlementIds,
      glAccountId: this.reqModel.glAccountId,
      aggregatorCode: this.queryModel.aggregatorCode
    };
    
    console.log(approveRequest);
    this.payoutService.aggregatorPayoutApprove(approveRequest).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

}
