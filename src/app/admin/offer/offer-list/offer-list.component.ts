import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITransactionCategoryFilter } from '../../transaction/transaction-category/transaction-category.model';
import { IOffer, IOfferFilter } from '../offer.model';
import { OfferService } from '../offer.service';

@Component({
    selector: 'app-offer-list',
    templateUrl: './offer-list.component.html',
    styleUrls: ['./offer-list.component.scss'],
    standalone: false
})
export class OfferListComponent {

  queryModel: IOfferFilter = new ITransactionCategoryFilter(0, 10);
  offers: IOffer[] | any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  // page = 1;
  totalSize = 0;
  actionCodeList = [];
  statusList = [];
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    protected offerService: OfferService
  ) { }

  ngOnInit(): void {
    this.getActionCodeList();
    this.getStatusList();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  getActionCodeList() {
    this.offerService.getActionCode()
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.actionCodeList = res.data.settingsValue;
          console.log(this.actionCodeList);
        },
        error: (err: any) => console.log(err)
      })
  }
  getStatusList() {
    this.offerService.getStatus()
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.statusList = res.data.settingsValue;
          console.log(this.statusList);
        },
        error: (err: any) => console.log(err)
      })
  }

  protected getList() {
    this.offerService.query(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.offers = [...res.data.data];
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
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }

    
    if (
      this.queryModel.offerName ||
      this.queryModel.offerCode ||
      this.queryModel.offerStatus ||
      this.queryModel.actionCode ||
      this.queryModel.showingOrder ||
      (this.queryModel.fromDate &&
      this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IOfferFilter(0, 10);
    this.getList();
    op.hide();
  }

  
}
