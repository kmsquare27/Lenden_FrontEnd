import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ITransactionCategory, ITransactionCategoryFilter } from '../transaction-category.model';
import { TransactionCategoryService } from '../transaction-category.service';

@Component({
  selector: 'app-transaction-category-list',
  templateUrl: './transaction-category-list.component.html',
  styleUrls: ['./transaction-category-list.component.scss'],
  standalone: false,
})
export class TransactionCategoryListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: ITransactionCategoryFilter = new ITransactionCategoryFilter(0, 10);
  transactionCategories: ITransactionCategory[] = [];
  loading = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  totalSize = 0;

  // Advanced filter
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  // Memory management
  private $unsubscribe = new Subject<void>();

  constructor(
    public router: Router,
    private alertService: AlertService,
    protected commonService: CommonService,
    protected transactionCategoryService: TransactionCategoryService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getList();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'transaction-category-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'transactionCategoryDescription',
          header: 'Description',
          minWidth: '200px',
          filterable: false,
        },
        {
          field: 'transactionCategoryCode',
          header: 'Category Code',
          width: '150px',
          filterable: false,
        },
        {
          field: 'transactionAmountDailyMaxLimit',
          header: 'Daily Max Amount Limit',
          width: '180px',
          dataType: 'text',
          bodyClass: 'text-right font-semibold',
          filterable: false,
        },
        {
          field: 'transactionAmountMonthlyMaxLimit',
          header: 'Monthly Max Amount Limit',
          width: '180px',
          dataType: 'text',
          bodyClass: 'text-right font-semibold',
          filterable: false,
        },
        {
          field: 'statusLabel',
          header: 'Status',
          width: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            Active: 'success',
            Inactive: 'danger',
          },
          badgeRounded: true,
          filterable: false,
        },
        {
          field: 'createdDate',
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
      dataKey: 'transactionCategoryCode',
      lazy: true,
      emptyMessage: 'No transaction categories found.',
      card: {
        enabled: true,
        title: 'Transaction Categories',
      },
    };
  }

  protected getList(): void {
    this.loading = true;
    this.transactionCategoryService
      .query(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;

            // Transform data
            this.transactionCategories = res.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
              statusLabel: item.isActive ? 'Active' : 'Inactive',
              transactionAmountDailyMaxLimit: this.isInfinityLimit(item.transactionAmountDailyMaxLimit)
                ? 'Unlimited'
                : this.formatNumberWithFourDecimals(item.transactionAmountDailyMaxLimit),
              transactionAmountMonthlyMaxLimit: this.isInfinityLimit(item.transactionAmountMonthlyMaxLimit)
                ? 'Unlimited'
                : this.formatNumberWithFourDecimals(item.transactionAmountMonthlyMaxLimit),
            }));
          } else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
            this.transactionCategories = [];
            this.totalSize = 0;
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.alertService.showErrorMessage(err);
          this.transactionCategories = [];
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
        this.router.navigate(['/admin/transaction-category/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'edit' && event.data) {
          this.router.navigate(['/admin/transaction-category/edit', event.data.transactionCategoryCode]);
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
        this.queryModel = new ITransactionCategoryFilter(0, this.queryModel.pageSize || 10);
        this.advancedFilter?.resetFilters();
        // Note: getList() will be called automatically by lazy load event
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'transactionCategoryCode',
          label: 'Category Code',
          type: 'text',
          placeholder: 'Transaction Category Code',
        },
        {
          key: 'transactionCategoryName',
          label: 'Name',
          type: 'text',
          placeholder: 'Transaction Category Name',
        },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { label: 'Active', value: 'true' },
            { label: 'Inactive', value: 'false' },
          ],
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
        transactionCategoryCode: this.queryModel.transactionCategoryCode || null,
        transactionCategoryName: this.queryModel.transactionCategoryName || null,
        status: this.queryModel.status || null,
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
    this.queryModel.transactionCategoryCode = f['transactionCategoryCode'] ?? null;
    this.queryModel.transactionCategoryName = f['transactionCategoryName'] ?? null;
    this.queryModel.status = f['status'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new ITransactionCategoryFilter(0, this.queryModel.pageSize);
    this.advancedFilter?.resetFilters();
    this.getList();
  }

  isInfinityLimit(value: any): boolean {
    return Number(value) === -1;
  }
}
