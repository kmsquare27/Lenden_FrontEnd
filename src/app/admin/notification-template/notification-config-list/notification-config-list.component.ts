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
    exportable: true, // This will be overridden by headerButtons
    selectable: false,
    scrollable: true,
    scrollHeight: 'flex',
    showCurrentPageReport: true,
    filters: [],
    tableStyle: { 'min-width': '50rem' },
    headerButtons: [], // New property
  };

  tableData: any[] = [];
  totalRecords: number = 0;
  loading: boolean = false;
  filterModel: TableFilter = {
    pageNumber: 0,
    pageSize: 10,
  };

  private apiResponse = [
    {
      type: 'Customer',
      groupName: 'Add Money',
      configurationType: 'Transactional',
      notificationType: ['Push'],
      lastConfigure: '2025-12-12T10:30:00',
      action: { edit: true, view: true },
    },
    {
      type: 'Distributor',
      groupName: 'Send Money',
      configurationType: 'Promotional',
      notificationType: ['Push', 'SMS'],
      lastConfigure: '2025-12-12T10:30:00',
      action: { edit: true, view: true },
    },
    {
      type: 'DSR, Distributor',
      groupName: 'Transfer',
      configurationType: 'Transactional',
      notificationType: ['Notification'],
      lastConfigure: '2025-12-12T10:30:00',
      action: { edit: true, view: true },
    },
    {
      type: 'Agent',
      groupName: 'Transfer',
      configurationType: 'Transactional',
      notificationType: ['Push'],
      lastConfigure: '2025-12-12T10:30:00',
      action: { edit: true, view: true },
    },
  ];

  constructor(
    private tableService: DyanmicTableService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.loadData({ first: 0, rows: 10 }); // Initial load
  }

  private initializeTableConfig(): void {
    this.tableConfig.columns = [
      {
        field: 'type',
        header: 'Type',
        type: 'text',
        sortable: true,
        filterable: true,
        filterType: 'text',
        width: '15%',
      },
      {
        field: 'groupName',
        header: 'Group Name',
        type: 'text',
        sortable: true,
        filterable: true,
        filterType: 'text',
        width: '15%',
      },
      {
        field: 'configurationType',
        header: 'Configuration Type',
        type: 'text',
        sortable: true,
        filterable: true,
        filterType: 'dropdown',
        filterOptions: [
          { label: 'Transactional', value: 'Transactional' },
          { label: 'Promotional', value: 'Promotional' },
        ],
        width: '20%',
      },
      {
        field: 'notificationType',
        header: 'Notification Type',
        type: 'text',
        sortable: false,
        filterable: true,
        filterType: 'dropdown',
        filterOptions: [
          { label: 'Push', value: 'Push' },
          { label: 'SMS', value: 'SMS' },
          { label: 'Notification', value: 'Notification' },
        ],
        width: '20%',
        pipe: 'join',
        pipeArgs: [', '],
      },
      {
        field: 'lastConfigure',
        header: 'Last Configured',
        type: 'date',
        sortable: true,
        filterable: true,
        filterType: 'dateRange',
        width: '20%',
      },
    ];

    this.tableConfig.actions = [
      {
        icon: 'pi pi-eye',
        tooltip: 'View Details',
        styleClass: 'p-button-rounded p-button-info p-button-text',
        routerLink: (rowData: any) => [
          '/notification-config',
          rowData.type,
          'view',
        ],
        visible: (rowData: any) => rowData.action.view,
        disabled: (rowData: any) => false,
      },
      {
        icon: 'pi pi-pencil',
        tooltip: 'Edit Configuration',
        styleClass: 'p-button-rounded p-button-warning p-button-text',
        routerLink: (rowData: any) => [
          '/notification-config',
          rowData.type,
          'edit',
        ],
        visible: (rowData: any) => rowData.action.edit,
        disabled: (rowData: any) => false,
      },
    ];

    this.tableConfig.filters = [
      {
        field: 'type',
        type: 'text',
        label: 'Type',
        placeholder: 'Enter Type',
        gridClass: 'col-6',
      },
      {
        field: 'groupName',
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
          { label: 'Transactional', value: 'Transactional' },
          { label: 'Promotional', value: 'Promotional' },
        ],
        gridClass: 'col-6',
      },
      {
        field: 'notificationType',
        type: 'dropdown',
        label: 'Notification Type',
        placeholder: 'Select Notification Type',
        options: [
          { label: 'Push', value: 'Push' },
          { label: 'SMS', value: 'SMS' },
          { label: 'Notification', value: 'Notification' },
        ],
        gridClass: 'col-6',
      },
      {
        field: 'lastConfigure',
        type: 'dateRange',
        label: 'Last Configured',
        gridClass: 'col-12',
      },
    ];

    // Configure header buttons
    this.tableConfig.headerButtons = [
      {
        type: 'create',
        label: 'New Config',
        icon: 'pi pi-plus-circle',
        visible: true,
        backgroundColor: '#e83e8c', // Pink create button
        borderColor: '#e83e8c',
        textColor: '#ffffff',
        callback: () => {
          // Custom create logic
          console.log('Custom create action');
        },
      },

      {
        type: 'filter',
        label: 'Filter',
        icon: 'pi pi-filter',
        visible: true,
        backgroundColor: 'transparent',
        borderColor: '#007bff',
        textColor: '#007bff',
        // Filter functionality is handled automatically by the component
      },
    ];
  }

  // Handle header button clicks
  handleHeaderButtonClick(event: {
    buttonType: string;
    button: HeaderButton;
  }): void {
    console.log('Header button clicked:', event.buttonType, event.button);

    switch (event.buttonType) {
      case 'create':
        console.log('Custom create logic here');
        // Additional create logic if needed
        break;
      case 'export':
        console.log('Custom export logic here');
        // Additional export logic if needed
        break;
      case 'filter':
        console.log('Filter button clicked');
        break;
    }
  }

  loadData(event: LazyLoadEvent): void {
    this.loading = true;
    const queryParams = this.tableService.getPaginationQuery(
      event,
      this.filterModel
    );

    // Simulate API call
    setTimeout(() => {
      // Apply filters (simplified for demo)
      let filteredData = [...this.apiResponse];

      if (queryParams['type']) {
        filteredData = filteredData.filter((item) =>
          item.type.toLowerCase().includes(queryParams['type'].toLowerCase())
        );
      }
      if (queryParams['groupName']) {
        filteredData = filteredData.filter((item) =>
          item.groupName
            .toLowerCase()
            .includes(queryParams['groupName'].toLowerCase())
        );
      }
      if (queryParams['configurationType']) {
        filteredData = filteredData.filter(
          (item) => item.configurationType === queryParams['configurationType']
        );
      }
      if (queryParams['notificationType']) {
        filteredData = filteredData.filter((item) =>
          item.notificationType.includes(queryParams['notificationType'])
        );
      }
      if (queryParams['fromDate'] && queryParams['toDate']) {
        const fromDate = new Date(queryParams['fromDate']);
        const toDate = new Date(queryParams['toDate']);
        filteredData = filteredData.filter((item) => {
          const lastConfigure = new Date(item.lastConfigure);
          return lastConfigure >= fromDate && lastConfigure <= toDate;
        });
      }

      // Apply sorting
      if (queryParams.sortField && queryParams.sortOrder) {
        filteredData.sort((a, b) => {
          const valueA = this.tableService.getFieldValue(
            a,
            queryParams.sortField!
          );
          const valueB = this.tableService.getFieldValue(
            b,
            queryParams.sortField!
          );
          return queryParams.sortOrder === 1
            ? valueA > valueB
              ? 1
              : -1
            : valueA < valueB
            ? 1
            : -1;
        });
      }

      // Apply pagination
      const start = queryParams.pageNumber! * queryParams.pageSize!;
      const end = start + queryParams.pageSize!;
      this.tableData = filteredData.slice(start, end);
      this.totalRecords = filteredData.length;
      this.loading = false;
    }, 500); // Simulate network delay
  }

  handleFilter(filters: TableFilter): void {
    this.filterModel = { ...filters };
    this.loadData({ first: 0, rows: this.filterModel.pageSize || 10 });
  }

  handleExport(): void {
    console.log('Exporting data...');
    // Additional export logic if needed
  }

  handleRowSelect(rowData: any): void {
    console.log('Row selected:', rowData);
  }

  handleActionClick(event: { action: any; rowData: any }): void {
    console.log('Action clicked:', event.action.tooltip, event.rowData);
  }
}
