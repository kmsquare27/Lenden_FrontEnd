import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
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

import { LimitConfigDetailsComponent } from './limit-config-details/limit-config-details.component';
import { limitFilter } from './limit-config.model';
import { LimitConfigService } from './limit-config.service';

@Component({
  selector: 'app-limit-config',
  templateUrl: './limit-config.component.html',
  styleUrls: ['./limit-config.component.scss'],
  standalone: false,
})
export class LimitConfigComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: limitFilter = new limitFilter(0, 10);
  totalSize: number = 0;
  limitList: any[] = [];
  loading: boolean = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  ref: DynamicDialogRef | undefined;

  // Advanced filter
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  // Memory management
  private $unsubscribe = new Subject<void>();

  constructor(
    private limitService: LimitConfigService,
    private commonService: CommonService,
    private alertService: AlertService,
    private router: Router,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getLimitConfigurationList();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
    if (this.ref) {
      this.ref.close();
    }
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'limit-config-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'transactionTitle',
          header: 'Transaction Title',
          minWidth: '200px',
          filterable: false,
        },
        {
          field: 'dailyTransactionAmountLimit',
          header: 'Daily Limit',
          width: '150px',
          dataType: 'number',
          filterable: false,
          bodyClass: 'text-right font-semibold',
        },
        {
          field: 'monthlyTransactionAmountLimit',
          header: 'Monthly Limit',
          width: '150px',
          dataType: 'number',
          filterable: false,
          bodyClass: 'text-right font-semibold',
        },
        {
          field: 'userTypeName',
          header: 'User Type',
          width: '150px',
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
          id: 'view',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
        {
          id: 'edit',
          label: 'Edit',
          icon: 'fa-regular fa-pen-to-square',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'transactionConfigCode',
      lazy: true,
      emptyMessage: 'No limit configurations found.',
      card: {
        enabled: true,
        title: 'Transaction Limit Configuration List',
      },
    };
  }

  getLimitConfigurationList(): void {
    this.loading = true;
    this.limitService
      .getLimitList(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;

            // Transform data
            this.limitList = res.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
              dailyTransactionAmountLimit: this.formatNumberWithFourDecimals(item.dailyTransactionAmountLimit),
              monthlyTransactionAmountLimit: this.formatNumberWithFourDecimals(item.monthlyTransactionAmountLimit),
            }));
          } else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
            this.limitList = [];
            this.totalSize = 0;
          }
        },
        error: () => {
          this.loading = false;
          this.limitList = [];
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
        this.getLimitConfigurationList();
        break;
      }

      case 'create':
        this.router.navigate(['/admin/limit/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'view' && event.data) {
          this.router.navigate(['/admin/limit/details', event.data.transactionConfigCode]);
        } else if (event.action === 'edit' && event.data) {
          this.router.navigate(['/admin/limit/edit', event.data.transactionConfigCode]);
        }
        break;

      case 'filterRemove':
        if (event.filterKey) {
          (this.queryModel as any)[event.filterKey] = null;
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.getLimitConfigurationList();
        }
        break;

      case 'clearFilters':
        this.queryModel = new limitFilter(0, this.queryModel.pageSize || 10);
        this.advancedFilter?.resetFilters();
        // Note: getLimitConfigurationList() will be called automatically by lazy load event
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'transactionTitle',
          label: 'Transaction Title',
          type: 'text',
          placeholder: 'Filter by Transaction Title',
        },
        {
          key: 'transactionCategoryCode',
          label: 'Category Code',
          type: 'text',
          placeholder: 'Filter by Transaction Category Code',
        },
        {
          key: 'transactionFeatureCode',
          label: 'Transaction Feature Code',
          type: 'text',
          placeholder: 'Filter by Transaction Feature Code',
        },
        {
          key: 'transactionConfigCode',
          label: 'Transaction Configuration Code',
          type: 'text',
          placeholder: 'Filter by Transaction Configuration Code',
        },
      ];

      this.initialFilterValues = {
        transactionTitle: this.queryModel.transactionTitle || null,
        transactionCategoryCode: this.queryModel.transactionCategoryCode || null,
        transactionFeatureCode: this.queryModel.transactionFeatureCode || null,
        transactionConfigCode: this.queryModel.transactionConfigCode || null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.transactionTitle = f['transactionTitle'] ?? null;
    this.queryModel.transactionCategoryCode = f['transactionCategoryCode'] ?? null;
    this.queryModel.transactionFeatureCode = f['transactionFeatureCode'] ?? null;
    this.queryModel.transactionConfigCode = f['transactionConfigCode'] ?? null;
    this.queryModel.pageNumber = 0;
    this.getLimitConfigurationList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new limitFilter(0, this.queryModel.pageSize);
    this.advancedFilter?.resetFilters();
    this.getLimitConfigurationList();
  }

  get hasActiveFilters(): boolean {
    return !!(
      this.queryModel.transactionTitle ||
      this.queryModel.transactionCategoryCode ||
      this.queryModel.transactionFeatureCode ||
      this.queryModel.transactionConfigCode
    );
  }

  getLimitDetails(id: string) {
    this.limitService.getLimintconfigDetails(id).subscribe({
      next: (res: any) => {
        if (res && res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.ref = this.dialogService.open(LimitConfigDetailsComponent, {
            header: 'Limit Configuration Details',
            width: '50%',
            contentStyle: { overflow: 'auto' },
            baseZIndex: 10000,
            maximizable: true,
            data: {
              limitDetails: res.data,
            },
          });
        } else {
          this.alertService.showErrorMessage(res.responseMessage || 'Failed to load limit configuration details');
        }
      },
    });
  }

  openDetailsDialog(limit: any) {
    this.getLimitDetails(limit.transactionConfigCode);
  }
}
