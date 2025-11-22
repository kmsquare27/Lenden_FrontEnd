import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IMerchantRateCardFilter } from '../merchant-rate-card.model';
import { MerchantRateCardService } from '../merchant-rate-card.service';

@Component({
    selector: 'app-merchant-rate-card-list',
    templateUrl: './merchant-rate-card-list.component.html',
    styleUrls: ['./merchant-rate-card-list.component.scss'],
    standalone: false
})
export class MerchantRateCardListComponent {
  queryModel: IMerchantRateCardFilter = new IMerchantRateCardFilter(0, 10);
  rateCardList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;

  status: any[] = [
    { label: 'Active', value: 'true' },
    { label: 'Inactive', value: 'false' },
  ];

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private merchantRateCardService: MerchantRateCardService
  ) {}

  ngOnInit() {}

  protected getList() {
    this.merchantRateCardService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.rateCardList = [...res.body.data.data];
        console.log(this.rateCardList);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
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
    if (this.queryModel.name || this.queryModel.isActive) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IMerchantRateCardFilter(0, 10);
    this.getList();
    op.hide();
  }
}
