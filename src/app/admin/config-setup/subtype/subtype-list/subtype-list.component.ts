import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Subject, takeUntil } from 'rxjs';
import { ISubTypeFilter } from '../subtype.model';
import { SubTypeService } from '../subtype.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { format, addDays } from 'date-fns';

const ITEMS_PER_PAGE = 10;

@Component({
  selector: 'app-subtype-list',
  templateUrl: './subtype-list.component.html',
  styleUrls: ['./subtype-list.component.scss'],
})
export class SubTypeListComponent implements OnInit, OnDestroy {
  queryModel: ISubTypeFilter = new ISubTypeFilter(0, ITEMS_PER_PAGE);
  subTypeList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;

  // today: Date = new Date();
  // maxToDate: Date = new Date();
  // minToDate: Date = new Date();

  statusOptions = [
    { name: 'Active', value: true },
    { name: 'Inactive', value: false },
  ];

  unsubscribe$ = new Subject<void>();

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private subTypeService: SubTypeService
  ) {}

  ngOnInit(): void {
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  // setMaxToDate(event?: any) {
  //   const value = this.queryModel.fromDate;
  //   if (event) {
  //     this.queryModel.toDate = null;
  //   }

  //   if (!value) {
  //     return;
  //   }

  //   this.maxToDate = new Date();
  //   this.minToDate = new Date(value);
  // }

  // resetCalenders() {
  //   this.queryModel.fromDate = null;
  //   this.queryModel.toDate = null;
  //   this.maxToDate = new Date();
  //   this.minToDate = new Date();
  // }

  // setDays(dayCount: number) {
  //   const today = new Date();
  //   const startDate = addDays(today, -dayCount);
  //   this.queryModel.fromDate = startDate;
  //   this.queryModel.toDate = today;
  //   this.setMaxToDate();
  // }

  protected getList() {
    this.isLoading = true;

    // Create a copy of queryModel for API call with formatted dates
    const apiQuery = { ...this.queryModel };

    // Format dates for API if they exist
    // if (apiQuery.fromDate) {
    //   const fromDate = new Date(apiQuery.fromDate);
    //   apiQuery.fromDate = format(fromDate, 'yyyy-MM-dd');
    // }

    // if (apiQuery.toDate) {
    //   const toDate = new Date(apiQuery.toDate);
    //   apiQuery.toDate = format(toDate, 'yyyy-MM-dd');
    // }

    this.subTypeService
      .query(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.subTypeList = [...res.body.data.data];
          this.isLoading = false;
        },
        error: (err: any) => {
          this.isLoading = false;
          // this.alertService.showErrorMessage('Failed to load sub types');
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
    if (
      this.queryModel.subTypeName ||
      this.queryModel.subTypeCode ||
      this.queryModel.isActive !== undefined ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    // this.maxToDate = new Date();
    this.queryModel = new ISubTypeFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  deleteSubType(subType: any) {
    if (
      confirm(
        `Are you sure you want to delete sub type "${subType.subTypeName}"?`
      )
    ) {
      this.subTypeService
        .delete(subType.id)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res: any) => {
            this.alertService.showSuccessMessage(
              'Sub type deleted successfully'
            );
            this.getList();
          },
          error: (err: any) => {
            this.alertService.showErrorMessage('Failed to delete sub type');
          },
        });
    }
  }
}
