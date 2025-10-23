# Dynamic Table Component

A reusable Angular component that dynamically generates table columns based on API response data. Automatically detects column types (text, date, number) and includes built-in pagination, loading states, and row click handling.

## Features

- ✅ **Auto-Generate Columns** - Automatically creates columns from data object keys
- ✅ **Smart Column Detection** - Detects dates, numbers, and text automatically
- ✅ **Property Name Formatting** - Converts camelCase/snake_case to "Proper Case" using pipe
- ✅ **Pagination** - Built-in pagination with configurable page sizes
- ✅ **Loading States** - Loading spinner and empty state handling
- ✅ **Row Click Events** - Emit events on row clicks
- ✅ **Responsive Design** - Mobile-friendly with Tailwind CSS
- ✅ **Customizable** - Configure striping, borders, hover effects

## Installation

1. Import the `DynamicTableModule` in your parent module:

```typescript
import { DynamicTableModule } from './components/dynamic-table/dynamic-table.module';

@NgModule({
  imports: [
    // ... other imports
    DynamicTableModule
  ]
})
export class YourModule { }
```

## Usage

### Basic Example

```typescript
// parent.component.ts
import { Component, OnInit } from '@angular/core';
import { PaginationEvent } from './components/dynamic-table';

@Component({
  selector: 'app-parent',
  template: `
    <app-dynamic-table
      [data]="tableData"
      [totalItems]="totalItems"
      [currentPage]="currentPage"
      [pageSize]="pageSize"
      [loading]="loading"
      (pageChange)="onPageChange($event)"
      (rowClick)="onRowClick($event)"
    ></app-dynamic-table>
  `
})
export class ParentComponent implements OnInit {
  tableData: any[] = [];
  totalItems: number = 0;
  currentPage: number = 1;
  pageSize: number = 10;
  loading: boolean = false;

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    
    this.yourService.getData(this.currentPage, this.pageSize).subscribe(response => {
      if (response.responseCode === 'S100000') {
        this.tableData = response.data.data;
        this.totalItems = response.data.totalItems;
        this.currentPage = response.data.currentPage;
      }
      this.loading = false;
    });
  }

  onPageChange(event: PaginationEvent) {
    this.currentPage = event.page;
    this.pageSize = event.pageSize;
    this.loadData();
  }

  onRowClick(row: any) {
    console.log('Row clicked:', row);
    // Navigate or show details
  }
}
```

### With Filters (Combined with DynamicFilterComponent)

```typescript
@Component({
  template: `
    <div class="card">
      <section class="user-list-header col-12 d-flex justify-content-space mb-2">
        <div class="user-list-header__title col-6 text-left">
          <h3>Activity Report</h3>
        </div>
        <div class="user-list-header__action col-6 text-right">
          <button class="btn btn-outline-primary mx-2" (click)="op.toggle($event)">
            <i class="pi pi-filter"></i> Filter
          </button>
        </div>
      </section>

      <app-dynamic-table
        [data]="tableData"
        [totalItems]="totalItems"
        [currentPage]="currentPage"
        [pageSize]="pageSize"
        [loading]="loading"
        [config]="tableConfig"
        (pageChange)="onPageChange($event)"
      ></app-dynamic-table>
    </div>

    <p-overlayPanel #op [style]="{ width: '900px' }">
      <ng-template pTemplate>
        <app-dynamic-filter
          [parameters]="filterParameters"
          [reportCode]="reportCode"
          (filterApplied)="onFilterApplied($event); op.hide()"
          (filterReset)="onFilterReset(); op.hide()"
        ></app-dynamic-filter>
      </ng-template>
    </p-overlayPanel>
  `
})
export class ReportComponent {
  tableConfig = {
    showPagination: true,
    pageSize: 10,
    pageSizeOptions: [10, 20, 30, 50, 100],
    striped: true,
    hover: true
  };

  // ... implementation
}
```

## Component API

### Inputs

| Input | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `data` | `any[]` | Yes | `[]` | Array of data objects to display |
| `totalItems` | `number` | Yes | `0` | Total number of items (for pagination) |
| `currentPage` | `number` | No | `1` | Current page number |
| `pageSize` | `number` | No | `10` | Number of items per page |
| `loading` | `boolean` | No | `false` | Show loading spinner |
| `config` | `DynamicTableConfig` | No | See below | Table configuration options |

### Outputs

| Output | Type | Description |
|--------|------|-------------|
| `pageChange` | `EventEmitter<PaginationEvent>` | Emits when page or page size changes |
| `rowClick` | `EventEmitter<any>` | Emits when a table row is clicked |

