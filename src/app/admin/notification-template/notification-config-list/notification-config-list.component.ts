import { Component, OnInit } from '@angular/core';
import {
  TableConfig,
  TableFilter,
  TableColumn,
  TableAction,
  HeaderButton,
} from 'src/app/components/resuable-table/table-config.interface';
import { DyanmicTableService } from 'src/app/components/resuable-table/dyanmic-table.service';
import { LazyLoadEvent } from 'primeng/api';
import { Router } from '@angular/router';
import { NotificationTemplateService } from '../notification-template.service';

@Component({
  selector: 'app-notification-config-list',
  templateUrl: './notification-config-list.component.html',
  styleUrls: ['./notification-config-list.component.scss'],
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

  private initialLoad: boolean = true;

  constructor(
    private tableService: DyanmicTableService,
    private router: Router,
    private notificationService: NotificationTemplateService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    // Remove the manual loadData call - let PrimeNG's lazy loading handle it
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
        width: '15%',
      },
      {
        field: 'transactionFeature',
        header: 'Group Name',
        type: 'text',
        sortable: true,
        filterable: true,
        filterType: 'text',
        width: '15%',
        pipe: 'join',
        pipeArgs: [', '],
      },
      {
        field: 'configurationType',
        header: 'Configuration Type',
        type: 'text',
        sortable: true,
        filterable: true,
        filterType: 'dropdown',
        filterOptions: [
          { label: 'Transactional', value: 1 },
          { label: 'Promotional', value: 2 },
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
        filterOptions: [
          { label: 'Email', value: 'Email' },
          { label: 'SMS', value: 'SMS' },
          { label: 'Push', value: 'Push' },
        ],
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
          { label: 'Active', value: true },
          { label: 'Inactive', value: false },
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
          '/notification-config',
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
          '/notification-config',
          rowData.id,
          'edit',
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
        field: 'transactionFeature',
        type: 'text',
        label: 'Group Name',
        placeholder: 'Enter Group Name',
        gridClass: 'col-6',
      },
      {
        field: 'configurationType',
        type: 'dropdown',
        label: 'Configuration Type',
        placeholder: 'Select Configuration Type',
        options: [
          { label: 'Transactional', value: 1 },
          { label: 'Promotional', value: 2 },
        ],
        gridClass: 'col-6',
      },
      {
        field: 'notificationTypeStr',
        type: 'dropdown',
        label: 'Notification Type',
        placeholder: 'Select Notification Type',
        options: [
          { label: 'Email', value: 'Email' },
          { label: 'SMS', value: 'SMS' },
          { label: 'Push', value: 'Push' },
        ],
        gridClass: 'col-6',
      },
      {
        field: 'isActive',
        type: 'dropdown',
        label: 'Status',
        placeholder: 'Select Status',
        options: [
          { label: 'Active', value: true },
          { label: 'Inactive', value: false },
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

  // Handle header button clicks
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

  loadData(event: LazyLoadEvent): void {
    this.loading = true;

    if (this.initialLoad) {
      this.initialLoad = false;
    }

    const queryParams = this.tableService.getPaginationQuery(
      event,
      this.filterModel
    );
    const apiParams = this.applyFiltersToApiCall(queryParams);

    this.notificationService.getNotificationConfigList().subscribe({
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
        console.error('Error loading notification config data:', error);
        this.tableData = [];
        this.totalRecords = 0;
        this.loading = false;
      },
    });
  }

  private transformApiData(apiData: any[]): any[] {
    return apiData.map((item) => ({
      id: item.id,
      typeStr: item.typeStr,
      transactionFeature: Array.isArray(item.transactionFeature)
        ? item.transactionFeature
        : [],
      configurationType: item.configurationType,
      configurationTypeStr: this.getConfigurationTypeString(
        item.configurationType
      ),
      notificationTypeStr: Array.isArray(item.notificationTypeStr)
        ? item.notificationTypeStr
        : [],
      isActive: item.isActive,
      updatedDateStr: item.updatedDateStr || item.updatedDate,
      lastConfigure: item.updatedDateStr || item.updatedDate,
      action: { edit: true, view: true },
    }));
  }

  private getConfigurationTypeString(type: number): string {
    switch (type) {
      case 1:
        return 'Transactional';
      case 2:
        return 'Promotional';
      default:
        return 'Unknown';
    }
  }

  handleFilter(filters: TableFilter): void {
    this.filterModel = { ...filters };
    this.filterModel.pageNumber = 0;
    this.filterModel.pageSize = this.filterModel.pageSize || 10;

    this.loadData({ first: 0, rows: this.filterModel.pageSize });
  }

  handleExport(): void {
    console.log('Exporting notification config data...');
    // Additional export logic if needed
  }

  handleRowSelect(rowData: any): void {
    console.log('Row selected:', rowData);
  }

  handleActionClick(event: { action: any; rowData: any }): void {
    console.log('Action clicked:', event.action.tooltip, event.rowData);
  }

  // Method to apply filters to API call (you can enhance this based on your API requirements)
  private applyFiltersToApiCall(queryParams: any): any {
    const apiParams: any = {
      pageNumber: queryParams.pageNumber || 0,
      pageSize: queryParams.pageSize || 10,
    };

    // Add filters to API parameters
    if (queryParams.typeStr) {
      apiParams.type = queryParams.typeStr;
    }
    if (queryParams.configurationType) {
      apiParams.configurationType = queryParams.configurationType;
    }
    if (queryParams.notificationTypeStr) {
      apiParams.notificationType = queryParams.notificationTypeStr;
    }
    if (queryParams.isActive !== null && queryParams.isActive !== undefined) {
      apiParams.isActive = queryParams.isActive;
    }
    if (queryParams.fromDate && queryParams.toDate) {
      apiParams.fromDate = queryParams.fromDate;
      apiParams.toDate = queryParams.toDate;
    }

    // Add sorting
    if (queryParams.sortField && queryParams.sortOrder) {
      apiParams.sortBy = queryParams.sortField;
      apiParams.sortOrder = queryParams.sortOrder === 1 ? 'ASC' : 'DESC';
    }

    return apiParams;
  }
}
