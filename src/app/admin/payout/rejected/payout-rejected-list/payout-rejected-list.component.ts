import { Component } from '@angular/core';
import { PayoutService } from '../../payout.service';
import { Router } from '@angular/router';
import saveAs from 'file-saver';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ALL_ITEMS, ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IPayoutRejectedFilter } from '../../payout.model';

@Component({
    selector: 'app-payout-rejected-list',
    templateUrl: './payout-rejected-list.component.html',
    styleUrls: ['./payout-rejected-list.component.scss'],
    standalone: false
})
export class PayoutRejectedListComponent {
  queryModel: IPayoutRejectedFilter = new IPayoutRejectedFilter(0, 10);
  payoutList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;
  selectedItems: any = [];

  maxDate: any = new Date();
  minDate: any = new Date();

  payoutStatus = [
    { value: 1, name: 'Pending'},
    { value: 2, name: 'Initiated'},
    { value: 3, name: 'Rejected'},
    { value: 4, name: 'Approved'},
  ]

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private payoutService: PayoutService
  ) { }


  ngOnInit() {
    this.getList();
  }

  protected getList() {
    this.queryModel.sortBy = 'approvedDate';
    this.queryModel.sortOrder = 'desc';
    this.payoutService.queryRejected(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage;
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

  getPayoutStatus(value: any) {
    return this.payoutStatus.find((el) => el.value === value)?.name;
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.approvedBy ||
      this.queryModel.merchantIdentity ||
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
    this.queryModel = new IPayoutRejectedFilter(0, 10);
    this.getList();
    op.hide();
  }

}
