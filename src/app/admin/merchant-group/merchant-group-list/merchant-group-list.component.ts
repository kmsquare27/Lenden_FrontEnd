import { Component } from '@angular/core';
import { IMerchantGroupFilter } from '../merchant-group.model';
import { Router, ActivatedRoute } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantGroupService } from '../merchant-group.service';

@Component({
  selector: 'app-merchant-group-list',
  templateUrl: './merchant-group-list.component.html',
  styleUrls: ['./merchant-group-list.component.scss']
})
export class MerchantGroupListComponent {
  queryModel: IMerchantGroupFilter = new IMerchantGroupFilter(0, 10);
  groupList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  totalSize = 0;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private merchantGroupService: MerchantGroupService
  ) { }


  ngOnInit() { }

  protected getList() {
    this.merchantGroupService.query(this.queryModel)
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.groupList = [...res.body.data.data];
          console.log(this.groupList);
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.groupName || this.queryModel.groupCode) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.toggle(event);
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IMerchantGroupFilter(0, 10);
    this.getList();
    op.toggle(event);
  }
}
