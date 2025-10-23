# Dynamic Table Component - Quick Setup Guide

## 📁 File Structure

```
src/app/components/dynamic-table/
├── dynamic-table.component.ts       # Main component logic
├── dynamic-table.component.html     # Template with Tailwind CSS
├── dynamic-table.component.scss     # Minimal styles
├── dynamic-table.interface.ts       # TypeScript interfaces
├── dynamic-table.module.ts          # Angular module
├── pipes/
│   └── property-name.pipe.ts        # Property name formatter pipe
├── index.ts                         # Public API exports
├── example-usage.component.ts       # Full usage example
├── README.md                        # Full documentation
└── SETUP.md                         # This file
```

## 🚀 Quick Start (5 minutes)

### Step 1: Import Module

```typescript
// app.module.ts or your feature module
import { DynamicTableModule } from './components/dynamic-table/dynamic-table.module';

@NgModule({
  imports: [
    DynamicTableModule,
    // ... other imports
  ]
})
export class AppModule { }
```

### Step 2: Add to Component

```typescript
// your.component.ts
import { Component } from '@angular/core';
import { PaginationEvent } from './components/dynamic-table';

@Component({
  selector: 'app-your-component',
  template: `
    <app-dynamic-table
      [data]="tableData"
      [totalItems]="totalItems"
      [currentPage]="currentPage"
      [pageSize]="pageSize"
      [loading]="loading"
      (pageChange)="onPageChange($event)"
    ></app-dynamic-table>
  `
})
export class YourComponent {
  tableData: any[] = [];
  totalItems = 0;
  currentPage = 1;
  pageSize = 10;
  loading = false;

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    this.http.get('/api/data').subscribe((res: any) => {
      this.tableData = res.data.data;
      this.totalItems = res.data.totalItems;
      this.loading = false;
    });
  }

  onPageChange(event: PaginationEvent) {
    this.currentPage = event.page;
    this.pageSize = event.pageSize;
    this.loadData();
  }
}
```

### Step 3: Done! 🎉

Your table will automatically:
- ✅ Generate columns from data
- ✅ Format property names (walletNo → Wallet No)
- ✅ Detect dates and numbers
- ✅ Show pagination
- ✅ Handle loading states

## 📊 Expected API Response

```json
{
  "responseCode": "S100000",
  "responseMessage": "Success",
  "data": {
    "currentPage": 1,
    "pageSize": 10,
    "totalItems": 100,
    "totalPages": 10,
    "data": [
      {
        "Wallet No": "01222278257",
        "Activity Name": "Login",
        "Activity Date": "2025-10-13T11:44:46.381+00:00"
      }
    ]
  }
}
```

## 🎨 Styling

Uses **Tailwind CSS** - ensure it's configured:

```javascript
// tailwind.config.js
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
}
```

## 🔧 Configuration Options

```typescript
tableConfig = {
  showPagination: true,
  pageSize: 10,
  pageSizeOptions: [10, 20, 30, 50, 100],
  striped: true,
  hover: true,
  bordered: true
};
```

## 📝 Component Inputs

| Input | Required | Description |
|-------|----------|-------------|
| `data` | ✅ Yes | Array of objects to display |
| `totalItems` | ✅ Yes | Total count for pagination |
| `currentPage` | No | Current page (default: 1) |
| `pageSize` | No | Items per page (default: 10) |
| `loading` | No | Show loading spinner |
| `config` | No | Table configuration |

## 📤 Component Outputs

| Output | Description |
|--------|-------------|
| `pageChange` | Emits `{ page: number, pageSize: number }` |
| `rowClick` | Emits clicked row data |

## 🔄 Property Name Pipe

Automatically formats column headers:

```
walletNo → Wallet No
activityName → Activity Name
activity_status → Activity Status
created_at → Created At
```

**Use it anywhere:**
```html
<h3>{{ 'walletNo' | propertyName }}</h3>
<!-- Output: Wallet No -->
```

## 💡 Common Patterns

### With Filters

```html
<button (click)="filterPanel.toggle($event)">Filter</button>

<app-dynamic-table [data]="tableData" ...></app-dynamic-table>

<p-overlayPanel #filterPanel>
  <app-dynamic-filter
    (filterApplied)="applyFilters($event)"
  ></app-dynamic-filter>
</p-overlayPanel>
```

### With Search

```typescript
searchData(query: string) {
  this.currentPage = 1;
  this.loadData({ search: query });
}
```

### With Export

```typescript
exportData() {
  this.http.post('/api/export', {
    filters: this.currentFilters,
    format: 'csv'
  }).subscribe();
}
```

## 🎯 Column Type Detection

| Data Type | Auto-Detected | Display |
|-----------|---------------|---------|
| ISO Date | ✅ | `Oct 13, 2025, 11:44 AM` |
| Numbers | ✅ | `1,234.56` |
| Text | ✅ | Plain text |

## 🚨 Troubleshooting

**No columns showing?**
```typescript
// Check: data array must have at least one item
if (this.tableData.length === 0) {
  // Columns generated from first item
}
```

**Wrong column names?**
```typescript
// Property names are taken from object keys
// Use the pipe to format: {{ key | propertyName }}
```

**Pagination not working?**
```typescript
// Must provide totalItems from API
this.totalItems = response.data.totalItems;
```

## 📖 Full Example

See `example-usage.component.ts` for complete implementation with:
- ✅ Filters integration
- ✅ Export functionality  
- ✅ Error handling
- ✅ Loading states

## 🔗 Works With

- ✅ DynamicFilterComponent
- ✅ PrimeNG OverlayPanel
- ✅ Angular Router
- ✅ HttpClient
- ✅ RxJS

## ⚡ Performance Tips

1. Use `trackBy` for large datasets (can add to component)
2. Implement virtual scrolling for 1000+ rows
3. Lazy load data as needed
4. Cache filter results

## 📚 Next Steps

1. See `README.md` for full documentation
2. Check `example-usage.component.ts` for patterns
3. Customize styling with Tailwind
4. Add custom column templates (advanced)

## 🆘 Need Help?

- Check console for errors
- Verify API response format
- Ensure Tailwind CSS is working
- Review example-usage.component.ts

---

**That's it!** Your dynamic table is ready to use. 🎉
