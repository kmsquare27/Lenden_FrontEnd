import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { UserType } from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import {
  ITransactionCategory,
  ITransactionCategoryFilter,
} from '../../transaction-category/transaction-category.model';
import { TransactionCategoryService } from '../../transaction-category/transaction-category.service';
import { ITransactionFeature, ITransactionFeatureFilter } from '../transaction-feature.model';
import { TransactionFeatureService } from '../transaction-feature.service';

@Component({
  selector: 'app-transaction-feature-list',
  templateUrl: './transaction-feature-list.component.html',
  styleUrls: ['./transaction-feature-list.component.scss'],
  standalone: false,
})
export class TransactionFeatureListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: ITransactionFeatureFilter = new ITransactionFeatureFilter(0, 10);
  transactionFeatures: ITransactionFeature[] = [];
  loading = false;
  totalSize = 0;

  transactionCategories: ITransactionCategory[] = [];
  userTypeOptions: any[] = [];
  readonly userTypes = UserType;

  // Advanced filter
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  // Memory management
  private $unsubscribe = new Subject<void>();

  constructor(
    public router: Router,
    private alertService: AlertService,
    protected commonService: CommonService,
    protected transactionFeatureService: TransactionFeatureService,
    protected transactionCategoryService: TransactionCategoryService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.loadDropdowns();
    this.getList();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'transaction-feature-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'transactionFeatureDescription',
          header: 'Description',
          minWidth: '200px',
          filterable: false,
        },
        {
          field: 'transactionFeatureCode',
          header: 'Feature Code',
          width: '150px',
          filterable: false,
        },
        {
          field: 'transactionCategoryName',
          header: 'Category',
          width: '150px',
          filterable: false,
        },
        {
          field: 'createDate',
          header: 'Created At',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
      ],
      features: {
        export: false,
        filter: true,
        showFilterChips: true,
        create: true,
        rowHover: true,
        frozenActionColumn: true,
        alignFrozenActionColumn: 'right',
      },
      actions: [
        {
          id: 'edit',
          label: 'Edit',
          icon: 'fa-regular fa-pen-to-square',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'transactionFeatureCode',
      lazy: true,
      emptyMessage: 'No transaction features found.',
      card: {
        enabled: true,
        title: 'Customer Transaction Features',
      },
    };
  }

  private loadDropdowns(): void {
    const categoryQuery = new ITransactionCategoryFilter(0, -1);
    forkJoin({
      categories: this.transactionCategoryService
        .query(categoryQuery)
        .pipe(catchError(() => of({ data: { data: [] } }))),
    })
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe((res) => {
        this.transactionCategories = (res.categories as any).data?.data || [];
        this.userTypeOptions = Object.keys(this.userTypes)
          .filter((key) => isNaN(Number(key)))
          .map((key) => ({
            label: key,
            value: (this.userTypes as any)[key],
          }));
      });
  }

  protected getList(): void {
    this.loading = true;
    this.transactionFeatureService
      .query(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;

            this.transactionFeatures = res.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            }));
          } else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
            this.transactionFeatures = [];
            this.totalSize = 0;
          }
        },
        error: () => {
          this.loading = false;
          this.transactionFeatures = [];
          this.totalSize = 0;
        },
      });
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        this.queryModel = {
          ...this.commonService.getPaginationQuery(lazyEvent as any, this.queryModel),
        };
        this.getList();
        break;
      }

      case 'create':
        this.router.navigate(['/admin/transaction-feature/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'edit' && event.data) {
          this.router.navigate(['/admin/transaction-feature/edit', event.data.transactionFeatureCode]);
        }
        break;

      case 'filterRemove':
        if (event.filterKey === 'fromDate') {
          this.queryModel.fromDate = null;
          this.queryModel.toDate = null;
        } else if (event.filterKey) {
          (this.queryModel as any)[event.filterKey] = null;
        }
        this.advancedFilter?.removeFilter(event.filterKey!);
        this.queryModel.pageNumber = 0;
        this.getList();
        break;

      case 'clearFilters':
        this.queryModel = new ITransactionFeatureFilter(0, this.queryModel.pageSize || 10);
        this.advancedFilter?.resetFilters();
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'featureName',
          label: 'Feature Name',
          type: 'text',
          placeholder: 'Filter by Feature Name',
        },
        {
          key: 'featureCode',
          label: 'Feature Code',
          type: 'text',
          placeholder: 'Filter by Feature Code',
        },
        {
          key: 'transactionCategoryCode',
          label: 'Category',
          type: 'select',
          options: this.transactionCategories.map((cat) => ({
            label: cat.transactionCategoryName || cat.transactionCategoryCode || '',
            value: cat.transactionCategoryCode,
          })),
        },
        {
          key: 'userType',
          label: 'User Type',
          type: 'select',
          options: this.userTypeOptions,
        },
        {
          key: 'isActive',
          label: 'Is Active',
          type: 'boolean',
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
          maxDate: new Date(),
        },
      ];

      this.initialFilterValues = {
        featureName: this.queryModel.featureName || null,
        featureCode: this.queryModel.featureCode || null,
        transactionCategoryCode: this.queryModel.transactionCategoryCode || null,
        userType: this.queryModel.userType || null,
        isActive: this.queryModel.isActive ?? null,
        dateRange:
          this.queryModel.fromDate && this.queryModel.toDate
            ? [new Date(this.queryModel.fromDate), new Date(this.queryModel.toDate)]
            : null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.featureName = f['featureName'] ?? null;
    this.queryModel.featureCode = f['featureCode'] ?? null;
    this.queryModel.transactionCategoryCode = f['transactionCategoryCode'] ?? null;
    this.queryModel.userType = f['userType'] ?? null;
    this.queryModel.isActive = f['isActive'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new ITransactionFeatureFilter(0, this.queryModel.pageSize);
    this.advancedFilter?.resetFilters();
    this.getList();
  }
}
