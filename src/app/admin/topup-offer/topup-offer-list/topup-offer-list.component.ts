import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TopupOfferService } from '../topup-offer.service';
import { ITopupOfferFilter } from '../topup-offer.model';
import { OperatorTypeEnum } from 'src/app/shared/Entity/operator-type.enum';

@Component({
  selector: 'app-topup-offer-list',
  templateUrl: './topup-offer-list.component.html',
  styleUrls: ['./topup-offer-list.component.scss'],
})
export class TopupOfferListComponent {
  queryModel: ITopupOfferFilter = new ITopupOfferFilter(0, 10);
  topupOfferList: any[] = [];
  topupOfferListFiltered: any[] = [];
  searchTerm: string = '';
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;
  templateName: any;

  totalSize = 0;
  operators = [
    { name: 'GP', value: 1 },
    { name: 'Banglalink', value: 2 },
    { name: 'Robi', value: 3 },
    { name: 'Teletalk', value: 5 },
    { name: 'Airtel', value: 6 },
    { name: 'Skitto', value: 13 },
  ];
  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];
  operatorName: any;
  operator: any;
  operatorEnum = OperatorTypeEnum;
  checkPageInit: Boolean = true;
  offerStatus: any;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private topupOfferService: TopupOfferService
  ) {}

  ngOnInit() {
    this.operator = this.activatedRoute.snapshot.params['operatorType'];
    this.activatedRoute.params.subscribe((params) => {
      this.checkPageInit = true;
      // this.queryModel.operatorType = params['operatorType'];
      this.operator = params['operatorType'];
      this.operatorName = this.operatorEnum[this.operator];

      this.getList();
    });
  }

  getOfferStatus(index: number): string {
    const today = new Date();
    const endOfferDate = new Date(this.topupOfferListFiltered[index]?.endDate);

    if (endOfferDate < today) {
      return 'Expired';
    } else {
      this.offerStatus = this.topupOfferListFiltered[index]?.isActive
        ? 'Active'
        : 'Inactive';
    }
    return this.offerStatus;
  }

  applyFilter() {
    this.topupOfferListFiltered = [...this.topupOfferList];
    if (this.searchTerm) {
      //console.log("After Filter .................................." + this.topupOfferList);
      this.topupOfferListFiltered = this.topupOfferListFiltered.filter((item) =>
        this.matchSearchTerm(item, this.searchTerm)
      );
    }
  }

  matchSearchTerm(item: any, term: string): boolean {
    const valuesArray = Object.values(item).map((value) =>
      value?.toString().toLowerCase()
    );
    return valuesArray.some((value) => value?.includes(term.toLowerCase()));
  }

  protected getList() {
    if (this.checkPageInit === true) {
      this.queryModel.pageNumber = 0;
    }
    this.topupOfferService
      .queryOffer(this.queryModel, this.operator)
      .subscribe({
        next: (res: any) => {
          // console.log(res);
          if (this.checkPageInit === true) {
            this.queryModel.pageNumber = 0;
            this.checkPageInit = false;
          } else this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.topupOfferList = [...res.body.data.data];
          this.topupOfferListFiltered = [...res.body.data.data];
          // console.log(this.topupOfferList);
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.operatorType) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new ITopupOfferFilter(0, 10);
    this.getList();
    op.hide();
  }
}
