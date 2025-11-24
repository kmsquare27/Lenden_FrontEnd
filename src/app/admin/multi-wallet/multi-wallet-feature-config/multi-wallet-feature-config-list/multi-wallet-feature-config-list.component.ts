import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  MultiWalletFeatureConfigFilter,
  MultiWalletFeatureConfigList,
} from '../multi-wallet-feature-config.model';
import { MultiWalletService } from '../../multi-wallet.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';

@Component({
    selector: 'app-multi-wallet-feature-config-list',
    templateUrl: './multi-wallet-feature-config-list.component.html',
    styleUrls: ['./multi-wallet-feature-config-list.component.scss'],
    standalone: false
})
export class MultiWalletFeatureConfigListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  multiWalletFeatureConfigList: MultiWalletFeatureConfigList[] = [];
  queryModel: MultiWalletFeatureConfigFilter = new MultiWalletFeatureConfigFilter(0, 10);
  totalSize = 0;
  loading = false;

  private unsubscribe$ = new Subject<void>();

  constructor(
    private router: Router,
    private multiWalletService: MultiWalletService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.initializeTableConfig();
    this.getList();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'multi-wallet-feature-config-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'featureName',
          header: 'Feature Name',
          minWidth: '180px',
          filterable: false,
        },
        {
          field: 'featureCode',
          header: 'Feature Code',
          minWidth: '150px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'walletName',
          header: 'Wallet Name',
          minWidth: '150px',
          filterable: false,
        },
      ],
      features: {
        filter: true,
        create: true,
        rowHover: true,
      },
      actions: [
        {
          id: 'edit',
          label: 'Configure',
          icon: 'fa-regular fa-pen-to-square',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No feature config found.',
      card: {
        enabled: true,
        title: 'Feature Config List',
      },
    };
  }

  protected getList() {
    this.loading = true;
    this.multiWalletService
      .getMultiWalletFeatureConfigList(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res?.data?.currentPage ?? 0;
          this.queryModel.pageSize = res?.data?.pageSize ?? 10;
          this.totalSize = res?.data?.totalItems ?? 0;
          this.multiWalletFeatureConfigList = (res?.data?.data || []).map((item: any, index: number) => ({
            ...item,
            rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
          }));
          this.loading = false;
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
          this.loading = false;
        },
      });
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event;
        this.queryModel = {
          ...this.commonService.getPaginationQuery(lazyEvent as any, this.queryModel),
        };
        this.getList();
        break;
      }

      case 'create':
        this.router.navigate(['/admin/multi-wallet/feature-config/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'edit') {
          this.router.navigate(['/admin/multi-wallet/feature-config/details', event.data.id]);
        }
        break;

      case 'rowClick':
        this.router.navigate(['/admin/multi-wallet/feature-config/details', event.data.id]);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.appliedFilters = this.appliedFilters.filter((f) => f.key !== event.filterKey);
          if (event.filterKey === 'featureName') this.queryModel.featureName = null;
          if (event.filterKey === 'fromDate') this.queryModel.fromDate = null;
          if (event.filterKey === 'toDate') this.queryModel.toDate = null;
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.appliedFilters = [];
        this.queryModel = new MultiWalletFeatureConfigFilter(0, 10);
        this.getList();
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        { key: 'featureName', label: 'Feature Name', type: 'text', placeholder: 'Enter Feature Name' },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
          dateFormat: 'YYYY-MM-DD',
        },
      ];

      this.initialFilterValues = {
        featureName: this.queryModel.featureName || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.featureName = f['featureName'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;

    // Build applied filters for display
    this.appliedFilters = [];
    if (f['featureName']) {
      this.appliedFilters.push({
        key: 'featureName',
        label: 'Feature Name',
        value: f['featureName'],
      });
    }
    if (f['fromDate']) {
      this.appliedFilters.push({
        key: 'fromDate',
        label: 'From Date',
        value: f['fromDate'],
      });
    }
    if (f['toDate']) {
      this.appliedFilters.push({
        key: 'toDate',
        label: 'To Date',
        value: f['toDate'],
      });
    }

    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new MultiWalletFeatureConfigFilter(0, 10);
    this.appliedFilters = [];
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
