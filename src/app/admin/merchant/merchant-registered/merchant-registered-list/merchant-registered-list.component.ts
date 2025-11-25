import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { MerchantService } from '../../merchant.service';
import { IMerchantRegisteredFilter } from '../merchant-registered.model';

@Component({
  selector: 'app-merchant-registered-list',
  templateUrl: './merchant-registered-list.component.html',
  styleUrls: ['./merchant-registered-list.component.scss'],
  standalone: false,
})
export class MerchantRegisteredListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: IMerchantRegisteredFilter = new IMerchantRegisteredFilter(0, 10);
  merchantList: any[] = [];
  totalSize = 0;
  loading = false;

  // Advanced filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  $unsubscribe = new Subject<void>();

  // Filter options
  accountTypeOptions = [
    { label: 'Personal Retail', value: 1 },
    { label: 'Merchant', value: 2 },
  ];

  accountSourceOptions = [
    { label: 'Self', value: 1 },
    { label: 'Bulk', value: 2 },
  ];

  settlementModeOptions = [
    { label: 'Auto', value: -1 },
    { label: 'Manual', value: 0 },
  ];

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    protected commonService: CommonService,
    protected alertService: AlertService,
    protected merchantService: MerchantService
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
      tableId: 'merchant-registered-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'phoneNumber',
          header: 'Wallet No',
          minWidth: '150px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
        },
        {
          field: 'fullName',
          header: 'Owner Name',
          minWidth: '180px',
          filterable: false,
        },
        {
          field: 'businessName',
          header: 'Merchant Name',
          minWidth: '200px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
        },
        {
          field: 'nid',
          header: 'National ID',
          minWidth: '150px',
          filterable: false,
          truncate: true,
          truncateLength: 20,
          copyable: true,
          tooltipPosition: 'top',
        },
        {
          field: 'accountSourceType',
          header: 'Account Source',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'userType',
          header: 'Account Type',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'userLevel',
          header: 'Status',
          minWidth: '150px',
          dataType: 'status',
          filterable: false,
        },
        {
          field: 'settlementMode',
          header: 'Settlement Mode',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'requstedAt',
          header: 'Approve Date',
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
        create: false,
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
          icon: 'pi pi-pencil',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'userId',
      lazy: true,
      emptyMessage: 'No merchants found.',
      card: {
        enabled: true,
        title: 'All Approved Merchant for Operation',
      },
    };
  }

  protected getList(): void {
    this.loading = true;
    this.merchantService
      .merchantRegQuery(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          const responseCode = res.responseCode;
          const responseMessage = res.responseMessage;

          if (responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            if (res.data?.currentPage !== undefined) {
              // Don't overwrite queryModel.pageNumber - it's already 0-based from getPaginationQuery
              // Only update pageSize and totalSize from response
              this.queryModel.pageSize = res.data.pageSize;
              this.totalSize = res.data.totalItems;

              // Transform data - use queryModel.pageNumber which is already 0-based
              this.merchantList = res.data.data.map((item: any, index: number) => ({
                ...item,
                rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
                settlementMode: item.settlementInDays === -1 ? 'Auto' : item.settlementInDays ? 'Manual' : '—',
              }));
            } else {
              // Fallback for non-paginated response
              const allData = Array.isArray(res.data?.data) ? res.data.data : [];
              this.totalSize = allData.length;
              const startIndex = this.queryModel.pageNumber * this.queryModel.pageSize;
              const endIndex = startIndex + this.queryModel.pageSize;
              const paginatedData = allData.slice(startIndex, endIndex);

              this.merchantList = paginatedData.map((item: any, index: number) => ({
                ...item,
                rowIndex: startIndex + index + 1,
                settlementMode: item.settlementInDays === -1 ? 'Auto' : item.settlementInDays ? 'Manual' : '—',
              }));
            }
          } else {
            this.alertService.showAlertMessage(responseCode, responseMessage);
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'Error loading merchants',
            err.error?.responseCode
          );
          this.loading = false;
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

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'view') {
          this.router.navigate(['/admin/merchant/registered', event.data.phoneNumber]);
        } else if (event.action === 'edit') {
          this.router.navigate(['/admin/merchant/registered', event.data.phoneNumber, 'edit']);
        }
        break;

      case 'rowClick':
        this.router.navigate(['/admin/merchant/registered', event.data.phoneNumber]);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'walletNo') this.queryModel.walletNo = null;
          if (event.filterKey === 'ownerName') this.queryModel.ownerName = null;
          if (event.filterKey === 'merchantName') this.queryModel.merchantName = null;
          if (event.filterKey === 'nationalId') this.queryModel.nationalId = null;
          if (event.filterKey === 'fromDate') {
            this.queryModel.fromDate = null;
            this.queryModel.toDate = null;
          }
          if (event.filterKey === 'accountType') this.queryModel.accountType = null;
          if (event.filterKey === 'accountSource') this.queryModel.accountSource = null;
          if (event.filterKey === 'settlementInDays') this.queryModel.settlementInDays = null;
          if (event.filterKey === 'approvedDate') this.queryModel.approvedDate = null;
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.queryModel = new IMerchantRegisteredFilter(0, 10);
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        // Note: getList() will be called automatically by lazy load event from table.clear()
        break;
    }
  }

  // Advanced filter toggle
  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'walletNo',
          label: 'Wallet No',
          type: 'text',
          placeholder: 'Filter By Wallet No',
        },
        {
          key: 'ownerName',
          label: 'Owner Name',
          type: 'text',
          placeholder: 'Filter By Owner Name',
        },
        {
          key: 'merchantName',
          label: 'Merchant Name',
          type: 'text',
          placeholder: 'Filter By Merchant Name',
        },
        {
          key: 'nationalId',
          label: 'National ID',
          type: 'text',
          placeholder: 'Filter By National ID',
        },
        {
          key: 'accountSource',
          label: 'Account Source',
          type: 'select',
          options: this.accountSourceOptions,
        },
        {
          key: 'accountType',
          label: 'Account Type',
          type: 'select',
          options: this.accountTypeOptions,
        },
        {
          key: 'settlementInDays',
          label: 'Settlement Mode',
          type: 'select',
          options: this.settlementModeOptions,
        },
        {
          key: 'approvedDate',
          label: 'Approve Date',
          type: 'date',
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
      ];
      this.initialFilterValues = {
        walletNo: this.queryModel.walletNo || null,
        ownerName: this.queryModel.ownerName || null,
        merchantName: this.queryModel.merchantName || null,
        nationalId: this.queryModel.nationalId || null,
        accountSource: this.queryModel.accountSource || null,
        accountType: this.queryModel.accountType || null,
        settlementInDays: this.queryModel.settlementInDays ?? null,
        approvedDate: this.queryModel.approvedDate ? new Date(this.queryModel.approvedDate) : null,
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
    const current = this.queryModel;
    this.queryModel = new IMerchantRegisteredFilter(current.pageNumber, current.pageSize);
    this.queryModel.walletNo = f['walletNo'] ?? null;
    this.queryModel.ownerName = f['ownerName'] ?? null;
    this.queryModel.merchantName = f['merchantName'] ?? null;
    this.queryModel.nationalId = f['nationalId'] ?? null;
    this.queryModel.accountSource = f['accountSource'] ?? null;
    this.queryModel.accountType = f['accountType'] ?? null;
    this.queryModel.settlementInDays = f['settlementInDays'] ?? null;
    this.queryModel.approvedDate = f['approvedDate'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new IMerchantRegisteredFilter(0, 10);
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }
}
