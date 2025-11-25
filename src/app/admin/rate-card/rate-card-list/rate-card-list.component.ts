import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { IRateCardFilter } from '../rate-card.model';
import { RateCardService } from '../rate-card.service';

@Component({
  selector: 'app-rate-card-list',
  templateUrl: './rate-card-list.component.html',
  styleUrls: ['./rate-card-list.component.scss'],
  standalone: false,
})
export class RateCardListComponent implements OnInit {
  queryModel: IRateCardFilter = new IRateCardFilter(0, 10);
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
    private rateCardService: RateCardService
  ) {}

  ngOnInit() {}

  protected getList() {
    this.rateCardService.query(this.queryModel).subscribe({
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
    if (
      this.queryModel.name ||
      this.queryModel.isActive ||
      this.queryModel.rateCardCode ||
      this.queryModel.transactionFeatureCode
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IRateCardFilter(0, 10);
    this.getList();
    op.hide();
  }
}
