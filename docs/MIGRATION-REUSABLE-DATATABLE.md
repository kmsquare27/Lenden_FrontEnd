# Migration Guide: Reusable Data Table, Advanced Filters, Dialogs & Best Practices

**Date:** November 17, 2025  
**Author:** GitHub Copilot  
**Version:** 2.0 - Updated with complete patterns and examples

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Migration Checklist](#migration-checklist)
3. [Reusable Data Table Integration](#reusable-data-table-integration)
4. [Advanced Filter Integration](#advanced-filter-integration)
5. [Dialog Integration](#dialog-integration)
6. [Memory Leak Prevention](#memory-leak-prevention)
7. [Complete Example Implementation](#complete-example-implementation)
8. [Troubleshooting](#troubleshooting)

---

## Overview

This guide provides complete patterns for migrating admin dashboard pages to use:

- **Reusable Data Table Component** with lazy loading, sorting, filtering, pagination
- **Advanced Filter Component** with multiple field types and date formatting
- **Dynamic Dialog Service** for details, remarks, and confirmation dialogs
- **Memory leak prevention** with proper subscription management

**Reference Implementations:**

- ✅ `journal-list.component.ts/html` - Complete implementation with filters
- ✅ `maker-checker-request-list.component.ts/html` - Complete with dialogs and actions

---

## Migration Checklist

### Pre-Migration

- [ ] Review current component structure
- [ ] Identify data source (API endpoint, query model)
- [ ] List all columns and their data types
- [ ] Identify actions (view, edit, approve, reject, etc.)
- [ ] Document filter requirements
- [ ] Check for dialog usage

### During Migration

- [ ] Update component to implement `OnInit, OnDestroy`
- [ ] Add `$unsubscribe` Subject for subscription management
- [ ] Configure table using `DataTableConfig`
- [ ] Set up advanced filters with `AdvancedFilterField[]`
- [ ] Implement unified `handleTableEvent()` method
- [ ] Replace legacy dialog calls with `DynamicDialogService`
- [ ] Update template to use reusable components

### Post-Migration

- [ ] Test lazy loading and pagination
- [ ] Test all filters with edge cases
- [ ] Verify dialog rendering and actions
- [ ] Check for memory leaks in DevTools
- [ ] Verify error handling
- [ ] Test responsive behavior

---

## Reusable Data Table Integration

### 1. Component Setup

```typescript
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';

@Component({
  selector: 'app-your-list',
  templateUrl: './your-list.component.html',
  styleUrls: ['./your-list.component.scss'],
  standalone: false,
})
export class YourListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  // Table configuration
  tableConfig!: DataTableConfig;

  // Data
  dataList: any[] = [];
  totalSize = 0;
  loading = false;

  // Filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  // Query model
  queryModel: YourFilterModel = new YourFilterModel(0, 10);

  // Memory leak prevention
  private $unsubscribe = new Subject<void>();

  constructor(
    private yourService: YourService,
    private alertService: AlertService,
    private commonService: CommonService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.loadData();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }
}
```

### 2. Table Configuration

```typescript
private initializeTableConfig(): void {
  this.tableConfig = {
    tableId: 'your-table-id', // Unique ID for state persistence

    // Column definitions
    columns: [
      {
        field: 'rowIndex',
        header: 'SL',
        width: '80px',
        filterable: false,
      },
      {
        field: 'id',
        header: 'ID',
        minWidth: '120px',
        copyable: true, // Enable copy to clipboard
        filterable: false,
      },
      {
        field: 'name',
        header: 'Name',
        minWidth: '200px',
        truncate: true, // Enable truncation
        truncateLength: 30,
        tooltipPosition: 'top',
      },
      {
        field: 'status',
        header: 'Status',
        width: '120px',
        dataType: 'badge',
        badgeSeverityMap: {
          'Active': 'success',
          'Inactive': 'danger',
          'Pending': 'warning',
        },
      },
      {
        field: 'createdDate',
        header: 'Created Date',
        minWidth: '180px',
        dataType: 'date',
        dateDisplayMode: 'date-time', // or 'date', 'time'
        filterable: false,
      },
      {
        field: 'amount',
        header: 'Amount',
        width: '150px',
        dataType: 'currency',
        currencyCode: 'BDT',
      },
      {
        field: 'remarks',
        header: 'Remarks',
        minWidth: '220px',
        dataType: 'long-text',
        remarksShowEllipsis: true,
        remarksThreshold: 50,
        remarksButtonConfig: { severity: 'info' },
      },
    ],

    // Actions configuration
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
        severity: 'primary',
        variant: 'text',
        showLabel: false,
        visible: (rowData) => rowData.canEdit, // Conditional visibility
      },
      {
        id: 'delete',
        label: 'Delete',
        icon: 'pi pi-trash',
        severity: 'danger',
        variant: 'text',
        showLabel: false,
        disabled: (rowData) => rowData.hasChildren, // Conditional disabled
      },
    ],

    // Features
    features: {
      pagination: true,
      export: true,
      filter: true,
      create: true,
      rowHover: true,
      clickableRows: true,
    },

    // Lazy loading
    lazy: true,

    // Card wrapper
    card: {
      enabled: true,
      title: 'Your List Title',
    },

    // Data key for tracking
    dataKey: 'id',

    // Empty state message
    emptyMessage: 'No records found.',
  };
}
```

### 3. Data Loading with Subscription Management

```typescript
protected loadData(): void {
  this.loading = true;

  this.yourService.getData(this.queryModel)
    .pipe(takeUntil(this.$unsubscribe)) // Prevent memory leak
    .subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;

          // Transform data - add row index and computed fields
          this.dataList = res.data.data.map((item: any, index: number) => ({
            ...item,
            rowIndex: (this.queryModel.pageNumber * this.queryModel.pageSize) + index + 1,
            // Add computed fields here
          }));
        } else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
        }
        this.loading = false;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
        this.loading = false;
      },
    });
}
```

### 4. Unified Event Handler

```typescript
handleTableEvent(event: DataTableEvent): void {
  switch (event.type) {
    case 'lazyLoad':
      const lazyEvent = event.event as DataTableLazyLoadEvent;
      this.queryModel = {
        ...this.commonService.getPaginationQuery(lazyEvent as any, this.queryModel),
      };
      this.loadData();
      break;

    case 'create':
      this.router.navigate(['/admin/your-module/create']);
      break;

    case 'filter':
      this.toggleAdvancedFilter(event.event);
      break;

    case 'export':
      this.openExportDialog();
      break;

    case 'action':
      this.handleAction(event.action!, event.data);
      break;

    case 'rowClick':
      this.showDetails(event.data);
      break;

    case 'filterRemove':
      if (event.filterKey) {
        this.appliedFilters = this.appliedFilters.filter(f => f.key !== event.filterKey);
        // Clear corresponding query model property
        this.clearFilterFromQuery(event.filterKey);
        this.queryModel.pageNumber = 0;
        this.loadData();
      }
      break;

    case 'clearFilters':
      this.appliedFilters = [];
      this.queryModel = new YourFilterModel(0, 10);
      this.loadData();
      break;
  }
}

private clearFilterFromQuery(key: string): void {
  switch (key) {
    case 'status':
      this.queryModel.status = null;
      break;
    case 'name':
      this.queryModel.name = null;
      break;
    // Add more cases as needed
  }
}
```

### 5. Template

```html
<!-- Reusable Data Table -->
<app-reusable-data-table
  [config]="tableConfig"
  [data]="dataList"
  [totalRecords]="totalSize"
  [loading]="loading"
  [appliedFilters]="appliedFilters"
  (tableEvent)="handleTableEvent($event)"
>
</app-reusable-data-table>
```

---

## Advanced Filter Integration

### 1. Filter Configuration

```typescript
toggleAdvancedFilter(event: any): void {
  if (this.advancedFilterFields.length === 0) {
    this.advancedFilterFields = [
      // Text input
      {
        key: 'name',
        label: 'Name',
        type: 'text',
        placeholder: 'Enter name',
      },

      // Number input
      {
        key: 'amount',
        label: 'Amount',
        type: 'number',
        placeholder: 'Enter amount',
      },

      // Boolean switch
      {
        key: 'isActive',
        label: 'Is Active',
        type: 'boolean',
      },

      // Single select
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: [
          { label: 'Active', value: 'ACTIVE' },
          { label: 'Inactive', value: 'INACTIVE' },
          { label: 'Pending', value: 'PENDING' },
        ],
      },

      // Multi-select
      {
        key: 'categories',
        label: 'Categories',
        type: 'multiselect',
        options: this.categoryList.map(cat => ({
          label: cat.name,
          value: cat.id
        })),
      },

      // Single date
      {
        key: 'createdDate',
        label: 'Created Date',
        type: 'date',
        dateFormat: 'YYYY-MM-DD', // or 'ISO'
      },

      // Date range
      {
        key: 'dateRange',
        label: 'Date Range',
        type: 'dateRange',
        rangeKeys: {
          from: 'fromDate',
          to: 'toDate',
        },
        dateFormat: 'YYYY-MM-DD',
      },

      // Number range
      {
        key: 'amountRange',
        label: 'Amount Range',
        type: 'rangeNumber',
        numberRangeKeys: {
          min: 'minAmount',
          max: 'maxAmount',
        },
      },
    ];

    // Set initial values from query model
    this.initialFilterValues = {
      name: this.queryModel.name || null,
      status: this.queryModel.status || null,
      createdDate: this.queryModel.createdDate ? new Date(this.queryModel.createdDate) : null,
      // Set other initial values
    };
  }

  this.advancedFilter?.toggle(event);
}
```

### 2. Filter Apply Handler

```typescript
onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
  const f = event.filters;

  // Update query model
  this.queryModel.name = f['name'] ?? null;
  this.queryModel.status = f['status'] ?? null;
  this.queryModel.amount = f['amount'] ?? null;
  this.queryModel.fromDate = f['fromDate'] ?? null;
  this.queryModel.toDate = f['toDate'] ?? null;
  this.queryModel.minAmount = f['minAmount'] ?? null;
  this.queryModel.maxAmount = f['maxAmount'] ?? null;
  this.queryModel.pageNumber = 0; // Reset to first page

  // Build applied filters for display
  this.appliedFilters = [];

  if (f['name']) {
    this.appliedFilters.push({
      key: 'name',
      label: 'Name',
      value: f['name'],
    });
  }

  if (f['status']) {
    // For select fields, show label instead of value
    const statusOption = this.advancedFilterFields
      .find(field => field.key === 'status')
      ?.options?.find(opt => opt.value === f['status']);

    this.appliedFilters.push({
      key: 'status',
      label: 'Status',
      value: statusOption?.label || f['status'],
    });
  }

  if (f['fromDate']) {
    this.appliedFilters.push({
      key: 'fromDate',
      label: 'From Date',
      value: f['fromDate'], // Date object will be formatted by table
    });
  }

  if (f['toDate']) {
    this.appliedFilters.push({
      key: 'toDate',
      label: 'To Date',
      value: f['toDate'],
    });
  }

  // Load data with new filters
  this.loadData();
}
```

### 3. Filter Reset Handler

```typescript
onAdvancedFilterReset(): void {
  this.queryModel = new YourFilterModel(0, 10);
  this.appliedFilters = [];
  this.loadData();
}
```

### 4. Filter Template

```html
<!-- Advanced Filter Popover -->
<app-advanced-filter
  #advancedFilter
  [title]="'Filter Your List'"
  [fields]="advancedFilterFields"
  [initialValues]="initialFilterValues"
  [dateFormat]="'YYYY-MM-DD'"
  (apply)="onAdvancedFilterApply($event)"
  (reset)="onAdvancedFilterReset()"
></app-advanced-filter>
```

---

## Dialog Integration

### 1. Service Injection

```typescript
import { DynamicDialogService } from 'src/app/shared/services/dynamic-dialog.service';
import { ConfirmationService } from 'primeng/api';

constructor(
  private dialogService: DynamicDialogService,
  private confirmationService: ConfirmationService,
  // ... other services
) {}
```

### 2. Details Dialog

```typescript
showDetails(rowData: any): void {
  const isMobile = window.innerWidth <= 768;

  const ref = this.dialogService.open(YourDetailsComponent, {
    data: rowData,
    header: `Details - ${rowData.name}`,
    width: isMobile ? '95%' : '50%',
    maximizable: true,
  });

  // Optional: Handle dialog close
  ref.onClose
    .pipe(takeUntil(this.$unsubscribe))
    .subscribe((result: any) => {
      if (result?.refreshData) {
        this.loadData();
      }
    });
}
```

### 3. Confirmation Dialog for Actions

```typescript
handleAction(actionId: string, rowData: any): void {
  if (actionId === 'approve' || actionId === 'reject') {
    const action = actionId === 'approve' ? 'Approve' : 'Reject';

    this.confirmationService.confirm({
      message: `Are you sure you want to ${action.toLowerCase()} this request?`,
      header: `${action} Confirmation`,
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass:
        actionId === 'approve' ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      rejectButtonStyleClass:
        actionId === 'approve' ? 'confirm-dialog__reject' : 'confirm-dialog__accept',
      accept: () => {
        this.performAction(actionId, rowData);
      },
      reject: () => {
        this.alertService.showWarningMessage('Action cancelled');
      },
    });
  } else if (actionId === 'details') {
    this.showDetails(rowData);
  } else if (actionId === 'delete') {
    this.confirmDelete(rowData);
  }
}

private performAction(actionId: string, rowData: any): void {
  const statusCode = actionId === 'approve' ? 1 : 0;

  this.yourService.updateStatus(rowData.id, statusCode)
    .pipe(takeUntil(this.$unsubscribe))
    .subscribe({
      next: (res) => {
        this.alertService.showCommonAlertMessage(
          res.body.responseMessage,
          res.body.responseCode
        );
        this.loadData(); // Refresh table
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
}
```

### 4. Dialog Component (Details/Remarks)

```typescript
import { Component, OnInit } from '@angular/core';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-your-details',
  templateUrl: './your-details.component.html',
  styleUrls: ['./your-details.component.scss'],
  standalone: false,
})
export class YourDetailsComponent implements OnInit {
  data: any;

  constructor(
    public dialogRef: DynamicDialogRef,
    public dialogConfig: DynamicDialogConfig
  ) {}

  ngOnInit(): void {
    this.data = this.dialogConfig.data;
  }

  close(result?: any): void {
    this.dialogRef.close(result);
  }
}
```

---

## Memory Leak Prevention

### 1. Component Lifecycle

```typescript
export class YourComponent implements OnInit, OnDestroy {
  // Subject for subscription management
  private $unsubscribe = new Subject<void>();

  ngOnInit(): void {
    // Initialize component
  }

  ngOnDestroy(): void {
    // Complete all subscriptions
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }
}
```

### 2. HTTP Subscriptions

```typescript
// ✅ CORRECT - Using takeUntil
this.yourService
  .getData()
  .pipe(takeUntil(this.$unsubscribe))
  .subscribe({
    next: (data) => {
      /* handle data */
    },
    error: (err) => {
      /* handle error */
    },
  });

// ❌ INCORRECT - No unsubscribe
this.yourService.getData().subscribe((data) => {
  // This will continue even after component is destroyed
});
```

### 3. Multiple Subscriptions

```typescript
// Use forkJoin with takeUntil for parallel requests
forkJoin({
  users: this.userService.getUsers(),
  roles: this.roleService.getRoles(),
  permissions: this.permissionService.getPermissions(),
})
  .pipe(takeUntil(this.$unsubscribe))
  .subscribe({
    next: (result) => {
      this.users = result.users;
      this.roles = result.roles;
      this.permissions = result.permissions;
    },
    error: (err) => {
      this.alertService.showErrorMessage(err);
    },
  });
```

### 4. Dialog Subscriptions

```typescript
// Dialog close subscription
const ref = this.dialogService.open(DetailsComponent, { data });

ref.onClose.pipe(takeUntil(this.$unsubscribe)).subscribe((result: any) => {
  if (result) {
    this.loadData();
  }
});
```

### 5. Timer/Interval Subscriptions

```typescript
// ✅ CORRECT
this.intervalSubscription = interval(5000)
  .pipe(takeUntil(this.$unsubscribe))
  .subscribe(() => {
    this.refreshData();
  });

// Also can use timer for delayed execution
timer(3000)
  .pipe(takeUntil(this.$unsubscribe))
  .subscribe(() => {
    this.performAction();
  });
```

---

## Complete Example Implementation

### TypeScript Component

```typescript
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil, forkJoin, catchError, of } from 'rxjs';
import { ConfirmationService } from 'primeng/api';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DynamicDialogService } from 'src/app/shared/services/dynamic-dialog.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { YourService } from './your.service';
import { YourFilter } from './your.model';
import { YourDetailsComponent } from './your-details/your-details.component';

@Component({
  selector: 'app-your-list',
  templateUrl: './your-list.component.html',
  styleUrls: ['./your-list.component.scss'],
  standalone: false,
})
export class YourListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  // Table configuration
  tableConfig!: DataTableConfig;

  // Data
  dataList: any[] = [];
  totalSize = 0;
  loading = false;

  // Filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  // Dropdown data
  statusList: any[] = [];
  categoryList: any[] = [];

  // Query model
  queryModel: YourFilter = new YourFilter(0, 10);

  // Memory leak prevention
  private $unsubscribe = new Subject<void>();

  constructor(
    public router: Router,
    private yourService: YourService,
    private alertService: AlertService,
    private commonService: CommonService,
    private dialogService: DynamicDialogService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.loadDropdowns();
    this.loadData();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'your-table',
      columns: [
        { field: 'rowIndex', header: 'SL', width: '80px', filterable: false },
        { field: 'id', header: 'ID', minWidth: '120px', copyable: true },
        { field: 'name', header: 'Name', minWidth: '200px', truncate: true, truncateLength: 30 },
        {
          field: 'status',
          header: 'Status',
          width: '120px',
          dataType: 'badge',
          badgeSeverityMap: { Active: 'success', Inactive: 'danger' },
        },
        {
          field: 'createdDate',
          header: 'Created Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
        },
      ],
      actions: [
        { id: 'view', label: 'View', icon: 'pi pi-eye', severity: 'secondary', variant: 'text' },
        { id: 'edit', label: 'Edit', icon: 'pi pi-pencil', severity: 'primary', variant: 'text' },
      ],
      features: {
        pagination: true,
        export: true,
        filter: true,
        create: true,
        rowHover: true,
        clickableRows: true,
      },
      lazy: true,
      card: { enabled: true, title: 'Your List' },
      dataKey: 'id',
    };
  }

  private loadDropdowns(): void {
    forkJoin({
      status: this.yourService.getStatusList().pipe(
        catchError(() => of({ data: [] })),
        takeUntil(this.$unsubscribe)
      ),
      categories: this.yourService.getCategoryList().pipe(
        catchError(() => of({ data: [] })),
        takeUntil(this.$unsubscribe)
      ),
    }).subscribe((res: any) => {
      this.statusList = res.status.data || [];
      this.categoryList = res.categories.data || [];
    });
  }

  protected loadData(): void {
    this.loading = true;

    this.yourService
      .getData(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === 'S100000') {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;

            this.dataList = res.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            }));
          } else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          }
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
      case 'lazyLoad':
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        this.queryModel = {
          ...this.commonService.getPaginationQuery(lazyEvent as any, this.queryModel),
        };
        this.loadData();
        break;

      case 'create':
        this.router.navigate(['/admin/your-module/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'export':
        this.exportData();
        break;

      case 'action':
        this.handleAction(event.action!, event.data);
        break;

      case 'rowClick':
        this.showDetails(event.data);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.appliedFilters = this.appliedFilters.filter((f) => f.key !== event.filterKey);
          this.clearFilterFromQuery(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.loadData();
        }
        break;

      case 'clearFilters':
        this.appliedFilters = [];
        this.queryModel = new YourFilter(0, 10);
        this.loadData();
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        { key: 'name', label: 'Name', type: 'text', placeholder: 'Enter name' },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: this.statusList.map((s) => ({ label: s.name, value: s.id })),
        },
        { key: 'fromDate', label: 'From Date', type: 'date' },
        { key: 'toDate', label: 'To Date', type: 'date' },
      ];

      this.initialFilterValues = {
        name: this.queryModel.name || null,
        status: this.queryModel.status || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;

    this.queryModel.name = f['name'] ?? null;
    this.queryModel.status = f['status'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;

    // Build applied filters
    this.appliedFilters = [];
    if (f['name']) {
      this.appliedFilters.push({ key: 'name', label: 'Name', value: f['name'] });
    }
    if (f['status']) {
      const statusItem = this.statusList.find((s) => s.id === f['status']);
      this.appliedFilters.push({
        key: 'status',
        label: 'Status',
        value: statusItem?.name || f['status'],
      });
    }
    if (f['fromDate']) {
      this.appliedFilters.push({ key: 'fromDate', label: 'From Date', value: f['fromDate'] });
    }
    if (f['toDate']) {
      this.appliedFilters.push({ key: 'toDate', label: 'To Date', value: f['toDate'] });
    }

    this.loadData();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new YourFilter(0, 10);
    this.appliedFilters = [];
    this.loadData();
  }

  private clearFilterFromQuery(key: string): void {
    switch (key) {
      case 'name':
        this.queryModel.name = null;
        break;
      case 'status':
        this.queryModel.status = null;
        break;
      case 'fromDate':
        this.queryModel.fromDate = null;
        break;
      case 'toDate':
        this.queryModel.toDate = null;
        break;
    }
  }

  handleAction(actionId: string, rowData: any): void {
    if (actionId === 'view') {
      this.showDetails(rowData);
    } else if (actionId === 'edit') {
      this.router.navigate(['/admin/your-module/edit', rowData.id]);
    }
  }

  showDetails(rowData: any): void {
    const isMobile = window.innerWidth <= 768;

    const ref = this.dialogService.open(YourDetailsComponent, {
      data: rowData,
      header: `Details - ${rowData.name}`,
      width: isMobile ? '95%' : '50%',
      maximizable: true,
    });

    ref.onClose.pipe(takeUntil(this.$unsubscribe)).subscribe((result: any) => {
      if (result?.refreshData) {
        this.loadData();
      }
    });
  }

  exportData(): void {
    // Implementation for export
  }
}
```

### HTML Template

```html
<!-- Reusable Data Table -->
<app-reusable-data-table
  [config]="tableConfig"
  [data]="dataList"
  [totalRecords]="totalSize"
  [loading]="loading"
  [appliedFilters]="appliedFilters"
  (tableEvent)="handleTableEvent($event)"
>
</app-reusable-data-table>

<!-- Advanced Filter Popover -->
<app-advanced-filter
  #advancedFilter
  [title]="'Filter Your List'"
  [fields]="advancedFilterFields"
  [initialValues]="initialFilterValues"
  [dateFormat]="'YYYY-MM-DD'"
  (apply)="onAdvancedFilterApply($event)"
  (reset)="onAdvancedFilterReset()"
></app-advanced-filter>
```

---

## Troubleshooting

### Issue: Pagination stays on page 2 after filtering

**Solution:** The reusable-data-table automatically resets pagination when filters are detected. Ensure you're passing filters correctly.

### Issue: Filter chips not showing

**Solution:** Build the `appliedFilters` array in `onAdvancedFilterApply()` and pass it to the table via `[appliedFilters]` input.

### Issue: Dialog content not rendering

**Solution:**

1. Ensure `<p-dynamicDialog />` is in `app.component.html`
2. Add `DynamicDialogModule` to `app.module.ts` imports
3. Provide `DialogService`, `DynamicDialogConfig`, `DynamicDialogRef` in `app.module.ts`

### Issue: Memory leaks detected

**Solution:**

1. Implement `OnDestroy` interface
2. Add `private $unsubscribe = new Subject<void>()`
3. Use `.pipe(takeUntil(this.$unsubscribe))` on all subscriptions
4. Call `this.$unsubscribe.next()` and `complete()` in `ngOnDestroy()`

### Issue: Date filters not working

**Solution:** Ensure `dateFormat` is set correctly in advanced filter config. Use 'YYYY-MM-DD' for backend compatibility or 'ISO' for ISO 8601.

### Issue: Action buttons not showing

**Solution:** Check if `config.actions` is defined and action visibility/disabled conditions are correct.

---

## Migration Rollout Plan

1. ✅ **Phase 1:** Journal List (Complete)
2. ✅ **Phase 2:** Maker-Checker Request List (Complete)
3. **Phase 3:** Customer Management modules
4. **Phase 4:** Merchant Management modules
5. **Phase 5:** Transaction Management modules
6. **Phase 6:** Report modules
7. **Phase 7:** Configuration modules

---

**Status:** Complete migration guide with all patterns and best practices documented. Ready for rollout to remaining modules.
