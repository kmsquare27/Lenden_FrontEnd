import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { GlAccountDescriptionComponenet } from '../gl-account-description/gl-account-description.component';
import { GlAccountFilter } from '../gl-account.model';
import { GlAccountService } from '../gl-account.service';

@Component({
  selector: 'app-gl-account-list',
  templateUrl: './gl-account-list.component.html',
  styleUrls: ['./gl-account-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
  standalone: false,
})
export class GlAccountListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;
  tableConfig!: DataTableConfig;
  queryModel: GlAccountFilter = new GlAccountFilter(0, 10);

  glAccountList: any[] = [];
  totalSize = 0;
  loading = false;

  // Advanced filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];
  $unsubscribe = new Subject<void>();

  // Description modal
  ref: DynamicDialogRef | undefined;

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private glAccountService: GlAccountService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getGlAccountList();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'gl-accounts-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'id',
          header: 'Account ID',
          minWidth: '120px',
          filterable: false,
        },
        {
          field: 'name',
          header: 'Account',
          minWidth: '250px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
        },
        {
          field: 'glCode',
          header: 'GL Code',
          minWidth: '250px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
        },
        {
          field: 'typeValue',
          header: 'Type',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'statusValue',
          header: 'Status',
          minWidth: '120px',
          filterable: false,
        },
        {
          field: 'manualEntryValue',
          header: 'Manual Entry',
          minWidth: '130px',
          filterable: false,
        },
        {
          field: 'usageValue',
          header: 'Used as',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'description',
          header: 'Description',
          minWidth: '220px',
          dataType: 'long-text',
          remarksThreshold: 15,
          remarksShowEllipsis: true,
          remarksButtonLabel: '',
          remarksPopoverTitle: 'Remarks',
          remarksButtonConfig: { severity: 'secondary', link: true },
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
          icon: 'pi pi-pencil',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No GL accounts found.',

      card: {
        enabled: true,
        title: 'GL Accounts',
      },
    };
  }

  protected getGlAccountList() {
    this.loading = true;
    this.glAccountService
      .getAllGlAccount(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          // Handle both response structures (with responseCode or direct body)
          const responseData = res.body?.data || res.data?.data || res.body || res.data || [];
          const responseCode = res.responseCode || res.body?.responseCode;

          if (responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL || !responseCode) {
            // Check if paginated response
            if (res.data?.currentPage !== undefined) {
              this.queryModel.pageNumber = res.data.currentPage;
              this.queryModel.pageSize = res.data.pageSize;
              this.totalSize = res.data.totalItems;
              // Transform data
              this.glAccountList = res.data.data.map((item: any, index: number) => ({
                ...item,
                rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
                typeValue: item.type?.value || '',
                statusValue: item.disabled ? 'Inactive' : 'Active',
                manualEntryValue: item.manualEntriesAllowed ? 'Enabled' : 'Disabled',
                usageValue: item.usage?.value || '',
              }));
            } else {
              // Non-paginated response - all data returned
              const allData = Array.isArray(responseData) ? responseData : [];
              this.totalSize = allData.length;
              // Apply client-side pagination
              const startIndex = this.queryModel.pageNumber * this.queryModel.pageSize;
              const endIndex = startIndex + this.queryModel.pageSize;
              const paginatedData = allData.slice(startIndex, endIndex);

              // Transform data
              this.glAccountList = paginatedData.map((item: any, index: number) => ({
                ...item,
                rowIndex: startIndex + index + 1,
                typeValue: item.type?.value || '',
                statusValue: item.disabled ? 'Inactive' : 'Active',
                manualEntryValue: item.manualEntriesAllowed ? 'Enabled' : 'Disabled',
                usageValue: item.usage?.value || '',
              }));
            }
          } else {
            this.alertService.showAlertMessage(responseCode, res.responseMessage || res.body?.responseMessage);
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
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
        this.getGlAccountList();
        break;
      }

      case 'create':
        this.router.navigate(['/admin/gl-account/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'view') {
          this.router.navigate(['/admin/gl-account/details', event.data.id]);
        } else if (event.action === 'edit') {
          this.router.navigate(['/admin/gl-account/edit', event.data.id]);
        }
        break;

      case 'rowClick':
        this.router.navigate(['/admin/gl-account/details', event.data.id]);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'name') this.queryModel.name = null;
          if (event.filterKey === 'glCode') this.queryModel.glCode = null;
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.getGlAccountList();
        }
        break;

      case 'clearFilters':
        this.queryModel = new GlAccountFilter(0, 10);
        this.appliedFilters = [];
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        // Note: getGlAccountList() will be called automatically by lazy load event from table.clear()
        break;
    }
  }

  // Advanced filter toggle
  toggleAdvancedFilter(event: any) {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'name',
          label: 'Account Name',
          type: 'text',
          placeholder: 'Filter By Account Name',
        },
        {
          key: 'glCode',
          label: 'GL Code',
          type: 'text',
          placeholder: 'Filter By GL Code',
        },
      ];
      this.initialFilterValues = {
        name: this.queryModel.name || null,
        glCode: this.queryModel.glCode || null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent) {
    const f = event.filters;
    const current = this.queryModel;
    this.queryModel = new GlAccountFilter(current.pageNumber, current.pageSize);
    this.queryModel.name = f['name'] ?? null;
    this.queryModel.glCode = f['glCode'] ?? null;
    this.queryModel.pageNumber = 0;
    this.getGlAccountList();
  }

  onAdvancedFilterReset() {
    this.queryModel = new GlAccountFilter(0, 10);
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getGlAccountList();
  }

  // Description modal handler
  showDescription(description: string) {
    this.ref = this.dialogService.open(GlAccountDescriptionComponenet, {
      data: {
        content: description,
      },
      header: 'GL Account Description',
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }
}
