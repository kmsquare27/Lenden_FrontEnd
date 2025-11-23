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

import { IMerchantGroupFilter } from '../merchant-group.model';
import { MerchantGroupService } from '../merchant-group.service';

@Component({
  selector: 'app-merchant-group-list',
  templateUrl: './merchant-group-list.component.html',
  styleUrls: ['./merchant-group-list.component.scss'],
  standalone: false,
})
export class MerchantGroupListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: IMerchantGroupFilter = new IMerchantGroupFilter(0, 10);
  groupList: any[] = [];
  totalSize = 0;
  loading = false;

  // Advanced filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];
  $unsubscribe = new Subject<void>();

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private merchantGroupService: MerchantGroupService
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
      tableId: 'merchant-group-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'groupName',
          header: 'Group Name',
          minWidth: '250px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
        },
        {
          field: 'groupCode',
          header: 'Code',
          minWidth: '200px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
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
          icon: 'pi pi-pencil',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'groupCode',
      lazy: true,
      emptyMessage: 'No merchant groups found.',
      card: {
        enabled: true,
        title: 'All Merchant Groups',
      },
    };
  }

  protected getList() {
    this.loading = true;
    this.merchantGroupService
      .query(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (
            res.body?.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL ||
            res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
          ) {
            const responseData = res.body?.data || res.data;
            this.queryModel.pageNumber = responseData.currentPage;
            this.queryModel.pageSize = responseData.pageSize;
            this.totalSize = responseData.totalItems;
            // Transform data
            this.groupList = responseData.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            }));
          } else {
            const responseCode = res.body?.responseCode || res.responseCode;
            const responseMessage =
              res.body?.responseMessage || res.responseMessage || 'Failed to load merchant groups';
            this.alertService.showAlertMessage(responseCode, responseMessage);
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'Failed to load merchant groups',
            err.error?.responseCode
          );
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
        this.router.navigate(['create'], { relativeTo: this.activatedRoute });
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'edit') {
          this.router.navigate(['edit', event.data.groupCode], { relativeTo: this.activatedRoute });
        }
        break;

      case 'rowClick':
        this.router.navigate(['edit', event.data.groupCode], { relativeTo: this.activatedRoute });
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'groupName') this.queryModel.groupName = null;
          if (event.filterKey === 'groupCode') this.queryModel.groupCode = null;
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.queryModel = new IMerchantGroupFilter(0, 10);
        this.appliedFilters = [];
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        // Note: getList() will be called automatically by lazy load event from table.clear()
        break;
    }
  }

  // Advanced filter toggle
  toggleAdvancedFilter(event: any) {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'groupName',
          label: 'Group Name',
          type: 'text',
          placeholder: 'Filter by Group Name',
        },
        {
          key: 'groupCode',
          label: 'Group Code',
          type: 'text',
          placeholder: 'Filter by Group Code',
        },
      ];
      this.initialFilterValues = {
        groupName: this.queryModel.groupName || null,
        groupCode: this.queryModel.groupCode || null,
      };
    }
    this.advancedFilter.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const filters = event.filters;

    // Apply filters to query model
    this.queryModel.groupName = filters['groupName'] || null;
    this.queryModel.groupCode = filters['groupCode'] || null;

    // Trim string values
    if (this.queryModel.groupName && typeof this.queryModel.groupName === 'string') {
      this.queryModel.groupName = this.queryModel.groupName.trim() || null;
    }
    if (this.queryModel.groupCode && typeof this.queryModel.groupCode === 'string') {
      this.queryModel.groupCode = this.queryModel.groupCode.trim() || null;
    }

    // Reset pagination
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new IMerchantGroupFilter(0, 10);
    this.initialFilterValues = {};
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }
}
