# Dynamic Filter Component - Quick Setup Guide

## 📁 File Structure

```
src/app/components/dynamic-filter/
├── dynamic-filter.component.ts       # Main component logic
├── dynamic-filter.component.html     # Template with Tailwind CSS
├── dynamic-filter.component.scss     # Minimal styles
├── dynamic-filter.interface.ts       # TypeScript interfaces
├── dynamic-filter.service.ts         # Service for dependent field API calls
├── dynamic-filter.module.ts          # Angular module
├── index.ts                          # Public API exports
├── example-usage.component.ts        # Usage example
├── README.md                         # Full documentation
└── SETUP.md                          # This file
```

## 🚀 Quick Start

### 1. Import the Module

In your parent module (e.g., `report.module.ts`):

```typescript
import { DynamicFilterModule } from './components/dynamic-filter/dynamic-filter.module';

@NgModule({
  imports: [
    DynamicFilterModule,
    // ... other imports
  ]
})
export class ReportModule { }
```

### 2. Use in Parent Component

```typescript
// parent.component.ts
import { Component, OnInit } from '@angular/core';
import { DynamicParameter, FilterValues } from './components/dynamic-filter';

export class ParentComponent implements OnInit {
  filterParameters: DynamicParameter[] = [];
  reportCode = 'R-DISTRIBUTOR-COMMISSION-REPORT';

  ngOnInit() {
    // Load report definition from your API
    this.yourService.getReportDefinition(this.reportCode).subscribe(res => {
      this.filterParameters = res.data[0].dynamicParameterDtoList;
    });
  }

  onFilterApplied(filters: FilterValues) {
    console.log('Applied filters:', filters);
    // Use filters to fetch data
  }

  onFilterReset() {
    // Handle reset
  }
}
```

### 3. Add to Template

```html
<!-- parent.component.html -->
<button (click)="filterPanel.toggle($event)">
  <i class="pi pi-filter"></i> Filter
</button>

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
```

## 🔧 Configuration

### Update API URL

In `dynamic-filter.service.ts`, update the API base URL:

```typescript
export class DynamicFilterService {
  private apiUrl = '/api'; // Change to your API URL
}
```

### API Endpoint for Dependent Fields

The service expects this endpoint structure:
```
GET /api/dynamic-report/dependent-options?reportCode={code}&parameterCode={param}&filterKey={key}&filterValue={value}
```

Response format:
```json
{
  "responseCode": "S100000",
  "data": [
    { "value": "option1", "displayText": "Option 1" },
    { "value": "option2", "displayText": "Option 2" }
  ]
}
```

## 📊 How It Works

1. **Component receives parameters** from API response
2. **Renders fields dynamically** based on configuration:
   - Dropdown if `hasDropdown: true`
   - Input field if `hasDropdown: false`
   - Date picker if `parameterDataType: 'Date'`
   - Number input if `parameterDataType: 'Integer'`
3. **Handles dependencies**: When parent dropdown changes, child options reload
4. **Emits query params** when Apply is clicked

## 🎨 Styling

Uses **Tailwind CSS** classes. Make sure Tailwind is configured in your project.

Key classes used:
- `grid`, `grid-cols-*` - Layout
- `border-gray-300`, `rounded-md` - Form elements
- `bg-blue-600`, `hover:bg-blue-700` - Buttons
- `disabled:bg-gray-100` - Disabled state

## 📋 Expected API Response Format

```json
{
  "responseCode": "S100000",
  "data": [{
    "reportCode": "R-REPORT-CODE",
    "filterRangeInDays": 31,
    "dynamicParameterDtoList": [
      {
        "parameterCode": "P-FIELD-CODE",
        "parameterKey": "fieldKey",
        "parameterDisplayName": "Field Label",
        "parameterDataType": "String|Date|Integer",
        "isMandatory": false,
        "hasDropdown": true,
        "hasDependency": false,
        "dependencyParameterCode": null,
        "isVisible": true,
        "parameterOrder": 1,
        "dropdownOptionDtoList": [
          { "value": "val1", "displayText": "Display 1" }
        ]
      }
    ]
  }]
}
```

## 🔍 Features

✅ Dynamic field generation  
✅ Dropdown & input support  
✅ Cascading dependent fields  
✅ Date & number inputs  
✅ Mandatory field indicators  
✅ Disabled state management  
✅ Loading indicators  
✅ Reset functionality  
✅ Query param output  

## 📝 Output Format

When filters are applied, emits an object like:

```typescript
{
  distributorWallet: "01310516086",
  division: "Dhaka",
  district: "Dhaka City",
  fromDate: "2024-01-01",
  toDate: "2024-01-31"
}
```

Fields with null/empty values are automatically excluded.

## ⚠️ Important Notes

- `pageNumber` and `pageSize` fields are automatically hidden
- Dependent fields disabled until parent has value
- All fields cleared on reset
- Component is stateless - parent controls data flow

## 🐛 Troubleshooting

**Filters not showing?**
- Check `isVisible: true` in parameter config
- Verify `parameters` input is set

**Dependent fields not loading?**
- Check API endpoint URL in service
- Verify `hasDependency: true` and `dependencyParameterCode` is set
- Check browser console for API errors

**Styling issues?**
- Ensure Tailwind CSS is properly configured
- Check `tailwind.config.js` includes component path

## 📚 More Info

See `README.md` for complete documentation and `example-usage.component.ts` for full implementation example.
