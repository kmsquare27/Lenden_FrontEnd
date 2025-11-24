import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  MultiWalletFeatureConfigFilter,
  IMappedResponseList,
} from '../multi-wallet-wallets.model';
import { MultiWalletService } from '../../multi-wallet.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { UserType } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';

@Component({
    selector: 'app-multi-wallet-wallets-list',
    templateUrl: './multi-wallet-wallets-list.component.html',
    styleUrls: ['./multi-wallet-wallets-list.component.scss'],
    standalone: false
})
export class MultiWalletWalletsListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  multiWalletList: IMappedResponseList[] = [];
  queryModel: MultiWalletFeatureConfigFilter = new MultiWalletFeatureConfigFilter(0, 10);
  totalSize = 0;
  loading = false;

  userTypeOptions = [
    { label: 'Customer', value: UserType.CUSTOMER },
    { label: 'Merchant', value: UserType.MERCHANT },
    { label: 'Agent', value: UserType.AGENT },
    { label: 'Distributor', value: UserType.DISTRIBUTOR },
    { label: 'DSR', value: UserType.DSR },
    { label: 'Retail Merchant', value: UserType.RETAIL_MERCHANT },
  ];
  statusOptions = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
  ];

  private unsubscribe$ = new Subject<void>();

  constructor(
    private router: Router,
    private multiWalletService: MultiWalletService,
    private commonService: CommonService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.initializeTableConfig();
    this.queryModel.status = 'all';
    this.getList();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'multi-wallet-wallets-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'value',
          header: 'Wallet Name',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'userTypeName',
          header: 'User Type',
          minWidth: '120px',
          filterable: false,
        },
        {
          field: 'description',
          header: 'Description',
          minWidth: '200px',
          filterable: false,
        },
        {
          field: 'statusLabel',
          header: 'Status',
          width: '120px',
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
      dataKey: 'key',
      lazy: true,
      emptyMessage: 'No wallets found.',
      card: {
        enabled: true,
        title: 'Wallet List',
      },
    };
  }

  protected getList() {
    this.loading = true;
    this.multiWalletService.getWalletListInfo(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res?.data?.currentPage ?? 0;
          this.queryModel.pageSize = res?.data?.pageSize ?? 10;
          this.totalSize = res?.data?.totalItems ?? 0;
          this.multiWalletList = (res?.data || []).map((item: any, index: number) => ({
            ...item,
            rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            statusLabel: item.isActive ? 'ACTIVE' : 'INACTIVE',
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
        this.router.navigate(['/admin/multi-wallet/wallets/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'edit') {
          this.router.navigate(['/admin/multi-wallet/wallets/details', event.data.key]);
        }
        break;

      case 'rowClick':
        this.router.navigate(['/admin/multi-wallet/wallets/details', event.data.key]);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.appliedFilters = this.appliedFilters.filter((f) => f.key !== event.filterKey);
          if (event.filterKey === 'walletName') this.queryModel.walletName = null;
          if (event.filterKey === 'userType') this.queryModel.userType = null;
          if (event.filterKey === 'status') this.queryModel.status = 'all';
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.appliedFilters = [];
        this.queryModel = new MultiWalletFeatureConfigFilter(0, 10);
        this.queryModel.status = 'all';
        this.getList();
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        { key: 'walletName', label: 'Wallet Name', type: 'text', placeholder: 'Enter Wallet Name' },
        {
          key: 'userType',
          label: 'User Type',
          type: 'select',
          options: this.userTypeOptions,
        },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: this.statusOptions,
        },
      ];

      this.initialFilterValues = {
        walletName: this.queryModel.walletName || null,
        userType: this.queryModel.userType || null,
        status: this.queryModel.status || 'all',
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.walletName = f['walletName'] ?? null;
    this.queryModel.userType = f['userType'] ?? null;
    this.queryModel.status = f['status'] ?? 'all';
    this.queryModel.pageNumber = 0;

    // Build applied filters for display
    this.appliedFilters = [];
    if (f['walletName']) {
      this.appliedFilters.push({
        key: 'walletName',
        label: 'Wallet Name',
        value: f['walletName'],
      });
    }
    if (f['userType']) {
      const selectedUserType = this.userTypeOptions.find((u) => u.value === f['userType']);
      this.appliedFilters.push({
        key: 'userType',
        label: 'User Type',
        value: selectedUserType?.label || f['userType'],
      });
    }
    if (f['status'] && f['status'] !== 'all') {
      const selectedStatus = this.statusOptions.find((s) => s.value === f['status']);
      this.appliedFilters.push({
        key: 'status',
        label: 'Status',
        value: selectedStatus?.label || f['status'],
      });
    }

    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new MultiWalletFeatureConfigFilter(0, 10);
    this.queryModel.status = 'all';
    this.appliedFilters = [];
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
