import { Component } from '@angular/core';
import { ITopupHeadTitleFilter, ITopupHeadTitleFilterByOperator } from '../topup-headtitle.model';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { TopupHeadtitleService } from '../topup-headtitle.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/services/common.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { OperatorTypeEnum } from 'src/app/shared/Entity/operator-type.enum';

@Component({
    selector: 'app-topup-headtitle-list',
    templateUrl: './topup-headtitle-list.component.html',
    styleUrls: ['./topup-headtitle-list.component.css'],
    standalone: false
})
export class TopupHeadtitleListComponent  {
  queryModel: ITopupHeadTitleFilterByOperator = new ITopupHeadTitleFilterByOperator(0, 10);
  topupHeadtitleList: any[] = [];
  operatorTypes: string[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;
  templateName: any;
  totalSize = 0;
  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];

  operators = [
    { name: 'GP', value: 1 },
    { name: 'Banglalink', value: 2 },
    { name: 'Robi', value: 3 },
    { name: 'Teletalk', value: 5 },
    { name: 'Airtel', value: 6 },
    { name: 'Skitto', value: 13 },
  ];

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private topupHeadTitleService: TopupHeadtitleService
  ) { }

  ngOnInit() {
    this.activatedRoute.params.subscribe(() => {
      this.getAllList();
    })
  }
  protected getAllList() { 
    this.topupHeadTitleService.findAllHeadTitle(this.queryModel)
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.topupHeadtitleList = [...res.body.data.data];
          console.log(this.topupHeadtitleList);
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getAllList();
  }
  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.operatorType) {
      this.queryModel.pageNumber = 0;
      this.getAllList();
    }
    op.hide();
  }
  
  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new ITopupHeadTitleFilter(0, 10);
    this.getAllList();
    op.hide();
  }

  getOperatorName(value: any) {
    return this.operators.find((el) => el.value === value)?.name;
  }

}
