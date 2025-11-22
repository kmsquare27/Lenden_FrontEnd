# List Component Migration Guide

**Version**: 1.1  
**Date**: November 22, 2025  
**Angular**: 19  
**PrimeNG**: 19  
**Author**: AI Assistant

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture Patterns](#architecture-patterns)
3. [Migration Checklist](#migration-checklist)
4. [Step-by-Step Migration](#step-by-step-migration)
5. [Component Lifecycle](#component-lifecycle)
6. [Memory Management](#memory-management)
7. [Data Table Configuration](#data-table-configuration)
8. [Advanced Filter Integration](#advanced-filter-integration)
9. [Export Functionality](#export-functionality)
10. [Common Patterns](#common-patterns)
11. [Before & After Examples](#before--after-examples)
12. [Troubleshooting](#troubleshooting)
13. [Schema Reference & Legacy Pitfalls](#schema-reference--legacy-pitfalls)

---

## Overview

This guide provides a comprehensive approach to migrating list components from legacy patterns to modern Angular 19 + PrimeNG v19 architecture with proper memory management, reusable components, and best practices.

### Key Objectives

- ✅ **Memory Leak Prevention**: Proper subscription management with `takeUntil`
- ✅ **Modern UI Components**: PrimeNG v19 + Tailwind CSS
- ✅ **Reusable Components**: Use `app-reusable-data-table` and `app-advanced-filter`
- ✅ **Type Safety**: Proper TypeScript interfaces and models
- ✅ **Performance**: Lazy loading, virtual scrolling, optimized rendering
- ✅ **Maintainability**: Clean code, separation of concerns, consistent patterns

---

## Schema Reference & Legacy Pitfalls

This section codifies the **authoritative schema** for the reusable data table & advanced filter integration and lists all deprecated/legacy patterns that MUST NOT reappear. Use it for quick audits before committing list components.

### 1. Authoritative Interfaces (Excerpt)

```typescript
// data-table-config.model.ts (canonical excerpt)
export interface DataTableConfig {
  tableId: string;
  columns: DataTableColumn[];
  features?: {
    create?: boolean;
    filter?: boolean;
    export?: boolean;
    rowHover?: boolean;
    frozenActionColumn?: boolean;
    alignFrozenActionColumn?: 'left' | 'right';
    showFilterChips?: boolean; // auto-enabled when filter true unless set explicitly
  };
  actions?: DataTableAction[]; // ALWAYS an array, never a route object
  dataKey?: string; // primary key
  lazy?: boolean; // enable lazy events
  emptyMessage?: string;
  card?: { enabled: boolean; title?: string };
}

export interface DataTableColumn {
  field: string;
  header: string;
  width?: string;
  minWidth?: string;
  dataType?: 'text' | 'long-text' | 'number' | 'currency' | 'date' | 'boolean' | 'badge' | 'status' | 'custom';
  filterable?: boolean;
  bodyClass?: string; // alignment & styling (e.g. 'text-right')
  truncate?: boolean;
  truncateLength?: number;
  copyable?: boolean;
  badgeSeverityMap?: Record<string | number | boolean, string>; // for badge/status types
  badgeRounded?: boolean;
  dateDisplayMode?: 'date-only' | 'date-time';
  remarksButtonConfig?: { severity?: string };
  remarksButtonLabel?: string;
  remarksShowEllipsis?: boolean;
  remarksThreshold?: number;
}

export interface DataTableAction {
  id: string; // emitted in DataTableEvent.action
  label: string;
  icon?: string;
  severity?: string; // Prime severity token
  variant?: 'text' | 'outlined' | 'contained';
  showLabel?: boolean;
  visible?: (row: any) => boolean; // conditional visibility
}

// Unified event contract
export interface DataTableEvent {
  type: 'lazyLoad' | 'create' | 'filter' | 'export' | 'action' | 'filterRemove' | 'clearFilters';
  event?: any; // original PrimeNG lazy event or DOM event
  action?: string; // id from DataTableAction when type === 'action'
  data?: any; // row data when action fired
  filterKey?: string; // key of filter being removed in filterRemove case
}
```

### 2. Advanced Filter Field Rules

```typescript
export interface AdvancedFilterField {
  key: string; // NEVER use 'name'
  label: string;
  type: 'text' | 'number' | 'boolean' | 'select' | 'multiselect' | 'date' | 'dateRange' | 'rangeNumber';
  placeholder?: string;
  options?: { label: string; value: any }[]; // select/multiselect
  rangeKeys?: { from: string; to: string }; // REQUIRED when type === 'dateRange'
  min?: number; // number/rangeNumber
  max?: number; // number/rangeNumber
}
```

DATE RANGE CHIP BEHAVIOR:

- Provide a single `key` for the picker (e.g. 'dateRange').
- `rangeKeys: { from: 'fromDate', to: 'toDate' }` ties the picker to query model properties.
- Chip is emitted under the `from` key (e.g. `fromDate`). Removing it clears BOTH properties.

### 3. Response Code Enum Path (Canonical)

```
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
```

Check success: `if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) { ... }`.

### 4. Data Transformation Pattern

ALWAYS map API results before assignment to table:

```typescript
this.items = res.data.data.map((item, index) => ({
  ...item,
  rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
  statusLabel: item.isActive ? 'Active' : 'Inactive',
  amountFormatted: this.commonService.formatNumberWithFourDecimals(item.amount),
}));
```

Do NOT put formatting logic directly in templates or rely on deprecated `customRender` functions.

### 5. Legacy vs Current Mapping Quick Reference

| Legacy / Wrong                                      | Current / Correct                                | Rationale                                         |
| --------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------- |
| `column.type`                                       | `column.dataType`                                | Unified enum for rendering behaviors              |
| `align: 'right'`                                    | `bodyClass: 'text-right'`                        | Styling belongs to CSS utility classes            |
| `customRender: fn`                                  | Pre-mapped formatted fields                      | Improves clarity & testability                    |
| Actions object `{ editRoute: ... }`                 | `actions: DataTableAction[]`                     | Standard event-driven action emission             |
| `event.lazyLoadEvent` / `event.originalEvent`       | `event.event`                                    | Single event property simplifies handling         |
| Filter field `name`                                 | Filter field `key`                               | Eliminates naming ambiguity; matches internal map |
| Manual chip arrays in parent                        | Automatic chips via `[enableAppliedFilterChips]` | Reduces boilerplate & sync bugs                   |
| Missing `rangeKeys` on dateRange                    | `rangeKeys: { from: 'fromDate', to: 'toDate' }`  | Enables correct chip collapse & removal           |
| Enum path `shared/enums/response-code.enum`         | `shared/Entity/response.enum`                    | Actual file location                              |
| Raw date manipulations (`toISOString().split('T')`) | `date-fns` helpers (`format`, `startOfDay`)      | Consistency & readability                         |

### 6. Mandatory Checks Before Merging a List Component

Run through these every time:

1. Columns use only supported keys (NO `align`, NO `type`, NO `customRender`).
2. Numeric alignment done via `bodyClass: 'text-right'` or appropriate Tailwind class.
3. Actions are an array; each `id` is handled in `handleTableEvent` case `'action'`.
4. `DataTableEvent` switch only uses `event.type` and unified `event.event`.
5. Advanced filter fields all use `key`; any `dateRange` includes `rangeKeys`.
6. Success responses checked against `ResponseCodeEnum.OPERATION_SUCCESSFUL`.
7. All derived display values created during data mapping (NOT inline in template).
8. Pagination reset on filter apply: `this.queryModel.pageNumber = 0`.
9. Clearing all filters relies on lazy load (do NOT duplicate API call).
10. No stray legacy imports (e.g., unused PrimeNG v15 overlay panels for filtering).

### 7. Common Anti-Patterns to Remove Immediately

- Using `appliedFilters` property + manual chip array manipulation.
- Calling `getList()` both in `clearFilters` AND again in subsequent lazy event.
- Inconsistent response code path (mixing old enums directory).
- Creating row index in template (`i + 1`) instead of mapped `rowIndex` field.
- Inline ternary formatting for amounts/dates instead of pre-mapped fields.
- Re-using outdated badge configuration key (`badgeConfig` instead of `badgeSeverityMap`).
- Attempting to freeze action column with custom CSS instead of feature flag.

### 8. Minimal Skeleton (Reference)

```typescript
tableConfig: DataTableConfig = {
  tableId: 'example-list',
  columns: [
    { field: 'rowIndex', header: 'SL', width: '70px', filterable: false },
    { field: 'name', header: 'Name', minWidth: '180px', filterable: false },
    { field: 'statusLabel', header: 'Status', width: '110px', dataType: 'badge', badgeSeverityMap: { Active: 'success', Inactive: 'danger' }, badgeRounded: true },
    { field: 'createdAt', header: 'Created', minWidth: '170px', dataType: 'date', dateDisplayMode: 'date-time' },
  ],
  features: { filter: true, showFilterChips: true, create: true, rowHover: true, frozenActionColumn: true, alignFrozenActionColumn: 'right' },
  actions: [ { id: 'edit', label: 'Edit', icon: 'pi pi-pencil', severity: 'secondary', variant: 'text', showLabel: false } ],
  dataKey: 'id',
  lazy: true,
  emptyMessage: 'No records found',
  card: { enabled: true, title: 'Example Items' },
};

advancedFilterFields: AdvancedFilterField[] = [
  { key: 'name', label: 'Name', type: 'text', placeholder: 'Enter name' },
  { key: 'status', label: 'Status', type: 'select', options: [ { label: 'Active', value: 'true' }, { label: 'Inactive', value: 'false' } ] },
  { key: 'dateRange', label: 'Created Range', type: 'dateRange', rangeKeys: { from: 'fromDate', to: 'toDate' } },
];

handleTableEvent(event: DataTableEvent) {
  switch (event.type) {
    case 'lazyLoad': {
      const lazy = event.event; // Prime lazy load event
      this.queryModel = { ...this.commonService.getPaginationQuery(lazy, this.queryModel) };
      this.loadItems();
      break;
    }
    case 'action':
      if (event.action === 'edit') this.router.navigate(['/admin/example/edit', event.data.id]);
      break;
    case 'filter':
      this.advancedFilter.toggle(event.event);
      break;
    case 'filterRemove':
      if (event.filterKey === 'fromDate') { this.queryModel.fromDate = null; this.queryModel.toDate = null; }
      else if (event.filterKey) { (this.queryModel as any)[event.filterKey] = null; }
      this.queryModel.pageNumber = 0;
      this.loadItems();
      this.advancedFilter.removeFilter(event.filterKey!);
      break;
    case 'clearFilters':
      this.queryModel = new ExampleFilterModel(0, this.queryModel.pageSize);
      this.advancedFilter.resetFilters();
      // Lazy load will fire next for single API call
      break;
    case 'create':
      this.router.navigate(['/admin/example/create']);
      break;
  }
}
```

### 9. Quick Self-Audit Script (Optional Idea)

Consider adding an ESLint/TS rule or schematic later that flags: `align:`, `customRender:`, `type:`, `appliedFilters`, missing `rangeKeys` on `dateRange`, wrong `ResponseCodeEnum` import path.

### 10. Why Mistakes Happened (Retrospective Summary)

Root causes identified during migration:

1. Inferred column schema from legacy components instead of referencing the central model file.
2. Mixed patterns from prior PrimeNG versions (direct template logic, overlay-driven filters) while implementing new abstraction.
3. Lack of an explicit “deprecated vs current” matrix early in the migration cycle.
4. Manual chip management habit persisted without documenting the automatic internal approach.
5. Enum path copy-paste from older modules predating directory restructuring.

Prevented now by: this section + consistent pre-commit review + mapped transformation strategy.

---

## Architecture Patterns

### 1. **Base Component Pattern** (Recommended for similar lists)

Used when you have multiple list variations (All, Pending, Approved, etc.) that share the same structure.

```typescript
// Base component with shared logic
export class DsrListBaseComponent implements OnInit, OnDestroy {
  @Input() config!: DsrListConfig;
  // ... shared properties and methods
}

// Specific implementation
export class AllDsrListComponent extends DsrListBaseComponent {
  constructor(/* ... */) {
    super(/* ... */);
    this.config = DSR_LIST_CONFIGS['all'];
  }
}
```

**Benefits**:

- DRY (Don't Repeat Yourself)
- Consistent behavior across variations
- Easy to maintain and test

### 2. **Standalone Component Pattern**

Used for unique list components that don't share structure with others.

```typescript
export class RoleListComponent implements OnInit, OnDestroy {
  // ... component-specific logic
}
```

**Benefits**:

- Simpler when no variants exist
- More explicit and easier to understand
- No inheritance complexity

### 3. **Date Formatting Standard**

All list components MUST use `date-fns` for any date manipulation or formatting.

| Requirement                  | Implementation                                                  |
| ---------------------------- | --------------------------------------------------------------- |
| Format simple date           | `format(date, 'yyyy-MM-dd')`                                    |
| Format date-time for display | `format(date, 'dd MMM yyyy, HH:mm')` (adjust pattern as needed) |
| Start of day (filter from)   | `startOfDay(date)`                                              |
| End of day (filter to)       | `endOfDay(date)`                                                |
| ISO date (date only)         | `formatISO(date, { representation: 'date' })`                   |
| ISO datetime                 | `formatISO(date)`                                               |

Centralize formatting via helper methods in `CommonService` (`formatDate`, `formatDateToISO`) instead of scattering logic.

#### Migration Rules

1. Replace all `new Date(x).toISOString().split('T')[0]` with `format(new Date(x), 'yyyy-MM-dd')`.
2. Replace remaining `moment(...).format('YYYY-MM-DD')` with `format(new Date(...), 'yyyy-MM-dd')`.
3. When building range queries use:
   ```typescript
   fromDate = from ? format(startOfDay(from), 'yyyy-MM-dd') : null;
   toDate = to ? format(endOfDay(to), 'yyyy-MM-dd') : null;
   ```
4. Do NOT manually pad values (e.g., `getUTCDate().getMonth()+1`); rely on `date-fns` patterns.
5. For performance, avoid creating multiple Date objects; reuse parsed date where possible.

#### Example (Before → After)

```typescript
// BEFORE
this.queryModel.fromDate = this.commonService.getUTCDate(new Date(f['fromDate'])).toISOString().split('T')[0];

// AFTER
this.queryModel.fromDate = f['fromDate'] ? this.commonService.formatDate(new Date(f['fromDate'])) : null;
```

#### Shared Utility (Recommended)

```typescript
// common.service.ts
formatDate(date: Date): string {
  return date ? format(date, 'yyyy-MM-dd') : '';
}

formatDateRange(from?: Date | null, to?: Date | null) {
  return {
    fromDate: from ? format(startOfDay(from), 'yyyy-MM-dd') : null,
    toDate: to ? format(endOfDay(to), 'yyyy-MM-dd') : null,
  };
}
```

#### Rationale

- Ensures consistency across 30+ list and form components
- Removes legacy `moment` dependency gradually
- Eliminates brittle string splitting of ISO timestamps
- Improves readability and testability
- Aligns with tree-shakeable modern date library (smaller bundle than moment)

> NOTE: Existing legacy code using `moment` can be phased out incrementally; new or migrated components must follow this standard immediately.

---

## Migration Checklist

### Phase 1: Preparation

- [ ] Read existing component and understand business logic
- [ ] Identify all API calls and data transformations
- [ ] Document current filter fields and their behavior
- [ ] Note any special features (export, bulk actions, etc.)

### Phase 2: Imports & Dependencies

- [ ] Add `OnDestroy` to component implementation
- [ ] Import `Subject` and `takeUntil` from RxJS
- [ ] Import reusable components (DataTable, AdvancedFilter)
- [ ] Import proper models and interfaces
- [ ] Remove deprecated PrimeNG imports

### Phase 3: Component Class

- [ ] Add `$unsubscribe = new Subject<void>()`
- [ ] Implement `ngOnDestroy()` lifecycle hook
- [ ] Update all subscriptions with `.pipe(takeUntil(this.$unsubscribe))`
- [ ] Configure `DataTableConfig` with proper column definitions
- [ ] Set up advanced filter fields
- [ ] Implement `handleTableEvent()` method

### Phase 4: Template

- [ ] Replace custom table with `<app-reusable-data-table>`
- [ ] Remove old filter UI, use `<app-advanced-filter>`
- [ ] Update card/toolbar structure with Tailwind CSS
- [ ] Remove pagination templates (handled by reusable component)

### Phase 5: Testing

- [ ] Verify lazy loading works
- [ ] Test all filter fields
- [ ] Test export functionality
- [ ] Test row actions (view, edit, delete)
- [ ] Check memory leaks with Chrome DevTools
- [ ] Verify responsive design on mobile

---

## Step-by-Step Migration

### Step 1: Update Component Class Structure

#### Before:

```typescript
import { Component } from '@angular/core';

@Component({
  selector: 'app-role-list',
  templateUrl: './role-list.component.html',
})
export class RoleListComponent {
  roles: any[] = [];

  constructor(private roleService: RoleService) {}

  ngOnInit() {
    this.loadRoles();
  }

  loadRoles() {
    this.roleService.query(this.queryModel).subscribe({
      next: (res) => {
        this.roles = res.data.data;
      },
    });
  }
}
```

#### After:

```typescript
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';

@Component({
  selector: 'app-role-list',
  templateUrl: './role-list.component.html',
  standalone: false,
})
export class RoleListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: RoleFilter = new RoleFilter(0, 10);
  roles: any[] = [];
  totalSize = 0;
  loading = false;

  // Advanced filter
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  // Memory management
  private $unsubscribe = new Subject<void>();

  constructor(
    private roleService: RoleService,
    private alertService: AlertService,
    private commonService: CommonService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.loadRoles();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'role-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'name',
          header: 'Role Name',
          minWidth: '200px',
          filterable: false,
        },
        {
          field: 'statusLabel',
          header: 'Status',
          width: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            Active: 'success',
            Inactive: 'danger',
          },
          badgeRounded: true,
          filterable: false,
        },
        {
          field: 'createdAt',
          header: 'Created At',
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
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No roles found.',
      card: {
        enabled: true,
        title: 'Roles',
      },
    };
  }

  loadRoles(): void {
    this.loading = true;
    this.roleService
      .query(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;

            // Transform data
            this.roles = res.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
              statusLabel: item.isActive ? 'Active' : 'Inactive',
            }));
          } else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          }
        },
        error: () => {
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
        this.loadRoles();
        break;
      }

      case 'create':
        this.router.navigate(['/admin/role/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'edit') {
          this.router.navigate(['/admin/role/edit', event.data.id]);
        }
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'name') this.queryModel.name = null;
          if (event.filterKey === 'status') this.queryModel.status = null;
          if (event.filterKey === 'fromDate') {
            this.queryModel.fromDate = null;
            this.queryModel.toDate = null;
          }
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.loadRoles();
        }
        break;

      case 'clearFilters':
        this.queryModel = new RoleFilter(0, 10);
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        // Note: loadRoles() will be called automatically by lazy load event from table.clear()
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'name',
          label: 'Role Name',
          type: 'text',
          placeholder: 'Enter role name',
        },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { label: 'Active', value: 'true' },
            { label: 'Inactive', value: 'false' },
          ],
        },
        {
          key: 'fromDate',
          label: 'Date Range',
          type: 'dateRange',
        },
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
    this.loadRoles();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new RoleFilter(0, 10);
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.loadRoles();
  }
}
```

---

### Step 2: Update Template

#### Before:

```html
<div class="card">
  <section class="user-list-header">
    <div class="title">
      <h3>Roles</h3>
    </div>
    <div class="actions">
      <button class="btn btn-outline-primary" (click)="op.toggle($event)"><i class="pi pi-filter"></i> Filter</button>
      <button class="btn btn-primary" [routerLink]="['./create']">Create</button>
    </div>
  </section>

  <p-table [value]="roles" [lazy]="true" (onLazyLoad)="loadData($event)">
    <ng-template pTemplate="header">
      <tr>
        <th>SL</th>
        <th>Role Name</th>
        <th>Status</th>
        <th>Created At</th>
        <th>Action</th>
      </tr>
    </ng-template>
    <ng-template pTemplate="body" let-role let-i="rowIndex">
      <tr>
        <td>{{ i + 1 }}</td>
        <td>{{ role?.name }}</td>
        <td>{{ role?.isActive ? 'Active' : 'Inactive' }}</td>
        <td>{{ role?.createdAt | date }}</td>
        <td>
          <button [routerLink]="['/admin/role/edit', role.id]">Edit</button>
        </td>
      </tr>
    </ng-template>
  </p-table>
</div>

<p-overlayPanel #op>
  <!-- filter form -->
</p-overlayPanel>
```

#### After:

```html
<app-reusable-data-table
  [config]="tableConfig"
  [data]="roles"
  [totalRecords]="totalSize"
  [loading]="loading"
  (tableEvent)="handleTableEvent($event)"
>
</app-reusable-data-table>

<app-advanced-filter
  #advancedFilter
  [title]="'Filter Roles'"
  [fields]="advancedFilterFields"
  [initialValues]="initialFilterValues"
  [enableAppliedFilterChips]="true"
  (apply)="onAdvancedFilterApply($event)"
  (filterReset)="onAdvancedFilterReset()"
>
</app-advanced-filter>
```

---

## Component Lifecycle

### Proper Lifecycle Management

```typescript
export class ListComponent implements OnInit, OnDestroy {
  private $unsubscribe = new Subject<void>();

  ngOnInit(): void {
    // 1. Initialize configuration
    this.initializeTableConfig();

    // 2. Load dropdown data (if needed)
    this.loadDropdowns();

    // 3. Load initial data
    this.loadRoles(); // Always call for lazy tables
  }

  ngOnDestroy(): void {
    // Clean up all subscriptions
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }
}
```

---

## Memory Management

### 1. **Subject Pattern** (Recommended)

```typescript
private $unsubscribe = new Subject<void>();

ngOnInit(): void {
  this.service.getData()
    .pipe(takeUntil(this.$unsubscribe))
    .subscribe({
      next: (res) => { /* handle */ }
    });
}

ngOnDestroy(): void {
  this.$unsubscribe.next();
  this.$unsubscribe.complete();
}
```

### 2. **Subscription Array Pattern** (Alternative)

```typescript
private subscriptions: Subscription[] = [];

ngOnInit(): void {
  this.subscriptions.push(
    this.service.getData().subscribe({
      next: (res) => { /* handle */ }
    })
  );
}

ngOnDestroy(): void {
  this.subscriptions.forEach(sub => sub.unsubscribe());
}
```

### 3. **AsyncPipe Pattern** (Template-based)

```typescript
// Component
roles$ = this.service.getRoles();

// Template
<app-reusable-data-table [data]="roles$ | async"></app-reusable-data-table>
```

---

## Data Table Configuration

### Column Types

#### 1. **Basic Text Column**

```typescript
{
  field: 'name',
  header: 'Name',
  minWidth: '150px',
  filterable: false,
}
```

#### 2. **Truncate with Copy**

```typescript
{
  field: 'transactionId',
  header: 'Transaction ID',
  minWidth: '200px',
  truncate: true,
  truncateLength: 30,
  copyable: true,
  tooltipPosition: 'top',
  bodyClass: 'font-semibold',
}
```

#### 3. **Date Column**

```typescript
{
  field: 'createdAt',
  header: 'Created At',
  minWidth: '180px',
  dataType: 'date',
  dateDisplayMode: 'date-time', // or 'date-only'
  filterable: false,
}
```

#### 4. **Number/Currency Column**

```typescript
{
  field: 'amount',
  header: 'Amount',
  width: '150px',
  dataType: 'number',
  align: 'right',
  filterable: false,
}
```

#### 5. **Badge/Status Column**

```typescript
{
  field: 'statusLabel', // Use the field that contains the display value
  header: 'Status',
  width: '120px',
  dataType: 'badge',
  badgeSeverityMap: {
    'Active': 'success',
    'Pending': 'warn',
    'Inactive': 'danger',
  },
  badgeRounded: true,
  filterable: false,
}
```

#### 6. **Remarks Column**

```typescript
{
  field: 'remarks',
  header: 'Remarks',
  minWidth: '200px',
  remarksButtonConfig: { severity: 'info' },
  remarksButtonLabel: 'View Remarks',
  remarksShowEllipsis: true,
  remarksThreshold: 5, // Show ellipsis if more than 5 words
}
```

### Feature Configuration

```typescript
features: {
  export: true,              // Show export button
  filter: true,              // Show filter button
  showFilterChips: true,     // Show active filter chips
  create: true,              // Show create button
  rowHover: true,            // Highlight row on hover
  frozenActionColumn: true,  // Freeze action column
  alignFrozenActionColumn: 'right', // Position
}
```

### Action Buttons

```typescript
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
  {
    id: 'approve',
    label: 'Approve',
    icon: 'pi pi-check',
    severity: 'success',
    variant: 'text',
    showLabel: false,
    visible: (row: any) => row.status === 'PENDING', // Conditional visibility
  },
];
```

---

## Advanced Filter Integration

### Architecture Overview

**How It Works**:

- `AdvancedFilterComponent` manages filter chips **internally** with `enableAppliedFilterChips="true"`
- Chips are automatically built from field definitions when filters are applied
- `ReusableDataTableComponent` gets chips automatically via internal component communication
- Parent component only manages `queryModel` (filter state) - NO chip management needed

### Template Setup

**Correct Pattern: AdvancedFilter Internal Chip Management** ✅

```html
<app-reusable-data-table
  [config]="tableConfig"
  [data]="dataList"
  [totalRecords]="totalSize"
  [loading]="loading"
  (tableEvent)="handleTableEvent($event)"
>
</app-reusable-data-table>

<app-advanced-filter
  #advancedFilter
  [title]="'Filter Items'"                            <!-- Optional: Custom title -->
  [fields]="advancedFilterFields"                     <!-- Required: Field definitions -->
  [initialValues]="initialFilterValues"               <!-- Optional: Pre-populate filters -->
  [enableAppliedFilterChips]="true"                   <!-- Required: Enable internal chip management -->
  (apply)="onAdvancedFilterApply($event)"            <!-- Required: Apply handler -->
  (filterReset)="onAdvancedFilterReset()"            <!-- Required: Reset handler -->
>
</app-advanced-filter>
```

**Component Properties:**

```typescript
export class ListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  // Advanced filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {}; // Optional: for pre-populating filters

  // ❌ DO NOT DECLARE appliedFilters - handled internally by AdvancedFilterComponent
  // ❌ DO NOT CREATE rebuildAppliedFilters() method - handled internally

  // ... rest of properties
}
```

**Key Points:**

1. **Internal Chip Management** ⭐ (Required):
   - AdvancedFilterComponent manages chips internally with `enableAppliedFilterChips="true"`
   - Chips are auto-generated from field definitions using internal `rebuildAppliedFilters()` method
   - ReusableDataTable displays chips automatically via internal component communication
   - Parent component has **ZERO** chip management code
   - NO `appliedFilters` property declaration
   - NO `rebuildAppliedFilters()` method
   - NO `(appliedFiltersChange)` event binding

2. **Event Names** (Critical!):
   - Use `(apply)` NOT `(onApply)`
   - Use `(filterReset)` NOT `(reset)` or `(onReset)`
   - These match the actual `@Output()` names in the component

3. **Filter Removal Flow**:

   ```
   User clicks X on chip → Data table emits 'filterRemove' event →
   Parent's handleTableEvent() clears query model field(s) →
   Parent calls advancedFilter.removeFilter(key) →
   AdvancedFilter internally rebuilds chips →
   Chips update automatically →
   Parent reloads data
   ```

4. **Clear All Flow** (Important for Single API Call):

   ```
   User clicks "Clear All" in data table →
   Data table emits 'clearFilters' event →
   Data table calls table.clear() (resets pagination) →
   Parent's handleTableEvent() case 'clearFilters':
     - Reset query model: this.queryModel = new FilterModel(0, 10);
     - Reset advanced filter: this.advancedFilter.resetFilters();
     - DO NOT call getList() here! ❌
   Table.clear() triggers lazy load event →
   Parent's handleTableEvent() case 'lazyLoad' calls getList() ✅
   ```

   **Result**: Only ONE API call via lazyLoad, not two

5. **Advanced Filter Reset Flow**:

   ```
   User clicks "Reset" in advanced filter →
   Advanced filter emits (filterReset) →
   Parent's onAdvancedFilterReset():
     - Reset query model
     - Call advancedFilter.resetFilters() (silent reset)
     - Call getList() to fetch data ✅
   ```

   **Result**: Single API call triggered explicitly

6. **Internal Chip Building Process** (Automatic):

   ```
   AdvancedFilter.onApply() called →
   Sanitizes form values →
   Emits apply event to parent →
   Calls rebuildAppliedFilters(payload) internally →
   Intelligently builds chips:
     - Collapses dateRange into single chip (from/to)
     - Collapses rangeNumber into single chip (min/max)
     - Maps select/multiselect values to labels
     - Formats display values automatically
   Chips display in DataTable automatically
   ```

7. **Why This Pattern is Better**:
   - ✅ **40-50 lines less code** per component
   - ✅ **Single source of truth** - AdvancedFilterComponent owns chip logic
   - ✅ **Automatic synchronization** - chips always reflect filter state
   - ✅ **No manual sync bugs** - impossible to have mismatched chips
   - ✅ **Easier maintenance** - one place to update chip logic
   - ✅ **Consistent behavior** - all components work identically

### Component Properties

#### 1. **Text Input**

```typescript
{
  key: 'name',
  label: 'Name',
  type: 'text',
  placeholder: 'Enter name',
}
```

#### 2. **Number Input**

```typescript
{
  key: 'amount',
  label: 'Amount',
  type: 'number',
  placeholder: 'Enter amount',
  min: 0,
  max: 100000,
}
```

#### 3. **Dropdown/Select**

```typescript
{
  key: 'status',
  label: 'Status',
  type: 'select',
  options: [
    { label: 'Active', value: 'true' },
    { label: 'Inactive', value: 'false' },
  ],
}
```

#### 4. **Multi-Select**

```typescript
{
  key: 'categories',
  label: 'Categories',
  type: 'multiselect',
  options: [
    { label: 'Category 1', value: '1' },
    { label: 'Category 2', value: '2' },
  ],
}
```

#### 5. **Date Picker**

```typescript
{
  key: 'createdDate',
  label: 'Created Date',
  type: 'date',
}
```

#### 6. **Date Range** ⚠️ Important

```typescript
{
  key: 'dateRange',              // Internal key for the range picker
  label: 'Date Range',
  type: 'dateRange',
  rangeKeys: { from: 'fromDate', to: 'toDate' }, // Required! Maps to query model properties
  dateFormat: 'YYYY-MM-DD',      // Optional: default format
}
```

**Critical**: The `rangeKeys` property is **required** for `dateRange` type fields. It tells the Advanced Filter component:

- Which query model properties map to the from/to dates (`fromDate`, `toDate`)
- How to generate a **single chip** combining both dates: `"2025-01-01 → 2025-01-31"`
- Which fields to clear when the chip is removed (clears both from and to)
- The chip key will be the `from` key (`fromDate` in this example)

**Chip Behavior**:

- Creates ONE chip for the entire date range (not two separate chips)
- Displays as: `"Date Range: 2025-01-01 → 2025-01-31"`
- Removing the chip clears both `fromDate` and `toDate` from query model

Without `rangeKeys`, date range filters will not generate chips correctly and chip removal will fail.

#### 7. **Boolean/Toggle**

```typescript
{
  key: 'isActive',
  label: 'Active',
  type: 'boolean',
}
```

#### 8. **Number Range**

```typescript
{
  key: 'amountRange',
  label: 'Amount Range',
  type: 'rangeNumber',
  min: 0,
  max: 1000000,
}
```

---

## Export Functionality

### Basic Export

```typescript
handleTableEvent(event: DataTableEvent): void {
  switch (event.type) {
    case 'export':
      this.exportData();
      break;
  }
}

exportData(): void {
  if (this.isExporting) return;

  this.isExporting = true;
  this.service.exportData(this.queryModel)
    .pipe(takeUntil(this.$unsubscribe))
    .subscribe({
      next: (res: any) => {
        this.downloadFile(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Export failed',
          err.error?.responseCode
        );
      },
      complete: () => {
        this.isExporting = false;
      },
    });
}

private downloadFile(data: any): void {
  const blob = new Blob([data], { type: 'application/octet-stream' });
  saveAs(blob, `export-${Date.now()}.xlsx`);
}
```

### Export with Dialog

```typescript
// Properties
exportDialogVisible = false;
exportDateRange: Date[] | null = null;
exportFilters: any = {};

// Open dialog
openExportDialog(): void {
  this.exportDialogVisible = true;
}

// Confirm export
confirmExport(): void {
  if (!this.exportDateRange || this.exportDateRange.length !== 2) {
    this.alertService.showCommonAlertMessage('Date range is required', 'VALIDATION');
    return;
  }

  const [start, end] = this.exportDateRange;
  const payload = {
    fromDate: this.commonService.formatDate(start),
    toDate: this.commonService.formatDate(end),
    ...this.exportFilters,
  };

  this.service.exportData(payload)
    .pipe(takeUntil(this.$unsubscribe))
    .subscribe({
      next: (res: any) => {
        this.downloadFile(res);
        this.exportDialogVisible = false;
      },
    });
}
```

---

## Common Patterns

### 1. **Data Transformation**

```typescript
loadData(): void {
  this.service.getData(this.queryModel)
    .pipe(takeUntil(this.$unsubscribe))
    .subscribe({
      next: (res: any) => {
        // Add row index
        this.data = res.data.data.map((item: any, index: number) => ({
          ...item,
          rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
          // Add computed fields
          statusLabel: item.isActive ? 'Active' : 'Inactive',
          fullName: `${item.firstName} ${item.lastName}`,
        }));
      },
    });
}
```

### 2. **Clean Query Model** (Remove empty values)

```typescript
private cleanQueryModel(): QueryModel {
  const cleaned = { ...this.queryModel };

  // Remove empty strings
  Object.keys(cleaned).forEach(key => {
    if (cleaned[key] === '' || cleaned[key] === null) {
      cleaned[key] = undefined;
    }
  });

  return cleaned;
}
```

### 3. **Loading Dropdowns**

```typescript
private loadDropdowns(): void {
  forkJoin({
    categories: this.categoryService.getAll().pipe(catchError(() => of([]))),
    statuses: this.statusService.getAll().pipe(catchError(() => of([]))),
  })
  .pipe(takeUntil(this.$unsubscribe))
  .subscribe((res) => {
    this.categoryList = res.categories;
    this.statusList = res.statuses;
  });
}
```

### 4. **Conditional Row Actions**

```typescript
actions: [
  {
    id: 'approve',
    label: 'Approve',
    icon: 'pi pi-check',
    severity: 'success',
    variant: 'text',
    showLabel: false,
    visible: (row: any) => {
      // Show only for pending records
      return row.status === 'PENDING' && row.userLevel !== 'KYC_APPROVED';
    },
  },
];
```

### 5. **Confirmation Dialogs**

The project uses a wrapper service for PrimeNG's ConfirmationService with guaranteed global defaults.

#### Service Setup

```typescript
// confirmation-dialog.service.ts
@Injectable()
export class ConfirmationDialogService {
  private confirmationService = inject(ConfirmationService);

  private readonly GLOBAL_DEFAULTS = {
    icon: 'pi pi-exclamation-triangle',
    defaultFocus: 'reject',
    acceptButtonProps: {
      label: 'Yes',
      severity: 'primary',
      size: 'small',
    },
    rejectButtonProps: {
      label: 'No',
      severity: 'danger',
      outlined: true,
      size: 'small',
    },
  };

  confirm(options: any = {}): void {
    const mergedOptions = {
      ...this.GLOBAL_DEFAULTS,
      ...options,
      acceptButtonProps: {
        ...this.GLOBAL_DEFAULTS.acceptButtonProps,
        ...(options.acceptButtonProps || {}),
      },
      rejectButtonProps: {
        ...this.GLOBAL_DEFAULTS.rejectButtonProps,
        ...(options.rejectButtonProps || {}),
      },
    };

    this.confirmationService.confirm(mergedOptions);
  }
}
```

#### Usage in Components

```typescript
// 1. Inject the service
constructor(
  private confirmationDialogService: ConfirmationDialogService
) {}

// 2. Use in delete/action methods
deleteItem(id: number): void {
  this.confirmationDialogService.confirm({
    message: 'Are you sure you want to delete this item?',
    header: 'Delete Confirmation',
    accept: () => {
      this.service.delete(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res: any) => {
            if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.alertService.showSuccess('Item deleted successfully');
              this.loadData();
            }
          },
        });
    },
  });
}

// 3. Custom button styles (optional)
sendResetEmail(id: number): void {
  this.confirmationDialogService.confirm({
    message: 'Send password reset email to this user?',
    header: 'Send Reset Email',
    acceptButtonProps: {
      label: 'Send',
      icon: 'pi pi-send',
    },
    accept: () => {
      this.userService.sendResetEmail(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res: any) => {
            this.alertService.showSuccess('Email sent');
          },
        });
    },
  });
}
```

#### Template Setup (Per Component)

Add the `<p-confirmDialog />` component to **each template** where confirmation dialogs are needed:

```html
<!-- role-list.component.html -->
<app-reusable-data-table
  [config]="tableConfig"
  [data]="roles"
  [totalRecords]="totalSize"
  [loading]="loading"
  (tableEvent)="handleTableEvent($event)"
>
</app-reusable-data-table>

<app-advanced-filter
  #advancedFilter
  [fields]="advancedFilterFields"
  [enableAppliedFilterChips]="true"
  (apply)="onAdvancedFilterApply($event)"
  (filterReset)="onAdvancedFilterReset()"
>
</app-advanced-filter>

<!-- Add confirmation dialog component -->
<p-confirmDialog />
```

**Important**: Unlike `<p-toast />` which is placed once in `app.component.html`, the `<p-confirmDialog />` must be added to **every component template** that uses confirmation dialogs.

#### Module Configuration (Per Feature Module)

Add `ConfirmationDialogService` to the **providers** array of each feature module that uses confirmation dialogs:

```typescript
// role.module.ts (example)
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationDialogService } from 'src/app/shared/services/confirmation-dialog.service';

import { RoleRoutingModule } from './role-routing.module';
import { RoleListComponent } from './role-list/role-list.component';

@NgModule({
  declarations: [RoleListComponent],
  imports: [
    CommonModule,
    RoleRoutingModule,
    ConfirmDialogModule, // Import PrimeNG module
  ],
  providers: [
    ConfirmationDialogService, // Custom wrapper service
  ],
})
export class RoleModule {}
```

**Note**: `ConfirmationService` (PrimeNG's base service) should already be provided globally in `app.module.ts`. You only need to add `ConfirmationDialogService` to feature module providers.

#### Key Benefits

- ✅ **Consistent UI**: All dialogs have same button sizes (small) and styling
- ✅ **Safe Defaults**: Focus on reject button to prevent accidental confirmations
- ✅ **Easy Customization**: Override any property while keeping defaults
- ✅ **No Boilerplate**: No need to repeat button configuration in every dialog
- ✅ **Type Safety**: TypeScript support with proper interfaces

---

## Before & After Examples

### Complete Component Migration

#### Before (Legacy):

```typescript
import { Component } from '@angular/core';
import { HttpHeaders } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';

@Component({
  selector: 'app-role-list',
  templateUrl: './role-list.component.html',
})
export class RoleListComponent {
  queryModel: IRoleFilter = new IRoleFilter(0, 10);
  roles: IRole[] = [];
  isLoading = false;
  totalItems = 0;
  totalSize = 0;

  constructor(
    public router: Router,
    protected roleService: RoleService,
    private alertService: AlertService
  ) {}

  ngOnInit() {}

  protected getList() {
    this.roleService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.roles = [...res.data.data];
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: any) {
    if (this.queryModel.status || this.queryModel.name) {
      this.queryModel.pageNumber = 0;
      this.getList();
    }
    op.toggle(event);
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IRoleFilter(0, 10);
    this.getList();
    op.toggle(event);
  }
}
```

#### After (Modern):

```typescript
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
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
import { IRoleFilter, IRole } from '../role.model';
import { RoleService } from '../role.service';

@Component({
  selector: 'app-role-list',
  templateUrl: './role-list.component.html',
  styleUrls: ['./role-list.component.scss'],
  standalone: false,
})
export class RoleListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: IRoleFilter = new IRoleFilter(0, 10);
  roles: IRole[] = [];
  totalSize = 0;
  loading = false;

  // Advanced filter
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  // Memory management
  private $unsubscribe = new Subject<void>();

  constructor(
    public router: Router,
    private roleService: RoleService,
    private alertService: AlertService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.loadRoles();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'role-list-table',
      columns: [
        { field: 'rowIndex', header: 'SL', width: '80px', filterable: false },
        { field: 'name', header: 'Role Name', minWidth: '200px', filterable: false },
        {
          field: 'statusLabel',
          header: 'Status',
          width: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            Active: 'success',
            Inactive: 'danger',
          },
          badgeRounded: true,
          filterable: false,
        },
        {
          field: 'createdAt',
          header: 'Created At',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
      ],
      features: {
        filter: true,
        showFilterChips: true,
        create: true,
        rowHover: true,
        frozenActionColumn: true,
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
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No roles found.',
      card: { enabled: true, title: 'Roles' },
    };
  }

  loadRoles(): void {
    this.loading = true;
    this.roleService
      .query(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;

            this.roles = res.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
              statusLabel: item.isActive ? 'Active' : 'Inactive',
            }));
          } else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          }
        },
        error: () => {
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
        this.loadRoles();
        break;
      }

      case 'create':
        this.router.navigate(['/admin/role/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'edit') {
          this.router.navigate(['/admin/role/edit', event.data.id]);
        }
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'name') this.queryModel.name = null;
          if (event.filterKey === 'status') this.queryModel.status = null;
          if (event.filterKey === 'fromDate') {
            this.queryModel.fromDate = null;
            this.queryModel.toDate = null;
          }
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.loadRoles();
        }
        break;

      case 'clearFilters':
        this.queryModel = new IRoleFilter(0, 10);
        this.appliedFilters = []; // Clear parent chips
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        // Note: loadRoles() will be called automatically by lazy load event from table.clear()
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'name',
          label: 'Role Name',
          type: 'text',
          placeholder: 'Enter role name',
        },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { label: 'Active', value: 'true' },
            { label: 'Inactive', value: 'false' },
          ],
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' }, // Required for chip generation
        },
      ];

      // Pre-populate filter values from current query model
      this.initialFilterValues = {
        name: this.queryModel.name || null,
        status: this.queryModel.status || null,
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

    // Simple fields - map directly
    this.queryModel.name = f['name'] ?? null;
    this.queryModel.status = f['status'] ?? null;

    // Date range fields - already formatted by AdvancedFilter
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;

    // Reset pagination and fetch data
    this.queryModel.pageNumber = 0;
    this.loadRoles();

    // ❌ NO chip building needed - AdvancedFilter handles it automatically!
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new IRoleFilter(0, 10);
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.loadRoles();
  }
}
```

---

## Troubleshooting

### 1. **Memory Leaks**

**Problem**: Application slows down after navigating between pages.

**Solution**:

```typescript
// Always implement OnDestroy and clean up subscriptions
ngOnDestroy(): void {
  this.$unsubscribe.next();
  this.$unsubscribe.complete();
}

// Use takeUntil on ALL subscriptions
this.service.getData()
  .pipe(takeUntil(this.$unsubscribe))
  .subscribe(/* ... */);
```

**Verify**: Use Chrome DevTools → Memory → Take heap snapshot before/after navigation.

### 2. **Data Not Loading**

**Problem**: Table shows "No data found" even though API returns data.

**Check**:

- Is `lazyLoadOnInit` set to `false`?
- Is `handleTableEvent` handling 'lazyLoad' event?
- Is `loading` flag properly set?
- Check browser console for errors

### 3. **Filter Not Working**

**Problem**: Applying filters doesn't update the table.

**Check**:

- Is `queryModel.pageNumber` reset to 0 when filtering?
- Are filter values properly mapped in `onAdvancedFilterApply`?
- Is `loadData()` called after applying filters?

**Common Issue - Date Range Filters**:

- ⚠️ **Missing `rangeKeys`**: If date range chips don't appear or can't be removed, check if `rangeKeys: { from: 'fromDate', to: 'toDate' }` is specified in the field configuration
- Date range fields **require** `rangeKeys` to work properly with parent-managed chips

### 4. **Pagination Issues**

**Problem**: Clicking pagination doesn't load new data.

**Check**:

- Is `lazy` property set to `true` in tableConfig?
- Is `totalRecords` bound correctly in template?
- Is `handleTableEvent` handling 'lazyLoad'?

### 5. **Export Not Working**

**Problem**: Export button doesn't download file.

**Check**:

- Is `file-saver` package imported?
- Is the response a Blob?
- Check network tab for API errors
- Verify Content-Type header

### 6. **Filter Chips Not Appearing** 🆕

**Problem**: Filter chips don't show up after applying filters.

**Root Cause**: Missing `[enableAppliedFilterChips]="true"` on AdvancedFilter component.

**Solution**:

```html
<!-- ❌ Wrong - Chips disabled -->
<app-advanced-filter
  #advancedFilter
  [fields]="advancedFilterFields"
  (apply)="onAdvancedFilterApply($event)"
></app-advanced-filter>

<!-- ✅ Correct - Chips enabled -->
<app-advanced-filter
  #advancedFilter
  [fields]="advancedFilterFields"
  [enableAppliedFilterChips]="true"
  (apply)="onAdvancedFilterApply($event)"
></app-advanced-filter>
```

### 7. **Date Range Chips Not Working** 🆕

**Problem**: Date range filter chips don't show up or can't be removed.

**Root Cause**: Missing `rangeKeys` configuration on `dateRange` fields.

**Solution**:

```typescript
// ❌ Wrong - Missing rangeKeys
{
  key: 'fromDate',
  label: 'Date Range',
  type: 'dateRange',
}

// ✅ Correct - With rangeKeys
{
  key: 'dateRange',              // Internal key for picker
  label: 'Date Range',
  type: 'dateRange',
  rangeKeys: { from: 'fromDate', to: 'toDate' }, // Maps to query model
}
```

**Why It's Needed**:

- AdvancedFilter needs `rangeKeys` to know which query model properties to populate
- Chip generation collapses from/to into single chip using the `from` key
- Chip removal must clear both `fromDate` and `toDate` simultaneously
- Without it, chips won't generate and removal won't work

### 8. **Manual Chip Building Still Present** 🆕

**Problem**: Component has `appliedFilters` property and manual chip building logic.

**Root Cause**: Using legacy pattern instead of internal chip management.

**Solution**:

```typescript
// ❌ Wrong - Legacy pattern
appliedFilters: { key: string; label: string; value: any }[] = [];

onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
  const f = event.filters;
  this.queryModel.name = f['name'] ?? null;

  // Manual chip building
  this.appliedFilters = [];
  if (f['name']) {
    this.appliedFilters.push({ key: 'name', label: 'Name', value: f['name'] });
  }

  this.loadData();
}

// ✅ Correct - Internal chip management
// NO appliedFilters property
// NO manual chip building

onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
  const f = event.filters;
  this.queryModel.name = f['name'] ?? null;
  this.queryModel.pageNumber = 0;
  this.loadData();
  // Chips are built automatically by AdvancedFilter!
}
```

**Migration Steps**:

1. Remove `appliedFilters` property declaration
2. Remove all manual chip building code in `onAdvancedFilterApply`
3. Remove manual chip clearing in `onAdvancedFilterReset` and `clearFilters`
4. Remove `[appliedFilters]` binding from template
5. Add `[enableAppliedFilterChips]="true"` to advanced filter
6. Verify `filterRemove` calls `advancedFilter.removeFilter()`

**Components Migrated** (Nov 22, 2025):

- ✅ user-management
- ✅ promotion-list
- ✅ maker-checker-request-list
- ✅ maker-checker-approved-list
- ✅ maker-checker-reject-list
- ✅ gl-account-list
- ✅ journal-list

---

## Best Practices Summary

✅ **Always implement `OnDestroy`**  
✅ **Use `takeUntil` for all subscriptions**  
✅ **Set `lazyLoadOnInit: false` for lazy tables**  
✅ **Reset `pageNumber` to 0 when filtering**  
✅ **Transform data in subscription, not in template**  
✅ **Use `DataTableConfig` for all table settings**  
✅ **Centralize filter logic in one method**  
✅ **Add row index during data transformation**  
✅ **Use proper TypeScript interfaces**  
✅ **Handle errors gracefully**  
✅ **Show loading state during API calls**  
✅ **Use `ResponseCodeEnum` for response checking**  
✅ **Clean query models before API calls**  
✅ **Test memory leaks with DevTools**  
✅ **Use internal chip management** - NO `appliedFilters` property in parent  
✅ **Enable chips with `[enableAppliedFilterChips]="true"`** in AdvancedFilter  
✅ **Add `rangeKeys` to all `dateRange` filter fields**  
✅ **Don't call `getList()` in `clearFilters` case** (lazyLoad will trigger it)  
✅ **Use `date-fns` for ALL date formatting** (`format`, `formatISO`, `startOfDay`, `endOfDay`) – avoid manual `toISOString().split('T')` and remove `moment` usage in new code

---

## Additional Resources

- [PrimeNG v19 Documentation](https://v19.primeng.org)
- [Angular Lifecycle Hooks](https://angular.dev/guide/components/lifecycle)
- [RxJS takeUntil Pattern](https://rxjs.dev/api/operators/takeUntil)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- Project Documentation: `docs/FILTER-CHIPS-INTEGRATION.md`
- Project Documentation: `docs/FORM-MIGRATION-GUIDE.md`
- Project Documentation: `docs/BUTTON-SIZE-CONSISTENCY.md`
- Project Documentation: `docs/PRIMENG_V19_THEME_TOKENS_GUIDE.md`

---

**Last Updated**: November 21, 2025  
**Version**: 1.0  
**Maintainer**: Development Team
