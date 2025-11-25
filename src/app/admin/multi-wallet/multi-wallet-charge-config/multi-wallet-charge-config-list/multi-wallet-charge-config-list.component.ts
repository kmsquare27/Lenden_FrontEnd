import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil, catchError, forkJoin, of } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MultiWalletService } from '../../multi-wallet.service';
import { MultiWalletChargeConfigFilter } from '../multi-wallet-charge-config.model';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';

@Component({
    selector: 'app-multi-wallet-charge-config-list',
    templateUrl: './multi-wallet-charge-config-list.component.html',
    styleUrls: ['./multi-wallet-charge-config-list.component.scss'],
    standalone: false
})
export class MultiWalletChargeConfigListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  featureList: any[] = [];
  multiWalletChargeConfigList: any[] = [];
  queryModel: MultiWalletChargeConfigFilter = new MultiWalletChargeConfigFilter(0, 10);
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  totalSize = 0;
  loading = false;
  walletIdList: any;

  private unsubscribe$ = new Subject<void>();

  constructor(
    private router: Router,
    private multiWalletOperationService: MultiWalletService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.initializeTableConfig();
    this.getDropDowns();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'multi-wallet-charge-config-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'featureCode',
          header: 'Transaction Feature Code',
          minWidth: '180px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'walletTitle',
          header: 'Wallet Title',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'walletId',
          header: 'Wallet Id',
          minWidth: '120px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'chargeValueInPercent',
          header: 'Charge Value (Percent)',
          minWidth: '180px',
          dataType: 'number',
          filterable: false,
        },
        {
          field: 'priority',
          header: 'Priority',
          width: '100px',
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
          label: 'Edit',
          icon: 'fa-regular fa-pen-to-square',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'featureCode',
      lazy: true,
      emptyMessage: 'No multi wallet charge config found.',
      card: {
        enabled: true,
        title: 'Multi Wallet Configured Charge List',
      },
    };
  }

  private getDropDowns() {
    forkJoin({
      walletInfoResponse: this.multiWalletOperationService
        .getWalletListInfo()
        .pipe(catchError((error) => of(error))),
      mappedFeatureConfigResponse: this.multiWalletOperationService
        .getMultiWalletMappedFeatureList()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.walletIdList = [...res.walletInfoResponse?.data];
      this.featureList = [...res.mappedFeatureConfigResponse?.data];
      this.getList();
    });
  }

  protected getList() {
    this.loading = true;
    this.multiWalletOperationService
      .getMultiWalletChargeConfigList(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res?.data?.currentPage ?? 0;
          this.queryModel.pageSize = res?.data?.pageSize ?? 10;
          this.totalSize = res?.data?.totalItems ?? 0;
          const dataList = this.modifyListElem([...res?.data?.data]);
          this.multiWalletChargeConfigList = dataList.map((item: any, index: number) => ({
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

  getWalletNameById(walletId: any) {
    const result = this.walletIdList.filter(
      (elem: any) => elem.key === walletId
    );
    return result.length > 0 ? result[0].value : null;
  }

  modifyListElem(obj: any) {
    return obj.map((elem: any) => {
      const newObj = elem;
      newObj.walletTitle = this.getWalletNameById(newObj.walletId);
      return newObj;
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
        this.router.navigate(['/admin/multi-wallet/charge-config/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'edit') {
          this.router.navigate(['/admin/multi-wallet/charge-config/details', event.data.featureCode]);
        }
        break;

      case 'rowClick':
        this.router.navigate(['/admin/multi-wallet/charge-config/details', event.data.featureCode]);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.appliedFilters = this.appliedFilters.filter((f) => f.key !== event.filterKey);
          if (event.filterKey === 'featureCode') this.queryModel.featureCode = null;
          if (event.filterKey === 'fromDate') this.queryModel.fromDate = null;
          if (event.filterKey === 'toDate') this.queryModel.toDate = null;
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.appliedFilters = [];
        this.queryModel = new MultiWalletChargeConfigFilter(0, 10);
        this.getList();
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'featureCode',
          label: 'Feature',
          type: 'select',
          options: this.featureList.map((f: any) => ({
            label: f.transactionFeatureDescription,
            value: f.transactionFeatureCode,
          })),
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
          dateFormat: 'YYYY-MM-DD',
        },
      ];

      this.initialFilterValues = {
        featureCode: this.queryModel.featureCode || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.featureCode = f['featureCode'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;

    // Build applied filters for display
    this.appliedFilters = [];
    if (f['featureCode']) {
      const selectedFeature = this.featureList.find(
        (feature: any) => feature.transactionFeatureCode === f['featureCode']
      );
      this.appliedFilters.push({
        key: 'featureCode',
        label: 'Feature',
        value: selectedFeature?.transactionFeatureDescription || f['featureCode'],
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
    this.queryModel = new MultiWalletChargeConfigFilter(0, 10);
    this.appliedFilters = [];
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
