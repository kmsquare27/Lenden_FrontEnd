# Reusable Components Overview

This document provides an overview of all reusable components in the application.

## 📦 Available Components

### 1. Dynamic Filter Component
**Location:** `src/app/components/dynamic-filter/`

**Purpose:** Dynamically generate filter fields based on API configuration

**Key Features:**
- ✅ Auto-generates filter inputs from API response
- ✅ Supports dropdowns, text inputs, date pickers, number inputs
- ✅ Cascading dependent fields (dropdown A changes → loads options for dropdown B)
- ✅ Query parameter output for API calls
- ✅ Reset functionality
- ✅ Tailwind CSS styling

**Usage:**
```html
<app-dynamic-filter
  [parameters]="filterParameters"
  [reportCode]="reportCode"
  (filterApplied)="onFilterApplied($event)"
  (filterReset)="onFilterReset()"
></app-dynamic-filter>
```

**API Response Format:**
```json
{
  "responseCode": "S100000",
  "data": [{
    "dynamicParameterDtoList": [
      {
        "parameterKey": "distributorWallet",
        "parameterDisplayName": "Distributor Wallet",
        "hasDropdown": true,
        "dropdownOptionDtoList": [...]
      }
    ]
  }]
}
```

**Documentation:** See `dynamic-filter/README.md` and `dynamic-filter/SETUP.md`

---

### 2. Dynamic Table Component
**Location:** `src/app/components/dynamic-table/`

**Purpose:** Dynamically generate table columns and display paginated data

**Key Features:**
- ✅ Auto-generates columns from data object keys
- ✅ Smart type detection (dates, numbers, text)
- ✅ Property name formatting pipe (walletNo → Wallet No)
- ✅ Built-in pagination with page size selector
- ✅ Loading and empty states
- ✅ Row click events
- ✅ Responsive design with Tailwind CSS

**Usage:**
```html
<app-dynamic-table
  [data]="tableData"
  [totalItems]="totalItems"
  [currentPage]="currentPage"
  [pageSize]="pageSize"
  [loading]="loading"
  (pageChange)="onPageChange($event)"
  (rowClick)="onRowClick($event)"
></app-dynamic-table>
```

**API Response Format:**
```json
{
  "responseCode": "S100000",
  "data": {
    "currentPage": 1,
    "pageSize": 10,
    "totalItems": 412,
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

**Documentation:** See `dynamic-table/README.md` and `dynamic-table/SETUP.md`

---

## 🔗 Components Working Together

These components are designed to work seamlessly together for building dynamic reports and data displays.

### Complete Example: Activity Report Page

```typescript
@Component({
  selector: 'app-activity-report',
  template: `
    <div class="card">
      <!-- Header -->
      <section class="user-list-header col-12 d-flex justify-content-space mb-2">
        <div class="user-list-header__title col-6 text-left">
          <h3>Activity Report</h3>
        </div>
        <div class="user-list-header__action col-6 text-right">
          <button
            class="btn btn-outline-primary mx-2"
            (click)="filterPanel.toggle($event)"
          >
            <i class="pi pi-filter"></i> Filter
          </button>
          <button class="btn btn-primary" (click)="exportReport()">
            Export
          </button>
        </div>
      </section>

      <!-- Dynamic Table -->
      <app-dynamic-table
        [data]="tableData"
        [totalItems]="totalItems"
        [currentPage]="currentPage"
        [pageSize]="pageSize"
        [loading]="loading"
        (pageChange)="onPageChange($event)"
        (rowClick)="onRowClick($event)"
      ></app-dynamic-table>
    </div>

    <!-- Filter Panel -->
    <p-overlayPanel #filterPanel [style]="{ width: '900px' }">
      <ng-template pTemplate>
        <app-dynamic-filter
          [parameters]="filterParameters"
          [reportCode]="reportCode"
          (filterApplied)="onFilterApplied($event); filterPanel.hide()"
          (filterReset)="onFilterReset(); filterPanel.hide()"
        ></app-dynamic-filter>
      </ng-template>
    </p-overlayPanel>
  `
})
export class ActivityReportComponent implements OnInit {
  // Filter configuration
  filterParameters: DynamicParameter[] = [];
  reportCode = 'R-ACTIVITY-REPORT';
  currentFilters: FilterValues = {};

