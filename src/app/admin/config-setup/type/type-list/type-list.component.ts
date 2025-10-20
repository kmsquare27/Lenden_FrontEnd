import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Subject, takeUntil } from 'rxjs';
import { ITypeFilter } from '../type.model';
import { TypeService } from '../type.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { format, addDays } from 'date-fns';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-type-list',
  templateUrl: './type-list.component.html',
  styleUrls: ['./type-list.component.scss'],
})
export class TypeListComponent implements OnInit, OnDestroy {
  queryModel: ITypeFilter = new ITypeFilter(0, ITEMS_PER_PAGE);
  typeList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;

  today: Date = new Date();
  maxToDate: Date = new Date();
  minToDate: Date = new Date();

  statusOptions = [
    { name: 'Active', value: true },
    { name: 'Inactive', value: false },
  ];

  unsubscribe$ = new Subject<void>();

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private typeService: TypeService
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

    this.typeService
      .query(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.typeList = [...res.body.data.data];
          this.isLoading = false;
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load types');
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
      this.queryModel.typeName ||
      this.queryModel.typeCode ||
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
    this.maxToDate = new Date();
    this.queryModel = new ITypeFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  deleteType(type: any) {
    if (confirm(`Are you sure you want to delete type "${type.typeName}"?`)) {
      this.typeService
        .delete(type.id)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res: any) => {
            this.alertService.showSuccessMessage('Type deleted successfully');
            this.getList();
          },
          error: (err: any) => {
            this.alertService.showErrorMessage('Failed to delete type');
          },
        });
    }
  }
}
