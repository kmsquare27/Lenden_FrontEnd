import { Component } from '@angular/core';
import { ReportService } from '../../report.service';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { QueryModel } from 'src/app/shared/common/query.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import saveAs from 'file-saver';

export class ICustomerReportFilter extends QueryModel {
  formDate?: any | null;
  toDate?: any | null;
  userIdentity?: any | null;
  status?: any | null;
  firstName?: any | null;
  lastName?: any | null;
  accountStatusName?: any | null;
  eKYCStatus?: any | null;
}

@Component({
    selector: 'app-report-list',
    templateUrl: './customer-report-list.component.html',
    styleUrls: ['./customer-report-list.component.scss'],
    standalone: false
})
export class CustomerReportListComponent {
  queryModel: ICustomerReportFilter = new ICustomerReportFilter(0, 10);
  reportList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  userType: any = 'customer';
  status = [
    { value: 1, name: 'Active' },
    { value: 2, name: 'Password Need To Reset' },
    { value: 3, name: 'Account Restricted' },
    { value: 4, name: 'Account Temporary Blocked' },
    { value: 5, name: 'Account Closed' },
    { value: 6, name: 'Password Expired' },
    { value: 7, name: 'Basic Customer' },
    { value: 8, name: 'Unauthorized Customer' },
    { value: 9, name: 'Customer Pin Not Set' },
    { value: 10, name: 'Unauthorized Customer Force Password Change' },
    { value: 11, name: 'Device Binding Needed' },
    { value: 12, name: 'Customer Password Pin Reset' },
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
    this.queryModel = new ICustomerReportFilter(0, 10);
    this.getList();
    op.hide();
  }
}
