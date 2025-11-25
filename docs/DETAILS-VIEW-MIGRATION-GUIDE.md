# Details View Migration Guide

This guide documents the standard pattern for creating details view components in the DotPay Wallet Admin Frontend. Follow this pattern to ensure consistency across all detail pages.

---

## Table of Contents

1. [Overview](#overview)
2. [Component Structure](#component-structure)
3. [Section 1: Highlighted Summary Card](#section-1-highlighted-summary-card)
4. [Section 2: Details Grid](#section-2-details-grid)
5. [Complete Template Example](#complete-template-example)
6. [TypeScript Component Pattern](#typescript-component-pattern)
7. [Styling Guidelines](#styling-guidelines)
8. [Migration Checklist](#migration-checklist)

---

## Overview

Details views follow a two-section layout pattern:

1. **Highlighted Summary Card** - A visually prominent card showing the most important information (e.g., amounts, totals, key metrics)
2. **Details Grid** - A 2-column grid layout displaying all other data fields

### Technology Stack

- **PrimeNG v19**: `p-card` for container
- **Tailwind CSS**: Utility classes for layout and styling
- **Angular**: Component architecture with reactive data binding

---

## Component Structure

```
┌─────────────────────────────────────────────────────────────┐
│  p-card                                                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Header: "Details Title"                               │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  SECTION 1: Highlighted Summary Card                   │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │  Primary Value (large, bold)                     │  │  │
│  │  │  ┌─────────┬─────────┬─────────┬─────────┐      │  │  │
│  │  │  │ Metric1 │ Metric2 │ Metric3 │ Metric4 │      │  │  │
│  │  │  └─────────┴─────────┴─────────┴─────────┘      │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  SECTION 2: Details Grid (2 columns)                   │  │
│  │  ┌────────────────────┬────────────────────┐          │  │
│  │  │ Field 1            │ Field 2            │          │  │
│  │  │ Field 3            │ Field 4            │          │  │
│  │  │ Field 5            │ Field 6            │          │  │
│  │  │ ...                │ ...                │          │  │
│  │  └────────────────────┴────────────────────┘          │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Section 1: Highlighted Summary Card

Use this pattern for displaying primary/financial information that needs visual emphasis.

### Template Pattern

```html
<!-- Highlighted Summary Card -->
<div class="bg-blue-50 rounded-lg p-6 mb-6">
  <!-- Primary Label -->
  <p class="text-gray-600 mb-2">Primary Label</p>

  <!-- Primary Value (Large, Bold) -->
  <p class="text-2xl font-bold text-blue-600 mb-6">৳ {{ formatNumberWithCommas(data.primaryValue) }}</p>

  <!-- Secondary Metrics Grid (2-4 columns based on data) -->
  <div class="grid grid-cols-4 gap-6 bg-surface-0 p-4 rounded-lg">
    <div>
      <p class="text-gray-600 mb-1">Metric 1:</p>
      <p class="text-lg font-semibold">৳ {{ formatNumberWithCommas(data.metric1) }}</p>
    </div>
    <div>
      <p class="text-gray-600 mb-1">Metric 2:</p>
      <p class="text-lg font-semibold">৳ {{ formatNumberWithCommas(data.metric2) }}</p>
    </div>
    <div>
      <p class="text-gray-600 mb-1">Metric 3:</p>
      <p class="text-lg font-semibold">৳ {{ formatNumberWithCommas(data.metric3) }}</p>
    </div>
    <div>
      <p class="text-gray-600 mb-1">Metric 4:</p>
      <p class="text-lg font-semibold">৳ {{ formatNumberWithCommas(data.metric4) }}</p>
    </div>
  </div>
</div>
```

### CSS Classes Breakdown

| Element       | Classes                                              | Purpose                                                        |
| ------------- | ---------------------------------------------------- | -------------------------------------------------------------- |
| Container     | `bg-blue-50 rounded-lg p-6 mb-6`                     | Light blue background, rounded corners, padding, bottom margin |
| Primary Label | `text-gray-600 mb-2`                                 | Muted gray text, small bottom margin                           |
| Primary Value | `text-2xl font-bold text-blue-600 mb-6`              | Large bold blue text, bottom margin                            |
| Metrics Grid  | `grid grid-cols-4 gap-6 bg-surface-0 p-4 rounded-lg` | 4-column grid, white background, padding                       |
| Metric Label  | `text-gray-600 mb-1`                                 | Muted gray, minimal margin                                     |
| Metric Value  | `text-lg font-semibold`                              | Slightly larger, semi-bold                                     |

### Variations

#### 2-Column Metrics Grid

```html
<div class="grid grid-cols-2 gap-6 bg-surface-0 p-4 rounded-lg"></div>
```

#### 3-Column Metrics Grid

```html
<div class="grid grid-cols-3 gap-6 bg-surface-0 p-4 rounded-lg"></div>
```

#### Without Currency Symbol

```html
<p class="text-2xl font-bold text-blue-600 mb-6">{{ data.count }} Items</p>
```

---

## Section 2: Details Grid

Use this pattern for displaying all other data fields in a consistent 2-column layout.

### Template Pattern

```html
<!-- Details Grid -->
<div class="grid grid-cols-2 gap-x-16 gap-y-6">
  <!-- Required Field -->
  <div>
    <p class="text-gray-500 mb-1">Field Label:</p>
    <p class="text-base font-semibold">{{ data.fieldValue }}</p>
  </div>

  <!-- Field with Status Badge -->
  <div>
    <p class="text-gray-500 mb-1">Status:</p>
    <app-status-badge [value]="data.status" [rounded]="true" size="normal" />
  </div>

  <!-- Field with Fallback Value -->
  <div>
    <p class="text-gray-500 mb-1">Optional Field:</p>
    <p class="text-base font-semibold">{{ data.optionalField || 'N/A' }}</p>
  </div>

  <!-- Conditional Field -->
  <div *ngIf="data.conditionalField">
    <p class="text-gray-500 mb-1">Conditional Field:</p>
    <p class="text-base font-semibold">{{ data.conditionalField }}</p>
  </div>

  <!-- Date Field -->
  <div>
    <p class="text-gray-500 mb-1">Date Field:</p>
    <p class="text-base font-semibold">{{ data.dateField | date: 'MMM dd, y | h:mm a' }}</p>
  </div>

  <!-- Currency Field -->
  <div>
    <p class="text-gray-500 mb-1">Amount:</p>
    <p class="text-base font-semibold">৳ {{ formatNumberWithCommas(data.amount) }}</p>
  </div>

  <!-- Boolean/Enum Field -->
  <div>
    <p class="text-gray-500 mb-1">Type:</p>
    <p class="text-base font-semibold">{{ data.type === '1' ? 'Option A' : 'Option B' }}</p>
  </div>

  <!-- Grouped Conditional Fields -->
  <ng-container *ngIf="data.groupId">
    <div>
      <p class="text-gray-500 mb-1">Group Name:</p>
      <p class="text-base font-semibold">{{ data.groupName }}</p>
    </div>
    <div>
      <p class="text-gray-500 mb-1">Group ID:</p>
      <p class="text-base font-semibold">{{ data.groupId }}</p>
    </div>
  </ng-container>
</div>
```

### CSS Classes Breakdown

| Element        | Classes                             | Purpose                                               |
| -------------- | ----------------------------------- | ----------------------------------------------------- |
| Grid Container | `grid grid-cols-2 gap-x-16 gap-y-6` | 2 columns, wide horizontal gap, moderate vertical gap |
| Field Label    | `text-gray-500 mb-1`                | Muted gray, minimal margin                            |
| Field Value    | `text-base font-semibold`           | Base size, semi-bold                                  |

### Field Type Patterns

#### Standard Text Field

```html
<div>
  <p class="text-gray-500 mb-1">Label:</p>
  <p class="text-base font-semibold">{{ data.value }}</p>
</div>
```

#### Status Badge Field

```html
<div>
  <p class="text-gray-500 mb-1">Status:</p>
  <app-status-badge [value]="data.status" [rounded]="true" size="normal" />
</div>
```

#### Date Field

```html
<div>
  <p class="text-gray-500 mb-1">Date:</p>
  <p class="text-base font-semibold">{{ data.date | date: 'MMM dd, y | h:mm a' }}</p>
</div>
```

#### Currency Field

```html
<div>
  <p class="text-gray-500 mb-1">Amount:</p>
  <p class="text-base font-semibold">৳ {{ formatNumberWithCommas(data.amount) }}</p>
</div>
```

#### Conditional Field (shown only when value exists)

```html
<div *ngIf="data.optionalValue">
  <p class="text-gray-500 mb-1">Optional:</p>
  <p class="text-base font-semibold">{{ data.optionalValue }}</p>
</div>
```

#### Null-Safe Field (with fallback)

```html
<div *ngIf="data.value !== null && data.value !== undefined">
  <p class="text-gray-500 mb-1">Value:</p>
  <p class="text-base font-semibold">{{ data.value }}</p>
</div>
```

---

## Complete Template Example

```html
<p-card *ngIf="details">
  <ng-template pTemplate="header">
    <div class="flex items-center justify-between p-6 pb-0">
      <h3 class="font-semibold">Entity Details</h3>
    </div>
  </ng-template>

  <div>
    <!-- Section 1: Highlighted Summary Card -->
    <div class="bg-blue-50 rounded-lg p-6 mb-6">
      <p class="text-gray-600 mb-2">Total Amount</p>
      <p class="text-2xl font-bold text-blue-600 mb-6">৳ {{ formatNumberWithCommas(details.totalAmount) }}</p>

      <div class="grid grid-cols-4 gap-6 bg-surface-0 p-4 rounded-lg">
        <div>
          <p class="text-gray-600 mb-1">Charge:</p>
          <p class="text-lg font-semibold">৳ {{ formatNumberWithCommas(details.charge) }}</p>
        </div>
        <div>
          <p class="text-gray-600 mb-1">Fee:</p>
          <p class="text-lg font-semibold">৳ {{ formatNumberWithCommas(details.fee) }}</p>
        </div>
        <div>
          <p class="text-gray-600 mb-1">VAT:</p>
          <p class="text-lg font-semibold">৳ {{ formatNumberWithCommas(details.vat) }}</p>
        </div>
        <div>
          <p class="text-gray-600 mb-1">Grand Total:</p>
          <p class="text-lg font-semibold">৳ {{ formatNumberWithCommas(details.grandTotal) }}</p>
        </div>
      </div>
    </div>

    <!-- Section 2: Details Grid -->
    <div class="grid grid-cols-2 gap-x-16 gap-y-6">
      <div>
        <p class="text-gray-500 mb-1">Reference No:</p>
        <p class="text-base font-semibold">{{ details.referenceNo }}</p>
      </div>

      <div>
        <p class="text-gray-500 mb-1">Status:</p>
        <app-status-badge [value]="details.status" [rounded]="true" size="normal" />
      </div>

      <div>
        <p class="text-gray-500 mb-1">User Identity:</p>
        <p class="text-base font-semibold">{{ details.userIdentity }}</p>
      </div>

      <div>
        <p class="text-gray-500 mb-1">Feature Name:</p>
        <p class="text-base font-semibold">{{ details.featureName }}</p>
      </div>

      <div>
        <p class="text-gray-500 mb-1">Created Date:</p>
        <p class="text-base font-semibold">{{ details.createdDate | date: 'MMM dd, y | h:mm a' }}</p>
      </div>

      <div>
        <p class="text-gray-500 mb-1">From Account:</p>
        <p class="text-base font-semibold">{{ details.fromAccount }}</p>
      </div>

      <div>
        <p class="text-gray-500 mb-1">To Account:</p>
        <p class="text-base font-semibold">{{ details.toAccount }}</p>
      </div>

      <div>
        <p class="text-gray-500 mb-1">Request ID:</p>
        <p class="text-base font-semibold">{{ details.requestId || 'N/A' }}</p>
      </div>

      <div *ngIf="details.description">
        <p class="text-gray-500 mb-1">Description:</p>
        <p class="text-base font-semibold">{{ details.description }}</p>
      </div>

      <div *ngIf="details.remarks">
        <p class="text-gray-500 mb-1">Remarks:</p>
        <p class="text-base font-semibold">{{ details.remarks }}</p>
      </div>
    </div>
  </div>
</p-card>
```

---

## TypeScript Component Pattern

```typescript
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-entity-details',
  templateUrl: './entity-details.component.html',
})
export class EntityDetailsComponent implements OnInit, OnDestroy {
  details: EntityDetails | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private entityService: EntityService
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      if (params['id']) {
        this.loadDetails(params['id']);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDetails(id: string): void {
    this.entityService
      .getDetails(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.body?.responseCode === 'SUCCESS') {
            this.details = response.body.data;
          }
        },
        error: (error) => {
          console.error('Failed to load details:', error);
        },
      });
  }

  /**
   * Format number with commas for currency display
   */
  formatNumberWithCommas(value: number | string | null | undefined): string {
    if (value === null || value === undefined) return '0';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
}
```

---

## Styling Guidelines

### Color Palette

| Purpose                 | Tailwind Class  | Usage                           |
| ----------------------- | --------------- | ------------------------------- |
| Summary Card Background | `bg-blue-50`    | Highlighted section background  |
| Primary Value           | `text-blue-600` | Important numbers/amounts       |
| Labels (Summary)        | `text-gray-600` | Summary card labels             |
| Labels (Grid)           | `text-gray-500` | Details grid labels             |
| Values                  | `font-semibold` | All field values                |
| Inner Card Background   | `bg-surface-0`  | Metrics grid background (white) |

### Spacing

| Purpose                     | Tailwind Class | Value         |
| --------------------------- | -------------- | ------------- |
| Summary Card Padding        | `p-6`          | 1.5rem (24px) |
| Summary Card Bottom Margin  | `mb-6`         | 1.5rem (24px) |
| Grid Horizontal Gap         | `gap-x-16`     | 4rem (64px)   |
| Grid Vertical Gap           | `gap-y-6`      | 1.5rem (24px) |
| Metrics Grid Gap            | `gap-6`        | 1.5rem (24px) |
| Label Bottom Margin         | `mb-1`         | 0.25rem (4px) |
| Primary Value Bottom Margin | `mb-6`         | 1.5rem (24px) |

### Typography

| Element       | Classes                   | Result              |
| ------------- | ------------------------- | ------------------- |
| Card Header   | `font-semibold`           | Semi-bold           |
| Primary Value | `text-2xl font-bold`      | 1.5rem, bold        |
| Metric Value  | `text-lg font-semibold`   | 1.125rem, semi-bold |
| Grid Value    | `text-base font-semibold` | 1rem, semi-bold     |

---

## Migration Checklist

### Before Migration

- [ ] Identify the primary/highlighted data (amounts, totals, key metrics)
- [ ] List all fields that need to be displayed
- [ ] Identify conditional fields (shown only when value exists)
- [ ] Identify fields requiring special formatting (dates, currency, status badges)

### During Migration

- [ ] Wrap entire content in `<p-card>` with `*ngIf="data"`
- [ ] Add card header with title using `ng-template pTemplate="header"`
- [ ] Create Section 1: Highlighted Summary Card with `bg-blue-50`
- [ ] Create Section 2: Details Grid with `grid grid-cols-2 gap-x-16 gap-y-6`
- [ ] Add `formatNumberWithCommas()` method for currency formatting
- [ ] Use `app-status-badge` component for status fields
- [ ] Apply proper date formatting: `date: 'MMM dd, y | h:mm a'`
- [ ] Add fallback values for optional fields: `{{ value || 'N/A' }}`
- [ ] Use `*ngIf` for truly conditional fields
- [ ] Group related conditional fields with `<ng-container>`

### After Migration

- [ ] Verify all fields are displaying correctly
- [ ] Test with null/undefined values
- [ ] Verify currency formatting
- [ ] Verify date formatting
- [ ] Verify status badges show correct colors
- [ ] Test responsive behavior
- [ ] Remove any legacy Bootstrap/CSS classes

---

## Reference Implementation

See the transaction details component for a complete reference implementation:

- **Template**: `src/app/admin/transaction/transaction-monitor/transaction-details/transaction-details.component.html`
- **Component**: `src/app/admin/transaction/transaction-monitor/transaction-details/transaction-details.component.ts`

---

---

## Advanced Section Types

Beyond the basic summary card and details grid, details views may include other data representations. Use these PrimeNG v19 components with Tailwind CSS.

### Table Section

Use `p-table` for displaying tabular data within a details view.

```html
<!-- Table Section -->
<div class="mt-6">
  <h4 class="text-lg font-semibold mb-4">Transaction History</h4>
  <p-table
    [value]="details.historyItems"
    [tableStyle]="{ 'min-width': '100%' }"
    styleClass="p-datatable-sm p-datatable-striped"
  >
    <ng-template pTemplate="header">
      <tr>
        <th class="text-left">Date</th>
        <th class="text-left">Description</th>
        <th class="text-right">Amount</th>
        <th class="text-center">Status</th>
      </tr>
    </ng-template>
    <ng-template pTemplate="body" let-item>
      <tr>
        <td>{{ item.date | date: 'MMM dd, y' }}</td>
        <td>{{ item.description }}</td>
        <td class="text-right">৳ {{ formatNumberWithCommas(item.amount) }}</td>
        <td class="text-center">
          <app-status-badge [value]="item.status" [rounded]="true" size="small" />
        </td>
      </tr>
    </ng-template>
    <ng-template pTemplate="emptymessage">
      <tr>
        <td colspan="4" class="text-center text-gray-500 py-8">No history records found</td>
      </tr>
    </ng-template>
  </p-table>
</div>
```

#### Table with Scrolling (Fixed Height)

```html
<p-table [value]="details.items" [scrollable]="true" scrollHeight="300px" styleClass="p-datatable-sm">
  <!-- templates -->
</p-table>
```

#### Table with Pagination

```html
<p-table
  [value]="details.items"
  [paginator]="true"
  [rows]="5"
  [rowsPerPageOptions]="[5, 10, 20]"
  styleClass="p-datatable-sm p-datatable-striped"
>
  <!-- templates -->
</p-table>
```

---

### Accordion/Collapsible Sections

Use `p-accordion` for collapsible content sections.

```html
<!-- Accordion Section -->
<div class="mt-6">
  <p-accordion [multiple]="true">
    <p-accordionpanel value="0">
      <p-accordionheader>
        <div class="flex items-center gap-2">
          <i class="pi pi-user text-primary-500"></i>
          <span class="font-semibold">Customer Information</span>
        </div>
      </p-accordionheader>
      <p-accordioncontent>
        <div class="grid grid-cols-2 gap-x-8 gap-y-4 p-4">
          <div>
            <p class="text-gray-500 mb-1">Customer Name:</p>
            <p class="text-base font-semibold">{{ details.customerName }}</p>
          </div>
          <div>
            <p class="text-gray-500 mb-1">Customer ID:</p>
            <p class="text-base font-semibold">{{ details.customerId }}</p>
          </div>
        </div>
      </p-accordioncontent>
    </p-accordionpanel>

    <p-accordionpanel value="1">
      <p-accordionheader>
        <div class="flex items-center gap-2">
          <i class="pi pi-building text-primary-500"></i>
          <span class="font-semibold">Merchant Details</span>
        </div>
      </p-accordionheader>
      <p-accordioncontent>
        <div class="grid grid-cols-2 gap-x-8 gap-y-4 p-4">
          <div>
            <p class="text-gray-500 mb-1">Merchant Name:</p>
            <p class="text-base font-semibold">{{ details.merchantName }}</p>
          </div>
          <div>
            <p class="text-gray-500 mb-1">Merchant Code:</p>
            <p class="text-base font-semibold">{{ details.merchantCode }}</p>
          </div>
        </div>
      </p-accordioncontent>
    </p-accordionpanel>
  </p-accordion>
</div>
```

#### Single Expandable Panel

Use `p-panel` for a single collapsible section.

```html
<p-panel header="Request Details" [toggleable]="true" [collapsed]="true" styleClass="mt-6">
  <div class="font-mono text-sm bg-surface-100 p-4 rounded-lg overflow-x-auto">
    <pre class="whitespace-pre-wrap break-words">{{ details.requestObject | json }}</pre>
  </div>
</p-panel>
```

---

### Tree View

Use `p-tree` for hierarchical data display.

```html
<!-- Tree Section -->
<div class="mt-6">
  <h4 class="text-lg font-semibold mb-4">Organization Hierarchy</h4>
  <p-tree [value]="treeNodes" styleClass="w-full" [filter]="true" filterPlaceholder="Search...">
    <ng-template pTemplate="default" let-node>
      <div class="flex items-center gap-2">
        <span class="font-medium">{{ node.label }}</span>
        <p-tag *ngIf="node.data?.status" [value]="node.data.status" [severity]="getNodeSeverity(node.data.status)" />
      </div>
    </ng-template>
  </p-tree>
</div>
```

#### Tree Node Interface

```typescript
import { TreeNode } from 'primeng/api';

// In component
treeNodes: TreeNode[] = [];

private buildTreeNodes(): void {
  this.treeNodes = [
    {
      label: 'Parent Organization',
      icon: 'pi pi-building',
      expanded: true,
      data: { id: '1', status: 'Active' },
      children: [
        {
          label: 'Branch A',
          icon: 'pi pi-sitemap',
          data: { id: '2', status: 'Active' },
          children: [
            { label: 'Counter 1', icon: 'pi pi-desktop', data: { id: '3', status: 'Active' } },
            { label: 'Counter 2', icon: 'pi pi-desktop', data: { id: '4', status: 'Inactive' } },
          ],
        },
        {
          label: 'Branch B',
          icon: 'pi pi-sitemap',
          data: { id: '5', status: 'Active' },
        },
      ],
    },
  ];
}
```

---

### Tabs Section

Use `p-tabs` for organizing content into tabs within a details view.

```html
<!-- Tabs Section -->
<div class="mt-6">
  <p-tabs value="0">
    <p-tablist>
      <p-tab value="0">
        <i class="pi pi-info-circle mr-2"></i>
        Basic Info
      </p-tab>
      <p-tab value="1">
        <i class="pi pi-history mr-2"></i>
        Activity Log
      </p-tab>
      <p-tab value="2">
        <i class="pi pi-file mr-2"></i>
        Documents
      </p-tab>
    </p-tablist>

    <p-tabpanels>
      <p-tabpanel value="0">
        <div class="grid grid-cols-2 gap-x-8 gap-y-4 pt-4">
          <div>
            <p class="text-gray-500 mb-1">Field 1:</p>
            <p class="text-base font-semibold">{{ details.field1 }}</p>
          </div>
          <div>
            <p class="text-gray-500 mb-1">Field 2:</p>
            <p class="text-base font-semibold">{{ details.field2 }}</p>
          </div>
        </div>
      </p-tabpanel>

      <p-tabpanel value="1">
        <p-timeline [value]="details.activityLog" styleClass="pt-4">
          <ng-template pTemplate="content" let-event>
            <div class="flex flex-col">
              <span class="font-semibold">{{ event.action }}</span>
              <span class="text-gray-500 text-sm">{{ event.user }}</span>
            </div>
          </ng-template>
          <ng-template pTemplate="opposite" let-event>
            <small class="text-gray-500">{{ event.date | date: 'MMM dd, y h:mm a' }}</small>
          </ng-template>
        </p-timeline>
      </p-tabpanel>

      <p-tabpanel value="2">
        <div class="grid grid-cols-3 gap-4 pt-4">
          <div *ngFor="let doc of details.documents" class="flex items-center gap-3 p-3 bg-surface-100 rounded-lg">
            <i class="pi pi-file-pdf text-2xl text-red-500"></i>
            <div class="flex-1 min-w-0">
              <p class="font-medium truncate">{{ doc.name }}</p>
              <p class="text-sm text-gray-500">{{ doc.size }}</p>
            </div>
            <p-button icon="pi pi-download" [rounded]="true" [text]="true" size="small" />
          </div>
        </div>
      </p-tabpanel>
    </p-tabpanels>
  </p-tabs>
</div>
```

---

### Timeline/Activity Log

Use `p-timeline` for chronological event display.

```html
<!-- Timeline Section -->
<div class="mt-6">
  <h4 class="text-lg font-semibold mb-4">Activity Timeline</h4>
  <p-timeline [value]="details.activities" align="left">
    <ng-template pTemplate="marker" let-event>
      <span
        class="flex items-center justify-center w-8 h-8 rounded-full"
        [ngClass]="{
          'bg-green-100 text-green-600': event.type === 'success',
          'bg-blue-100 text-blue-600': event.type === 'info',
          'bg-yellow-100 text-yellow-600': event.type === 'warning',
          'bg-red-100 text-red-600': event.type === 'error'
        }"
      >
        <i class="pi" [ngClass]="event.icon"></i>
      </span>
    </ng-template>
    <ng-template pTemplate="content" let-event>
      <p-card styleClass="mb-4">
        <div class="flex flex-col gap-1">
          <div class="flex items-center justify-between">
            <span class="font-semibold">{{ event.title }}</span>
            <span class="text-sm text-gray-500">{{ event.date | date: 'MMM dd, y h:mm a' }}</span>
          </div>
          <p class="text-gray-600">{{ event.description }}</p>
          <div *ngIf="event.user" class="flex items-center gap-2 mt-2">
            <p-avatar [label]="event.user.charAt(0)" size="small" shape="circle" />
            <span class="text-sm text-gray-500">{{ event.user }}</span>
          </div>
        </div>
      </p-card>
    </ng-template>
  </p-timeline>
</div>
```

---

### Fieldset Grouping

Use `p-fieldset` for grouping related fields with a legend.

```html
<!-- Fieldset Section -->
<div class="mt-6 space-y-4">
  <p-fieldset legend="Personal Information" [toggleable]="true">
    <div class="grid grid-cols-2 gap-x-8 gap-y-4">
      <div>
        <p class="text-gray-500 mb-1">Full Name:</p>
        <p class="text-base font-semibold">{{ details.fullName }}</p>
      </div>
      <div>
        <p class="text-gray-500 mb-1">Date of Birth:</p>
        <p class="text-base font-semibold">{{ details.dob | date: 'MMM dd, y' }}</p>
      </div>
      <div>
        <p class="text-gray-500 mb-1">NID Number:</p>
        <p class="text-base font-semibold">{{ details.nidNumber }}</p>
      </div>
      <div>
        <p class="text-gray-500 mb-1">Phone:</p>
        <p class="text-base font-semibold">{{ details.phone }}</p>
      </div>
    </div>
  </p-fieldset>

  <p-fieldset legend="Address Information" [toggleable]="true">
    <div class="grid grid-cols-2 gap-x-8 gap-y-4">
      <div class="col-span-2">
        <p class="text-gray-500 mb-1">Full Address:</p>
        <p class="text-base font-semibold">{{ details.address }}</p>
      </div>
      <div>
        <p class="text-gray-500 mb-1">City:</p>
        <p class="text-base font-semibold">{{ details.city }}</p>
      </div>
      <div>
        <p class="text-gray-500 mb-1">Postal Code:</p>
        <p class="text-base font-semibold">{{ details.postalCode }}</p>
      </div>
    </div>
  </p-fieldset>
</div>
```

---

### Stepper/Wizard Progress

Use `p-stepper` for showing process/workflow status.

```html
<!-- Stepper Section (Read-only Progress Display) -->
<div class="mt-6">
  <h4 class="text-lg font-semibold mb-4">Approval Workflow</h4>
  <p-stepper [value]="details.currentStep" [linear]="true">
    <p-step-list>
      <p-step [value]="1">
        <p-step-header>
          <span>Submitted</span>
        </p-step-header>
      </p-step>
      <p-step [value]="2">
        <p-step-header>
          <span>Under Review</span>
        </p-step-header>
      </p-step>
      <p-step [value]="3">
        <p-step-header>
          <span>Approved</span>
        </p-step-header>
      </p-step>
      <p-step [value]="4">
        <p-step-header>
          <span>Completed</span>
        </p-step-header>
      </p-step>
    </p-step-list>
  </p-stepper>
</div>
```

---

### Image Gallery

Use `p-galleria` for displaying images/documents.

```html
<!-- Image Gallery Section -->
<div class="mt-6">
  <h4 class="text-lg font-semibold mb-4">KYC Documents</h4>
  <p-galleria
    [value]="details.kycImages"
    [numVisible]="4"
    [thumbnailsPosition]="'bottom'"
    [containerStyle]="{ 'max-width': '100%' }"
  >
    <ng-template pTemplate="item" let-item>
      <img [src]="item.imageUrl" [alt]="item.title" class="w-full max-h-96 object-contain" />
    </ng-template>
    <ng-template pTemplate="thumbnail" let-item>
      <img [src]="item.thumbnailUrl" [alt]="item.title" class="w-20 h-14 object-cover" />
    </ng-template>
    <ng-template pTemplate="caption" let-item>
      <div class="text-center p-2">
        <h5 class="font-semibold">{{ item.title }}</h5>
        <p class="text-sm text-gray-500">{{ item.description }}</p>
      </div>
    </ng-template>
  </p-galleria>
</div>
```

---

### Key-Value Card Grid

Use `p-card` components for displaying grouped metrics.

```html
<!-- Metrics Cards Grid -->
<div class="grid grid-cols-4 gap-4 mt-6">
  <p-card styleClass="text-center">
    <div class="flex flex-col items-center">
      <i class="pi pi-wallet text-3xl text-blue-500 mb-2"></i>
      <p class="text-gray-500 text-sm">Total Balance</p>
      <p class="text-xl font-bold text-gray-900">৳ {{ formatNumberWithCommas(details.totalBalance) }}</p>
    </div>
  </p-card>

  <p-card styleClass="text-center">
    <div class="flex flex-col items-center">
      <i class="pi pi-arrow-up text-3xl text-green-500 mb-2"></i>
      <p class="text-gray-500 text-sm">Total Income</p>
      <p class="text-xl font-bold text-green-600">৳ {{ formatNumberWithCommas(details.totalIncome) }}</p>
    </div>
  </p-card>

  <p-card styleClass="text-center">
    <div class="flex flex-col items-center">
      <i class="pi pi-arrow-down text-3xl text-red-500 mb-2"></i>
      <p class="text-gray-500 text-sm">Total Expense</p>
      <p class="text-xl font-bold text-red-600">৳ {{ formatNumberWithCommas(details.totalExpense) }}</p>
    </div>
  </p-card>

  <p-card styleClass="text-center">
    <div class="flex flex-col items-center">
      <i class="pi pi-chart-line text-3xl text-purple-500 mb-2"></i>
      <p class="text-gray-500 text-sm">Transactions</p>
      <p class="text-xl font-bold text-gray-900">{{ details.transactionCount }}</p>
    </div>
  </p-card>
</div>
```

---

### Chip Tags Display

Use `p-chip` for displaying multiple tags/labels.

```html
<!-- Tags/Labels Section -->
<div class="mt-6">
  <p class="text-gray-500 mb-2">Categories:</p>
  <div class="flex flex-wrap gap-2">
    <p-chip *ngFor="let category of details.categories" [label]="category" />
  </div>
</div>

<!-- With Remove Option -->
<div class="mt-6">
  <p class="text-gray-500 mb-2">Assigned Tags:</p>
  <div class="flex flex-wrap gap-2">
    <p-chip
      *ngFor="let tag of details.tags"
      [label]="tag.name"
      [style]="{ 'background-color': tag.color }"
      styleClass="text-white"
    />
  </div>
</div>
```

---

### Message/Alert Section

Use `p-message` or `p-messages` for important notices.

```html
<!-- Single Message -->
<p-message *ngIf="details.warningMessage" severity="warn" [text]="details.warningMessage" styleClass="w-full mt-6" />

<!-- Multiple Messages -->
<p-messages *ngIf="details.alerts?.length" [value]="details.alerts" [closable]="false" styleClass="mt-6" />

<!-- Custom Alert Box -->
<div
  *ngIf="details.pendingAction"
  class="mt-6 flex items-center gap-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
>
  <i class="pi pi-exclamation-triangle text-2xl text-yellow-600"></i>
  <div class="flex-1">
    <p class="font-semibold text-yellow-800">Action Required</p>
    <p class="text-yellow-700">{{ details.pendingAction }}</p>
  </div>
  <p-button label="Take Action" severity="warn" size="small" />
</div>
```

---

### Divider Between Sections

Use `p-divider` to separate sections visually.

```html
<!-- Horizontal Divider -->
<p-divider />

<!-- Divider with Text -->
<p-divider align="center">
  <span class="text-gray-500 text-sm">Additional Information</span>
</p-divider>

<!-- Divider with Icon -->
<p-divider align="left">
  <div class="flex items-center gap-2 text-primary-500">
    <i class="pi pi-cog"></i>
    <span class="font-semibold">Settings</span>
  </div>
</p-divider>
```

---

## Bootstrap to Tailwind Migration Reference

### Layout Classes

| Bootstrap   | Tailwind                   | Description        |
| ----------- | -------------------------- | ------------------ |
| `container` | `container mx-auto px-4`   | Centered container |
| `row`       | `flex flex-wrap` or `grid` | Row container      |
| `col`       | `flex-1`                   | Equal width column |
| `col-6`     | `w-1/2` or `basis-1/2`     | Half width         |
| `col-4`     | `w-1/3` or `basis-1/3`     | Third width        |
| `col-3`     | `w-1/4` or `basis-1/4`     | Quarter width      |
| `col-md-6`  | `md:w-1/2`                 | Responsive half    |
| `col-lg-4`  | `lg:w-1/3`                 | Responsive third   |

### Grid System

| Bootstrap           | Tailwind                      |
| ------------------- | ----------------------------- |
| `row`               | `grid grid-cols-12 gap-4`     |
| `col-12`            | `col-span-12`                 |
| `col-6`             | `col-span-6`                  |
| `col-4`             | `col-span-4`                  |
| `col-3`             | `col-span-3`                  |
| `col-md-6 col-lg-4` | `md:col-span-6 lg:col-span-4` |

### Preferred: Simple Grid

```html
<!-- Instead of 12-column grid, use simple columns -->
<div class="grid grid-cols-2 gap-x-16 gap-y-6">
  <!-- 2 columns -->
  <div class="grid grid-cols-3 gap-6">
    <!-- 3 columns -->
    <div class="grid grid-cols-4 gap-6"><!-- 4 columns --></div>
  </div>
</div>
```

### Spacing

| Bootstrap | Tailwind  | Value              |
| --------- | --------- | ------------------ |
| `m-0`     | `m-0`     | 0                  |
| `m-1`     | `m-1`     | 0.25rem            |
| `m-2`     | `m-2`     | 0.5rem             |
| `m-3`     | `m-4`     | 1rem               |
| `m-4`     | `m-6`     | 1.5rem             |
| `m-5`     | `m-12`    | 3rem               |
| `mt-3`    | `mt-4`    | margin-top         |
| `mb-3`    | `mb-4`    | margin-bottom      |
| `mx-auto` | `mx-auto` | horizontal center  |
| `p-3`     | `p-4`     | padding            |
| `px-3`    | `px-4`    | horizontal padding |
| `py-3`    | `py-4`    | vertical padding   |

### Flexbox

| Bootstrap                 | Tailwind           |
| ------------------------- | ------------------ |
| `d-flex`                  | `flex`             |
| `d-inline-flex`           | `inline-flex`      |
| `flex-row`                | `flex-row`         |
| `flex-column`             | `flex-col`         |
| `flex-wrap`               | `flex-wrap`        |
| `justify-content-start`   | `justify-start`    |
| `justify-content-center`  | `justify-center`   |
| `justify-content-end`     | `justify-end`      |
| `justify-content-between` | `justify-between`  |
| `align-items-start`       | `items-start`      |
| `align-items-center`      | `items-center`     |
| `align-items-end`         | `items-end`        |
| `align-self-center`       | `self-center`      |
| `flex-grow-1`             | `flex-1` or `grow` |
| `flex-shrink-0`           | `shrink-0`         |
| `gap-2`                   | `gap-2`            |

### Typography

| Bootstrap              | Tailwind                               |
| ---------------------- | -------------------------------------- |
| `h1` - `h6`            | `text-4xl` - `text-base font-semibold` |
| `text-center`          | `text-center`                          |
| `text-left`            | `text-left`                            |
| `text-right`           | `text-right`                           |
| `text-muted`           | `text-gray-500`                        |
| `text-primary`         | `text-primary-500`                     |
| `text-success`         | `text-green-600`                       |
| `text-danger`          | `text-red-600`                         |
| `text-warning`         | `text-yellow-600`                      |
| `text-info`            | `text-blue-600`                        |
| `font-weight-bold`     | `font-bold`                            |
| `font-weight-semibold` | `font-semibold`                        |
| `font-weight-normal`   | `font-normal`                          |
| `text-truncate`        | `truncate`                             |
| `text-nowrap`          | `whitespace-nowrap`                    |
| `small`                | `text-sm`                              |
| `lead`                 | `text-xl`                              |

### Backgrounds & Borders

| Bootstrap        | Tailwind                          |
| ---------------- | --------------------------------- |
| `bg-primary`     | `bg-primary-500`                  |
| `bg-secondary`   | `bg-gray-500`                     |
| `bg-success`     | `bg-green-500`                    |
| `bg-danger`      | `bg-red-500`                      |
| `bg-warning`     | `bg-yellow-500`                   |
| `bg-info`        | `bg-blue-500`                     |
| `bg-light`       | `bg-gray-100` or `bg-surface-100` |
| `bg-dark`        | `bg-gray-800`                     |
| `bg-white`       | `bg-white` or `bg-surface-0`      |
| `border`         | `border`                          |
| `border-0`       | `border-0`                        |
| `border-top`     | `border-t`                        |
| `border-bottom`  | `border-b`                        |
| `border-primary` | `border-primary-500`              |
| `rounded`        | `rounded`                         |
| `rounded-circle` | `rounded-full`                    |
| `rounded-0`      | `rounded-none`                    |
| `rounded-lg`     | `rounded-lg`                      |

### Display & Visibility

| Bootstrap        | Tailwind       |
| ---------------- | -------------- |
| `d-none`         | `hidden`       |
| `d-block`        | `block`        |
| `d-inline`       | `inline`       |
| `d-inline-block` | `inline-block` |
| `d-md-none`      | `md:hidden`    |
| `d-md-block`     | `md:block`     |
| `visible`        | `visible`      |
| `invisible`      | `invisible`    |

### Sizing

| Bootstrap    | Tailwind       |
| ------------ | -------------- |
| `w-100`      | `w-full`       |
| `w-75`       | `w-3/4`        |
| `w-50`       | `w-1/2`        |
| `w-25`       | `w-1/4`        |
| `h-100`      | `h-full`       |
| `mw-100`     | `max-w-full`   |
| `min-vw-100` | `min-w-screen` |
| `vh-100`     | `h-screen`     |

### Cards (Bootstrap Card → PrimeNG p-card)

```html
<!-- Bootstrap -->
<div class="card">
  <div class="card-header">Header</div>
  <div class="card-body">
    <h5 class="card-title">Title</h5>
    <p class="card-text">Content</p>
  </div>
  <div class="card-footer">Footer</div>
</div>

<!-- PrimeNG + Tailwind -->
<p-card>
  <ng-template pTemplate="header">
    <div class="p-4 pb-0">
      <h5 class="font-semibold">Title</h5>
    </div>
  </ng-template>
  <p>Content</p>
  <ng-template pTemplate="footer">
    <div class="flex justify-end gap-2">
      <p-button label="Cancel" severity="secondary" [text]="true" />
      <p-button label="Save" />
    </div>
  </ng-template>
</p-card>
```

### Buttons (Bootstrap → PrimeNG p-button)

```html
<!-- Bootstrap -->
<button class="btn btn-primary">Primary</button>
<button class="btn btn-secondary">Secondary</button>
<button class="btn btn-outline-primary">Outlined</button>
<button class="btn btn-sm">Small</button>
<button class="btn btn-lg">Large</button>

<!-- PrimeNG -->
<p-button label="Primary" />
<p-button label="Secondary" severity="secondary" />
<p-button label="Outlined" [outlined]="true" />
<p-button label="Small" size="small" />
<p-button label="Large" size="large" />
```

### Forms (Bootstrap → PrimeNG)

```html
<!-- Bootstrap -->
<div class="form-group">
  <label for="name">Name</label>
  <input type="text" class="form-control" id="name" />
</div>

<!-- PrimeNG + Tailwind -->
<div class="flex flex-col gap-2">
  <label for="name" class="font-medium">Name</label>
  <input pInputText id="name" class="w-full" />
</div>
```

### Alerts (Bootstrap Alert → PrimeNG p-message)

```html
<!-- Bootstrap -->
<div class="alert alert-success">Success message</div>
<div class="alert alert-danger">Error message</div>
<div class="alert alert-warning">Warning message</div>

<!-- PrimeNG -->
<p-message severity="success" text="Success message" />
<p-message severity="error" text="Error message" />
<p-message severity="warn" text="Warning message" />
```

### Badges (Bootstrap Badge → PrimeNG p-tag or app-status-badge)

```html
<!-- Bootstrap -->
<span class="badge badge-primary">Primary</span>
<span class="badge badge-success">Success</span>
<span class="badge badge-pill badge-info">Pill</span>

<!-- PrimeNG -->
<p-tag value="Primary" />
<p-tag value="Success" severity="success" />
<p-tag value="Pill" severity="info" [rounded]="true" />

<!-- Custom Status Badge Component -->
<app-status-badge [value]="status" [rounded]="true" size="normal" />
```

---

## PrimeNG v19 Component Quick Reference

### Container Components

- `p-card` - Card container with header/footer
- `p-panel` - Collapsible panel
- `p-fieldset` - Grouped content with legend
- `p-accordion` - Expandable panels
- `p-tabs` - Tabbed content

### Data Display

- `p-table` - Data table
- `p-tree` - Hierarchical tree
- `p-timeline` - Chronological events
- `p-galleria` - Image gallery

### Feedback

- `p-message` - Single message
- `p-messages` - Multiple messages
- `p-tag` - Label/badge
- `p-chip` - Removable tag

### Layout

- `p-divider` - Section separator
- `p-stepper` - Step indicator

### Required Imports

```typescript
// In feature module or standalone component
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { AccordionModule } from 'primeng/accordion';
import { PanelModule } from 'primeng/panel';
import { TabsModule } from 'primeng/tabs';
import { TreeModule } from 'primeng/tree';
import { TimelineModule } from 'primeng/timeline';
import { FieldsetModule } from 'primeng/fieldset';
import { StepperModule } from 'primeng/stepper';
import { GalleriaModule } from 'primeng/galleria';
import { ChipModule } from 'primeng/chip';
import { MessageModule } from 'primeng/message';
import { MessagesModule } from 'primeng/messages';
import { DividerModule } from 'primeng/divider';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
```

---

## Related Documentation

- [FORM-MIGRATION-GUIDE.md](./FORM-MIGRATION-GUIDE.md) - For form component migration
- [LIST-COMPONENT-MIGRATION-GUIDE.md](./LIST-COMPONENT-MIGRATION-GUIDE.md) - For list component migration
- [STATUS-BADGE.md](./STATUS-BADGE.md) - Status badge component usage
- [PRIMENG_V19_QUICK_REFERENCE.md](./PRIMENG_V19_QUICK_REFERENCE.md) - PrimeNG v19 component reference
