import { Component } from '@angular/core';
import { ActivatedRoute, Data, ParamMap, Router } from '@angular/router';

import {
  ITEMS_PER_PAGE,
  PAGE_HEADER,
  TOTAL_COUNT_RESPONSE_HEADER,
} from 'src/app/config/pagination.constants';
import { combineLatest, Observable, switchMap, tap } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { CommonService } from 'src/app/shared/services/common.service';
import { LanguageService } from '../language.service';
import { ILanguageFilter } from '../language.model';

@Component({
    selector: 'app-language-list',
    templateUrl: './language-list.component.html',
    styleUrls: ['./language-list.component.scss'],
    standalone: false
})
export class LanguageListComponent {
  queryModel: ILanguageFilter = new ILanguageFilter(0, -1);
  languages: ILanguageFilter[] | any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;
  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];
  totalSize = 0;

  constructor(
    public router: Router,
    protected languageService: LanguageService,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService
  ) {}

  ngOnInit() {
    this.activatedRoute.params.subscribe((params) => {
      this.queryModel.userType = params['type'];
      this.getList();
    });
  }

  protected getList() {
    this.languageService
      .query(this.queryModel.userType, this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.languages = [...res.data];
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
        },
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    // this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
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
      this.queryModel.name ||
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
    this.queryModel = new ILanguageFilter(0, 10);
    this.getList();
    op.hide();
  }
}
