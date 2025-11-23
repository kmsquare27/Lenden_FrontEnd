import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TableLazyLoadEvent } from 'primeng/table';
import { DyanmicTableService } from 'src/app/shared/components/resuable-table/dyanmic-table.service';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import {
  DataTableConfig,
  DataTableEvent,
  DataTableLazyLoadEvent,
} from 'src/app/shared/models/data-table-config.model';
import { NotificationTemplateService } from '../notification-template.service';
import { QueryModel } from 'src/app/shared/common/query.model';

@Component({
  selector: 'app-notification-config-list',
  templateUrl: './notification-config-list.component.html',
  styleUrls: ['./notification-config-list.component.scss'],
  standalone: false,
})
export class NotificationConfigListComponent implements OnInit {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  tableData: any[] = [];
  totalRecords: number = 0;
  loading: boolean = false;
  // Applied filters for data table chips (legacy-compatible pattern like journal-list)
  appliedFilters: { key: string; label: string; value: any }[] = [];
  // reuse existing filter model as query/filter state
  filterModel: any = {
    pageNumber: 0,
    pageSize: 10,
  };
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  notificationTypeList: any[] = [];
  userTypeList: any[] = [];

  private initialLoad: boolean = true;

 
  constructor(
    private tableService: DyanmicTableService,
    private router: Router,
    private notificationService: NotificationTemplateService
  ) {
    // Initialize table config in constructor to prevent undefined errors
    this.initializeTableConfig();
  }

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.loadNotificationTypes(),
      this.loadUserTypes()
    ]);
    // Initial load for reusable data table (lazyLoadOnInit is false by default)
    this.loadData({ first: 0, rows: this.filterModel.pageSize || 10 } as TableLazyLoadEvent);
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'notification-config-list',
      columns: [
        {
          field: 'typeStr',
          header: 'Type',
          minWidth: '12%',
        },
        {
          field: 'typeIdStr',
          header: 'Type Description',
          minWidth: '15%',
        },
        {
          field: 'configurationTypeStr',
          header: 'Configuration Type',
          minWidth: '20%',
        },
        {
          field: 'notificationTypeStr',
          header: 'Notification Type',
          minWidth: '20%',
        },
        {
          field: 'updatedDateStr',
          header: 'Last Configured',
          dataType: 'date',
          dateFormat: 'MMM d, y',
          minWidth: '20%',
        },
        {
          field: 'isActive',
          header: 'Status',
          dataType: 'badge',
          badgeSeverityMap: {
            1: 'success',
            2: 'secondary',
          },
          minWidth: '10%',
        },
      ],
      features: {
        filter: true,
        showFilterChips: true,
        create: true,
        rowHover: true,
      },
      actions: [
        {
          id: 'view',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'info',
          variant: 'text',
          showLabel: false,
        },
        {
          id: 'edit',
          label: 'Edit Configuration',
          icon: 'pi pi-pencil',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      lazy: true,
      dataKey: 'id',
      styling: {
        responsiveLayout: 'scroll',
      },
      card: {
        enabled: true,
        title: 'Notification Configurations',
      },
    };
  }

  async loadNotificationTypes(): Promise<void> {
    try {
      const response = await this.notificationService
        .getActiveNotificationTypes()
        .toPromise();

      let types: any[] = [];
      if (Array.isArray(response)) {
        types = response.map((nt: any) => ({
          id: nt.id || nt.code,
          code: nt.code,
          name: nt.name,
          description: nt.description,
          isActive: nt.isActive,
        }));
      } else if (response && (response as any).data) {
        const wrapped = (response as any).data;
        types = (wrapped as any[]).map((nt: any) => ({
          id: nt.id || nt.code,
          code: nt.code,
          name: nt.name,
          description: nt.description,
          isActive: nt.isActive,
        }));
      }

      const uniqueCodes = new Set();
      const uniqueTypes = types.filter((t) => {
        if (uniqueCodes.has(t.code)) {
          return false;
        }
        uniqueCodes.add(t.code);
        return true;
      });

      const hasNone = uniqueTypes.some((t) => t.code === 0);

      if (!hasNone) {
        const maxId =
          uniqueTypes.length > 0
            ? Math.max(...uniqueTypes.map((t) => t.id || 0))
            : 0;
        this.notificationTypeList = [
          {
            id: maxId + 1,
            code: 0,
            name: 'None',
            description: 'No notification',
            isActive: true,
          },
          ...uniqueTypes,
        ];
      } else {
        this.notificationTypeList = uniqueTypes;
      }
    } catch (error: any) {}
  }

  getNotificationTypeFilterOptions(): any[] {
    return this.notificationTypeList.map((nt) => ({
      label: nt.name,
      value: nt.code,
    }));
  }

  async loadUserTypes(): Promise<void> {
    try {
      const response = await this.notificationService
        .getUserTypes()
        .toPromise();
      const isOk =
        (response && (response as any).status === 'success') ||
        (response && (response as any).responseCode === 'S100000');
      const data = (response as any)?.data;
      if (isOk && data) {
        const items = Object.values(data as any);
        this.userTypeList = (items as any[]).map((userType: any) => ({
          value: userType.id,
          label: userType.text,
          description: userType.description,
        }));
      } else if (data) {
        const items = Object.values(data as any);
        this.userTypeList = (items as any[]).map((userType: any) => ({
          value: userType.id,
          label: userType.text,
          description: userType.description,
        }));
      } else {
        this.userTypeList = [];
      }
    } catch (error: any) {
    }
  }

  getUserTypeFilterOptions(): any[] {
    return this.userTypeList.map((ut) => ({
      label: ut.label,
      value: ut.value,
    }));
  }

  loadData(event: TableLazyLoadEvent): void {
    this.loading = true;

    if (this.initialLoad) {
      this.initialLoad = false;
    }

    const queryParams = this.tableService.getPaginationQuery(
      event,
      this.filterModel
    );
    const apiParams = this.applyFiltersToApiCall(queryParams);

    this.notificationService.getNotificationConfigList(apiParams).subscribe({
      next: (response) => {
        // Handle both legacy and new response shapes
        if (response && response.responseCode === 'S100000' && response.data) {
          const payload = response.data;
          const items = Array.isArray(payload.data) ? payload.data : [];
          this.tableData = this.transformApiData(items);
          this.totalRecords = payload.totalItems ?? items.length ?? 0;
        } else if (response && response.status === 'success' && response.data) {
          // Legacy shape
          const items = response.data.content ?? [];
          this.tableData = this.transformApiData(items);
          this.totalRecords =
            response.data.page?.totalElements ?? items.length ?? 0;
        } else {
          this.tableData = [];
          this.totalRecords = 0;
        }
        this.loading = false;
      },
      error: (error) => {
        this.tableData = [];
        this.totalRecords = 0;
        this.loading = false;
      },
    });
  }

  private transformApiData(apiData: any[]): any[] {
    return apiData.map((item) => {
      const notificationTypeStr = Array.isArray(item.notificationTypeStr)
        ? item.notificationTypeStr.join(', ')
        : '';

      return {
        id: item.id,
        typeStr: item.typeStr,
        typeIdStr: item.typeIdStr,
        transactionFeature: Array.isArray(item.transactionFeature)
          ? item.transactionFeature
          : [],
        configurationType: item.configurationType,
        configurationTypeStr:
          item.configurationTypeStr ||
          this.getConfigurationTypeString(item.configurationType),
        notificationTypeStr: notificationTypeStr,
        isActive: item.isActive ? 1 : 2, // 1 = Active (green), 2 = Inactive (gray)
        updatedDateStr: item.updatedDateStr || item.updatedDate || '',
        lastConfigure: item.updatedDateStr || item.updatedDate || '',
        action: { edit: true, view: true },
      };
    });
  }

  private getConfigurationTypeString(type: number): string {
    switch (type) {
      case 1:
        return 'TRANSACTIONAL';
      case 2:
        return 'PROMOTIONAL';
      case 3:
        return 'SYSTEM';
      default:
        return 'Unknown';
    }
  }

  private getConfigurationTypeNumber(typeStr: string): number | undefined {
    switch (typeStr) {
      case 'TRANSACTIONAL':
        return 1;
      case 'PROMOTIONAL':
        return 2;
      case 'SYSTEM':
        return 3;
      default:
        return undefined;
    }
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        const tableEvent: TableLazyLoadEvent = {
          first: lazyEvent.first,
          rows: lazyEvent.rows,
          sortField: lazyEvent.sortField,
          sortOrder: lazyEvent.sortOrder,
        } as any;
        this.loadData(tableEvent);
        break;
      }

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'filterRemove':
        if (event.filterKey === 'fromDate') {
          this.filterModel.fromDate = undefined;
          this.filterModel.toDate = undefined;
        } else if (event.filterKey) {
          this.filterModel[event.filterKey] = undefined;
        }
        this.advancedFilter?.removeFilter(event.filterKey!);
        this.filterModel.pageNumber = 0;
        this.loadData({ first: 0, rows: this.filterModel.pageSize || 10 } as any);
        break;

      case 'clearFilters':
        this.filterModel = {
          pageNumber: 0,
          pageSize: this.filterModel.pageSize || 10,
        };
        this.advancedFilter?.resetFilters();
        this.appliedFilters = [];
        this.loadData({ first: 0, rows: this.filterModel.pageSize || 10 } as any);
        break;

      case 'create':
        this.router.navigate(['/admin/notification-template/push-notification/config/create']);
        break;

      case 'action':
        if (event.action === 'view' && event.data) {
          this.router.navigate([
            '/admin/notification-template/push-notification/notification-config',
            event.data.id,
            'view',
          ]);
        } else if (event.action === 'edit' && event.data) {
          this.router.navigate([
            '/admin/notification-template/push-notification/config/edit',
            event.data.id,
          ]);
        }
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'typeStr',
          label: 'Type',
          type: 'text',
          placeholder: 'Enter Type',
        },
        {
          key: 'typeId',
          label: 'User Type',
          type: 'select',
          options: this.getUserTypeFilterOptions(),
        },
        {
          key: 'configurationTypeStr',
          label: 'Configuration Type',
          type: 'select',
          options: [
            { label: 'TRANSACTIONAL', value: 'TRANSACTIONAL' },
            { label: 'PROMOTIONAL', value: 'PROMOTIONAL' },
            { label: 'SYSTEM', value: 'SYSTEM' },
          ],
        },
        {
          key: 'notificationType',
          label: 'Notification Type',
          type: 'select',
          options: this.getNotificationTypeFilterOptions(),
        },
        {
          key: 'isActive',
          label: 'Status',
          type: 'select',
          options: [
            { label: 'Active', value: 1 },
            { label: 'Inactive', value: 2 },
          ],
        },
        {
          key: 'dateRange',
          label: 'Last Configured Date',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
      ];

      this.initialFilterValues = {
        typeStr: this.filterModel.typeStr || null,
        typeId: this.filterModel.typeId ?? null,
        configurationTypeStr: this.filterModel.configurationTypeStr || null,
        notificationType: this.filterModel.notificationType ?? null,
        isActive: this.filterModel.isActive ?? null,
        dateRange:
          this.filterModel.fromDate && this.filterModel.toDate
            ? [
                new Date(this.filterModel.fromDate as any),
                new Date(this.filterModel.toDate as any),
              ]
            : null,
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;

    this.filterModel = {
      ...this.filterModel,
      typeStr: f['typeStr'],
      typeId: f['typeId'],
      configurationTypeStr: f['configurationTypeStr'],
      notificationType: f['notificationType'],
      isActive: f['isActive'],
      fromDate: f['fromDate'],
      toDate: f['toDate'],
      pageNumber: 0,
      pageSize: this.filterModel.pageSize || 10,
    };

    this.loadData({ first: 0, rows: this.filterModel.pageSize } as any);
  }

  onAdvancedFilterReset(): void {
    this.filterModel = {
      pageNumber: 0,
      pageSize: this.filterModel.pageSize || 10,
    };
    this.advancedFilter?.resetFilters();
    this.loadData({ first: 0, rows: this.filterModel.pageSize } as any);
  }

  private applyFiltersToApiCall(queryParams: any): any {
    const base = new QueryModel(
      queryParams.pageNumber ?? 0,
      queryParams.pageSize ?? 10,
      'id',
      'desc'
    );

    const apiParams: any = {
      pageNumber: base.pageNumber,
      pageSize: base.pageSize,
      sortBy: queryParams.sortField || base.sortBy,
      sortOrder:
        queryParams.sortOrder === 1
          ? 'asc'
          : queryParams.sortOrder === -1
          ? 'desc'
          : base.sortOrder,
    };

    if (queryParams.typeStr) {
      apiParams.type = queryParams.typeStr;
    }
    if (queryParams.typeId !== null && queryParams.typeId !== undefined) {
      apiParams.typeId = queryParams.typeId;
    }
    if (queryParams.configurationTypeStr) {
      const configTypeNum = this.getConfigurationTypeNumber(
        queryParams.configurationTypeStr
      );
      if (configTypeNum !== undefined) {
        apiParams.configurationType = configTypeNum;
      }
    }
    if (
      queryParams.notificationType !== null &&
      queryParams.notificationType !== undefined
    ) {
      apiParams.notificationType = queryParams.notificationType;
    }
    if (queryParams.isActive !== null && queryParams.isActive !== undefined) {
      apiParams.isActive = queryParams.isActive === 1 ? true : false;
    }
    if (queryParams.fromDate && queryParams.toDate) {
      apiParams.fromDate = queryParams.fromDate;
      apiParams.toDate = queryParams.toDate;
    }

    return apiParams;
  }
}
