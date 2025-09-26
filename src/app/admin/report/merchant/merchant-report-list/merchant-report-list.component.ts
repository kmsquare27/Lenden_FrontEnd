import { Component } from '@angular/core';
import { ReportService } from '../../report.service';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { QueryModel } from 'src/app/shared/common/query.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

export class IMerchantReportFilter extends QueryModel {
  formDate?: any | null;
  toDate?: any | null;
  userIdentity?: any | null;
  status?: any | null;
}

@Component({
    selector: 'app-report-list',
    templateUrl: './merchant-report-list.component.html',
    styleUrls: ['./merchant-report-list.component.scss'],
    standalone: false
})
export class MerchantReportListComponent {
  queryModel: IMerchantReportFilter = new IMerchantReportFilter(0, 10);
  reportList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  userType: any = 'merchant';
  status = [
    { value: 1, name: 'Active' },
    { value: 2, name: 'Password Need To Reset' },
    { value: 3, name: 'Account Restricted' },
    { value: 4, name: 'Account Temporary Blocked' },
    { value: 5, name: 'Account Closed' },
    { value: 6, name: 'Password Expired' },
    { value: 7, name: 'Basic User' },
    { value: 8, name: 'Unauthorized User' },
    { value: 9, name: 'User Pin Not Set' },
    { value: 10, name: 'Unauthorized User Force Password Change' },
    { value: 11, name: 'Device Binding Needed' },
    { value: 12, name: 'User Pin Reset' },
  ];

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private reportService: ReportService,
  ) {
  }
  
  ngOnInit() { }

  protected getList() {
    this.reportService.query(this.userType, this.queryModel)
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
  getStatusLabel(value: any) {
    return this.status.find(el => el.value === value)?.name;
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    this.queryModel.formDate = this.queryModel.formDate ? this.queryModel.formDate.toISOString().split('T')[0] : '';
    this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';

    if (
      this.queryModel.userIdentity ||
      this.queryModel.status ||
      this.queryModel.formDate ||
      this.queryModel.toDate) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IMerchantReportFilter(0, 10);
    this.getList();
    op.hide();
  }
}
