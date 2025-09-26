import { Component } from '@angular/core';
import { ITfaConfigFilter } from '../tfa-config-model';
import { Router, ActivatedRoute } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TfaConfigService } from '../tfa-config.service';

@Component({
    selector: 'app-tfa-config-list',
    templateUrl: './tfa-config-list.component.html',
    styleUrls: ['./tfa-config-list.component.scss'],
    standalone: false
})
export class TfaConfigListComponent {
  queryModel: ITfaConfigFilter = new ITfaConfigFilter(0, 10);
  tfaConfigList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;
  totalSize = 0;

  constructor(
    public router: Router,
    protected tfaConfigService: TfaConfigService,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
  ) { }

  ngOnInit() { }

  protected getList() {
    this.tfaConfigService.query(this.queryModel)
      .subscribe({
        next: (res: any) => {          
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.tfaConfigList = [...res.body.data.data];
          console.log(this.tfaConfigList);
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
    if (this.queryModel.fromDate || this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }


    if (
      this.queryModel.tfaFeatureCode ||
      this.queryModel.fromDate ||
      this.queryModel.toDate
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new ITfaConfigFilter(0, 10);
    this.getList();
    op.hide();
  }
}
