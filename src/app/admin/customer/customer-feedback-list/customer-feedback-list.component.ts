import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICustomerFeedbackFilter } from '../customer.model';
import { CustomerService } from '../customer.service';

@Component({
    selector: 'app-customer-feedback-list',
    templateUrl: './customer-feedback-list.component.html',
    styleUrls: ['./customer-feedback-list.component.scss'],
    standalone: false
})
export class CustomerFeedbackListComponent {
  queryModel: ICustomerFeedbackFilter = new ICustomerFeedbackFilter(0, 10);
  feedbackList: any[] = [];
  isLoading = false;
  rating?: any | null;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  constructor(
    public router: Router,
    private customerService: CustomerService,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService
  ) {}

  ngOnInit() {}

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.customerService.queryFeedback(this.queryModel).subscribe({
      next: (res: any) => {
        console.log(res);
        console.log(res);

        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.feedbackList = [...res.body.data.data];
        console.log(this.feedbackList);
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.fromDate || this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate
        ? this.queryModel.fromDate.toISOString().split('T')[0]
        : '';
      this.queryModel.toDate = this.queryModel.toDate
        ? this.queryModel.toDate.toISOString().split('T')[0]
        : '';
    }

    if (
      this.queryModel.fromDate ||
      this.queryModel.toDate ||
      this.queryModel.rating
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new ICustomerFeedbackFilter(0, 10);
    this.getList();
    op.hide();
  }
}
