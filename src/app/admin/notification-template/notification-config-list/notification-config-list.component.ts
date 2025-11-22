import { Component, OnInit } from '@angular/core';
import {
  TableConfig,
  TableFilter,
  TableColumn,
  TableAction,
  HeaderButton,
} from 'src/app/shared/components/resuable-table/table-config.interface';
import { DyanmicTableService } from 'src/app/shared/components/resuable-table/dyanmic-table.service';
import { LazyLoadEvent } from 'primeng/api';
import { TableLazyLoadEvent } from 'primeng/table';
import { Router } from '@angular/router';
import { NotificationTemplateService } from '../notification-template.service';
import { QueryModel } from 'src/app/shared/common/query.model';

@Component({
  selector: 'app-notification-config-list',
  templateUrl: './notification-config-list.component.html',
  styleUrls: ['./notification-config-list.component.scss'],
  standalone: false,
})
export class NotificationConfigListComponent implements OnInit {
  tableConfig: TableConfig = {
    columns: [],
    actions: [],
    pagination: {
      rows: 10,
      rowsPerPageOptions: [10, 20, 30, 50],
    },
    lazy: true,
    exportable: true,
    selectable: false,
    scrollable: true,
    scrollHeight: 'flex',
    showCurrentPageReport: true,
    filters: [],
    tableStyle: { 'min-width': '50rem' },
    headerButtons: [],
  };

  tableData: any[] = [];
  totalRecords: number = 0;
  loading: boolean = false;
  filterModel: TableFilter = {
    pageNumber: 0,
    pageSize: 10,
  };
  notificationTypeList: any[] = [];
  userTypeList: any[] = [];

  private initialLoad: boolean = true;

  constructor(
    private tableService: DyanmicTableService,
    private router: Router,
    private notificationService: NotificationTemplateService
  ) {}

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.loadNotificationTypes(),
      this.loadUserTypes()
    ]);
    this.initializeTableConfig();
  }

  private initializeTableConfig(): void {
    this.tableConfig.columns = [
      {
        field: 'typeStr',
        header: 'Type',
        type: 'text',
        sortable: true,
        filterable: true,
        filterType: 'text',
        width: '12%',
      },
      {
        field: 'typeIdStr',
        header: 'Type Description',
        type: 'text',
        sortable: true,
        filterable: true,
        filterType: 'text',
        width: '15%',
      },
      {
        field: 'configurationTypeStr',
        header: 'Configuration Type',
        type: 'text',
        sortable: true,
        filterable: true,
        filterType: 'dropdown',
        filterOptions: [
          { label: 'TRANSACTIONAL', value: 'TRANSACTIONAL' },
          { label: 'PROMOTIONAL', value: 'PROMOTIONAL' },
          { label: 'SYSTEM', value: 'SYSTEM' },
        ],
        width: '20%',
      },
      {
        field: 'notificationTypeStr',
        header: 'Notification Type',
        type: 'text',
        sortable: false,
        filterable: true,
        filterType: 'dropdown',
        filterOptions: this.getNotificationTypeFilterOptions(),
        width: '20%',
        pipe: 'join',
        pipeArgs: [', '],
      },
      {
        field: 'updatedDateStr',
        header: 'Last Configured',
        type: 'date',
        sortable: true,
        filterable: true,
        filterType: 'dateRange',
        width: '20%',
      },
      {
        field: 'isActive',
        header: 'Status',
        type: 'status',
        sortable: true,
        filterable: true,
        filterType: 'dropdown',
        filterOptions: [
          { label: 'Active', value: 1 },
          { label: 'Inactive', value: 2 },
        ],
        width: '10%',
        statusType: 'general',
      },
    ];

    this.tableConfig.actions = [
      {
        icon: 'pi pi-eye',
        tooltip: 'View Details',
        styleClass: 'p-button-rounded p-button-info p-button-text',
        routerLink: (rowData: any) => [
          '/admin/notification-template/push-notification/notification-config',
          rowData.id,
          'view',
        ],
        visible: (rowData: any) => true,
        disabled: (rowData: any) => false,
      },
      {
        icon: 'pi pi-pencil',
        tooltip: 'Edit Configuration',
        styleClass: 'p-button-rounded p-button-warning p-button-text',
        routerLink: (rowData: any) => [
          '/admin/notification-template/push-notification/config/edit',
          rowData.id,
        ],
        visible: (rowData: any) => true,
        disabled: (rowData: any) => false,
      },
    ];

    this.tableConfig.filters = [
      {
        field: 'typeStr',
        type: 'text',
        label: 'Type',
        placeholder: 'Enter Type',
        gridClass: 'col-6',
      },
      {
        field: 'typeId',
        type: 'dropdown',
        label: 'User Type',
        placeholder: 'Select User Type',
        options: this.getUserTypeFilterOptions(),
        gridClass: 'col-6',
      },
      {
        field: 'configurationTypeStr',
        type: 'dropdown',
        label: 'Configuration Type',
        placeholder: 'Select Configuration Type',
        options: [
          { label: 'TRANSACTIONAL', value: 'TRANSACTIONAL' },
          { label: 'PROMOTIONAL', value: 'PROMOTIONAL' },
          { label: 'SYSTEM', value: 'SYSTEM' },
        ],
        gridClass: 'col-6',
      },
      {
        field: 'notificationType',
        type: 'dropdown',
        label: 'Notification Type',
        placeholder: 'Select Notification Type',
        options: this.getNotificationTypeFilterOptions(),
        gridClass: 'col-6',
      },
      {
        field: 'isActive',
        type: 'dropdown',
        label: 'Status',
        placeholder: 'Select Status',
        options: [
          { label: 'Active', value: 1 },
          { label: 'Inactive', value: 2 },
        ],
        gridClass: 'col-6',
      },
      {
        field: 'updatedDateStr',
        type: 'dateRange',
        label: 'Last Configured Date',
        gridClass: 'col-12',
      },
    ];

    this.tableConfig.headerButtons = [
      {
        type: 'create',
        label: 'New Configuration',
        icon: 'pi pi-plus-circle',
        visible: true,
        backgroundColor: '#475DC4',
        borderColor: '#475DC4',
        textColor: '#ffffff',
        routerLink: [
          '/admin/notification-template/push-notification/config/create',
        ],
      },
      {
        type: 'filter',
        label: 'Filter',
        icon: 'pi pi-filter',
        visible: true,
        backgroundColor: 'transparent',
        borderColor: '#007bff',
        textColor: '#007bff',
      },
    ];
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

  handleHeaderButtonClick(event: {
    buttonType: string;
    button: HeaderButton;
  }): void {
    switch (event.buttonType) {
      case 'create':
        break;
      case 'filter':
        break;
    }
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
        ? item.notificationTypeStr
        : [];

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
        updatedDateStr: item.updatedDateStr || item.updatedDate,
        lastConfigure: item.updatedDateStr || item.updatedDate,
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

  handleFilter(filters: TableFilter): void {
    this.filterModel = { ...filters };
    this.filterModel.pageNumber = 0;
    this.filterModel.pageSize = this.filterModel.pageSize || 10;

    this.loadData({ first: 0, rows: this.filterModel.pageSize });
  }

  handleExport(): void {}

  handleRowSelect(rowData: any): void {}

  handleActionClick(event: { action: any; rowData: any }): void {}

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
