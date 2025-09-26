import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { QueryModel } from 'src/app/shared/common/query.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ReportService } from '../../report.service';
import saveAs from 'file-saver';

export class IWalletBalanceFilter extends QueryModel {
  userIdentity?: any | null;
  isActive?: any | null;
  fromDate?: any | null;
  toDate?: any | null;
}

@Component({
    selector: 'app-wallet-balance-list',
    templateUrl: './wallet-balance-list.component.html',
    styleUrls: ['./wallet-balance-list.component.scss'],
    standalone: false
})
export class WalletBalanceListComponent {
  queryModel: IWalletBalanceFilter = new IWalletBalanceFilter(0, 10);
  reportList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  userType: any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private reportService: ReportService,
  ) {
  }
  
  ngOnInit() {
    this.activatedRoute.params.subscribe((params) => {
      this.userType = params['userType'];
      this.queryModel = new IWalletBalanceFilter(0, 10);
      this.getList();
    });
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.reportService.balanceQuery(this.userType, this.queryModel)
      .subscribe({
        next: (res: any) => {
          console.log(res);
          console.log(res);

          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.reportList = [...res.body.data.data];
          console.log(this.reportList);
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
    if (this.queryModel.fromDate || this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }


    if (
      this.queryModel.userIdentity ||
      this.queryModel.isActive ||
      this.queryModel.fromDate ||
      this.queryModel.toDate) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IWalletBalanceFilter(0, 10);
    this.getList();
    op.hide();
  }

  export() {
    const model = this.queryModel;
    const pageSize = model.pageSize;
    model.pageSize = -1;
    model.pageNumber = 0;
    this.reportService.export(this.userType, model).subscribe({
      next: (res: any) => {
        console.log(res);
        this.downloadFile(res)
        model.pageSize = pageSize;
      },
      error: (err: any) => {
        console.log(err);

      }
    })
  }

  downloadFile(res: any) {
    const blob = new Blob([res], { type: 'application/pdf' });
    let usertype;
    if(this.userType === 'merchant') usertype = 'Merchant';
    else usertype = 'Customer';
    const file = new File([blob], `${usertype}-Wallet-Balance` + '.pdf', { type: 'application/pdf' });
    saveAs(file);
  }
}