### Configuration Options

```typescript
interface DynamicTableConfig {
  showPagination?: boolean;    // Show pagination controls (default: true)
  pageSize?: number;            // Initial page size (default: 10)
  pageSizeOptions?: number[];   // Available page sizes (default: [10, 20, 30, 50, 100])
  enableSorting?: boolean;      // Enable column sorting (default: false)
  striped?: boolean;            // Alternate row colors (default: true)
  bordered?: boolean;           // Show borders (default: true)
  hover?: boolean;              // Highlight on hover (default: true)
}
```

## Property Name Pipe

The `PropertyNamePipe` automatically formats property names for display:

```typescript
// Examples:
'walletNo' -> 'Wallet No'
'activityName' -> 'Activity Name'
'activity_status' -> 'Activity Status'
'Wallet No' -> 'Wallet No' (already formatted)
```

### Using the Pipe Standalone

```html
<h3>{{ 'walletNo' | propertyName }}</h3>
<!-- Output: Wallet No -->
```

## API Response Format

The component works with this API response structure:

```json
{
  "responseCode": "S100000",
  "responseMessage": "Operation is successful.",
  "data": {
    "currentPage": 1,
    "pageSize": 10,
    "totalItems": 412,
    "totalPages": 42,
    "data": [
      {
        "Wallet No": "01222278257",
        "Activity Name": "Login",
        "Activity Status": "Success",
        "Activity Date": "2025-10-13T11:44:46.381+00:00"
      }
    ]
  }
}
```

## Column Type Detection

The component automatically detects column types:

| Type | Detection Logic | Display Format |
|------|----------------|----------------|
| **Date** | ISO 8601 format or valid date string | Medium date format (`MMM d, y, h:mm:ss a`) |
| **Number** | JavaScript number type | Number with thousands separator |
| **Text** | Everything else | Plain text |

## Events

### Pagination Event

```typescript
interface PaginationEvent {
  page: number;      // New page number (1-indexed)
  pageSize: number;  // Items per page
}
```

### Row Click Event

```typescript
onRowClick(row: any) {
  // row contains the complete data object for the clicked row
  console.log(row);
  
  // Example: Navigate to details
  this.router.navigate(['/details', row['Wallet No']]);
}
```

## Styling

The component uses **Tailwind CSS** classes exclusively. Ensure Tailwind is configured:

```javascript
// tailwind.config.js
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### Customization

Override styles using Tailwind classes or custom CSS:

```scss
// Custom styling example
app-dynamic-table {
  ::ng-deep {
    .bg-gray-50 {
      background-color: #f9fafb;
    }
    
    .hover\:bg-gray-100:hover {
      background-color: #f3f4f6;
    }
  }
}
```

## Features in Detail

### Loading State
Shows a centered spinner with "Loading data..." text while `loading` is `true`.

### Empty State
Displays a friendly empty state with an icon when no data is available.

### Responsive Pagination
- **Mobile**: Simple Previous/Next buttons
- **Desktop**: Full pagination with page numbers and ellipsis

### Smart Page Numbers
Shows up to 5 page numbers with ellipsis (...) for large datasets:
```
1 ... 8 9 [10] 11 12 ... 42
```

### Page Size Selector
Dropdown to change items per page. Automatically resets to page 1 when changed.

## Performance

- Minimal re-renders using OnPush change detection (can be added)
- Efficient pagination without loading all data
- Virtual scrolling support (can be added with CDK)

## Example: Complete Integration

See `example-usage.component.ts` for a complete working example with:
- Dynamic filter integration
- API calls with pagination
- Error handling
- Export functionality

## Common Use Cases

### 1. Activity Logs
```typescript
tableData = [
  { "Wallet No": "01222278257", "Activity": "Login", "Status": "Success" }
];
```

### 2. Transaction History
```typescript
tableData = [
  { "txnId": "TXN123", "amount": 1000, "date": "2024-01-01T10:00:00Z" }
];
```

### 3. User Management
```typescript
tableData = [
  { "userId": 1, "userName": "john_doe", "email": "john@example.com" }
];
```

## Troubleshooting

**Columns not showing?**
- Ensure `data` array is not empty
- Check that data objects have properties

**Pagination not working?**
- Verify `totalItems` is set correctly
- Ensure `pageChange` event handler updates data

**Dates not formatting?**
- Check date strings are in valid ISO format
- Dates must be parseable by `Date.parse()`

**Property names not formatted?**
- Verify `PropertyNamePipe` is declared in module
- Check pipe is imported correctly

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Part of dotpay-wallet-admin-frontend project