  // Table data
  tableData: any[] = [];
  totalItems = 0;
  currentPage = 1;
  pageSize = 10;
  loading = false;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadFilterDefinition();
    this.loadTableData();
  }

  // Load filter configuration
  loadFilterDefinition() {
    this.http.get(`/api/reports/${this.reportCode}/definition`)
      .subscribe(res => {
        this.filterParameters = res.data[0].dynamicParameterDtoList;
      });
  }

  // Load table data with filters and pagination
  loadTableData() {
    this.loading = true;
    
    const params = {
      ...this.currentFilters,
      pageNumber: this.currentPage - 1,
      pageSize: this.pageSize
    };

    this.http.get('/api/reports/data', { params })
      .subscribe(res => {
        this.tableData = res.data.data;
        this.totalItems = res.data.totalItems;
        this.loading = false;
      });
  }

  // Handle filter changes
  onFilterApplied(filters: FilterValues) {
    this.currentFilters = filters;
    this.currentPage = 1;
    this.loadTableData();
  }

  onFilterReset() {
    this.currentFilters = {};
    this.currentPage = 1;
    this.loadTableData();
  }

  // Handle pagination
  onPageChange(event: PaginationEvent) {
    this.currentPage = event.page;
    this.pageSize = event.pageSize;
    this.loadTableData();
  }

  // Handle row clicks
  onRowClick(row: any) {
    console.log('Row clicked:', row);
    // Navigate or show details
  }

  // Export functionality
  exportReport() {
    this.http.post('/api/reports/export', {
      reportCode: this.reportCode,
      ...this.currentFilters
    }).subscribe();
  }
}
```

## 📋 Module Setup

Import both modules in your feature module:

```typescript
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DynamicFilterModule } from './components/dynamic-filter/dynamic-filter.module';
import { DynamicTableModule } from './components/dynamic-table/dynamic-table.module';

@NgModule({
  declarations: [
    ActivityReportComponent,
    // ... other components
  ],
  imports: [
    CommonModule,
    DynamicFilterModule,
    DynamicTableModule,
    // ... other modules
  ]
})
export class ReportsModule { }
```

## 🎨 Styling Requirements

Both components use **Tailwind CSS**. Ensure it's configured:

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

## 📊 Typical Data Flow

```
1. User opens report page
   ↓
2. Load filter definition from API
   → DynamicFilterComponent renders filter fields
   ↓
3. Load initial table data
   → DynamicTableComponent displays data
   ↓
4. User applies filters
   → FilterApplied event → Reload table with filters
   ↓
5. User changes page
   → PageChange event → Load new page data
   ↓
6. User clicks row
   → RowClick event → Navigate to details
```

## 🔧 Common Patterns

### Pattern 1: Simple Data Display
```typescript
// Just show data with pagination
<app-dynamic-table
  [data]="data"
  [totalItems]="total"
  (pageChange)="loadPage($event)"
></app-dynamic-table>
```

### Pattern 2: Filtered Data Display
```typescript
// Filters + Table
<app-dynamic-filter (filterApplied)="applyFilters($event)">
</app-dynamic-filter>

<app-dynamic-table [data]="filteredData"></app-dynamic-table>
```

### Pattern 3: Complete Report
```typescript
// Filters + Table + Export
// See complete example above
```

## 🚀 Quick Start Checklist

- [ ] Import DynamicFilterModule
- [ ] Import DynamicTableModule
- [ ] Configure Tailwind CSS
- [ ] Create service for API calls
- [ ] Implement component with filters and table
- [ ] Test with actual API data

## 📚 Documentation

### Dynamic Filter Component
- **Full Docs:** `dynamic-filter/README.md`
- **Quick Setup:** `dynamic-filter/SETUP.md`
- **Example:** `dynamic-filter/example-usage.component.ts`

### Dynamic Table Component
- **Full Docs:** `dynamic-table/README.md`
- **Quick Setup:** `dynamic-table/SETUP.md`
- **Example:** `dynamic-table/example-usage.component.ts`

## 🎯 Best Practices

1. **API Response Format**
   - Use consistent response structure
   - Always include `responseCode: "S100000"` for success
   - Provide `totalItems` for pagination

2. **Error Handling**
   - Show error messages in UI
   - Handle API failures gracefully
   - Provide retry mechanisms

3. **Performance**
   - Lazy load data
   - Cache filter results
   - Use pagination for large datasets

4. **User Experience**
   - Show loading states
   - Provide empty states
   - Add clear filter indicators

## 🐛 Troubleshooting

### Filters not showing?
- Check API response format
- Verify `isVisible: true` in parameter config
- Ensure module is imported

### Table columns missing?
- Verify data array is not empty
- Check data objects have properties
- Review console for errors

### Styling not working?
- Confirm Tailwind CSS is configured
- Check `tailwind.config.js` paths
- Verify CSS is being built

## 💡 Future Enhancements

Potential improvements for these components:

- [ ] Advanced sorting (multi-column)
- [ ] Column visibility toggle
- [ ] Export to multiple formats
- [ ] Virtual scrolling for large datasets
- [ ] Custom cell templates
- [ ] Inline editing
- [ ] Bulk actions
- [ ] Saved filter presets

## 📞 Support

For issues or questions:
1. Check component READMEs
2. Review example-usage files
3. Verify API response format
4. Check browser console for errors

---

**Last Updated:** October 2025  
**Version:** 1.0.0
