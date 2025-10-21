import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { LazyLoadEvent, ConfirmationService } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { ICategoryFilter } from '../category.model';
import { CategoryService } from '../category.service';
import { CategoryFormComponent } from '../category-form/category-form.component';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { format, addDays } from 'date-fns';

const ITEMS_PER_PAGE = 10;

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.scss'],
})
export class CategoryListComponent implements OnInit, OnDestroy {
  queryModel: ICategoryFilter = new ICategoryFilter(0, ITEMS_PER_PAGE);
  categoryList: any[] = [];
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
  ref: DynamicDialogRef | undefined;

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private categoryService: CategoryService,
    private dialogService: DialogService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();

    if (this.ref) {
      this.ref.close();
    }
  }

  protected getList() {
    this.isLoading = true;

    const apiQuery = { ...this.queryModel };

    this.categoryService
      .query(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.queryModel.pageNumber = res.data.currentPage - 1;
          this.queryModel.pageSize = res.data.pageSize || 0;
          this.totalSize = res.data.totalItems || 0;
          this.categoryList = res.data.data || [];
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load categories');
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
      this.queryModel.categoryName ||
      this.queryModel.categoryCode) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new ICategoryFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  deleteCategory(category: any) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete category "${category.categoryName}"?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        // Use categoryCode as identifier since there's no id in the response
        const identifier = category.id || category.categoryCode;
        this.categoryService
          .delete(identifier)
          .pipe(takeUntil(this.unsubscribe$))
          .subscribe({
            next: (res: any) => {
              this.alertService.showSuccessMessage(
                'Category deleted successfully'
              );
              this.getList();
            },
            error: (err: any) => {
              this.alertService.showErrorMessage('Failed to delete category');
            },
          });
      }
    });
  }

  openCreateDialog() {
    this.ref = this.dialogService.open(CategoryFormComponent, {
      header: 'Create New Category',
      width: '600px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {}
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getList();
      }
    });
  }

  openEditDialog(category: any) {
    this.ref = this.dialogService.open(CategoryFormComponent, {
      header: 'Edit Category',
      width: '600px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {
        category
      }
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getList();
      }
    });
  }
}
