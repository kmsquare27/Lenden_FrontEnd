import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITermsCondition, ITermsConditionFilter } from '../terms-condition.model';
import { TermsConditionService } from '../terms-condition.service';

@Component({
    selector: 'app-terms-condition-list',
    templateUrl: './terms-condition-list.component.html',
    styleUrls: ['./terms-condition-list.component.scss'],
    standalone: false
})
export class TermsConditionListComponent {
  queryModel: ITermsConditionFilter = new ITermsConditionFilter(0, 10);
  termsConditionList: ITermsCondition[] | any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;
  userTypes = [
    { code: 1, name: 'Customer' },
    { code: 2, name: 'Merchant' }
  ]
  userType: any = { '1': 'Customer', '2': 'Merchant' }

  totalSize = 0;

  constructor(
    public router: Router,
    private termsConditionService: TermsConditionService,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
  ) { }

  ngOnInit() { }

  protected getList() {
    this.termsConditionService.query(this.queryModel)
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.termsConditionList = [...res.body.data.data];
          console.log(this.termsConditionList);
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
    if (this.queryModel.userType) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new ITermsConditionFilter(0, 10);
    this.getList();
    op.hide();
  }

}
