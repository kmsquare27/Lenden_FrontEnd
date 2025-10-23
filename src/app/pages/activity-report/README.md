# Activity Report Page - Complete Example

This is a complete working example that demonstrates how to use the **Dynamic Filter** and **Dynamic Table** components together with **mock data**.

## 📁 File Structure

```
src/app/pages/activity-report/
├── activity-report.component.ts      # Main component logic
├── activity-report.component.html    # Template
├── activity-report.component.scss    # Styles
├── activity-report.module.ts         # Module with routing
└── README.md                         # This file

src/assets/mock-data/
├── report-definition.mock.json       # Filter configuration
└── activity-report.mock.json         # Table data

src/app/services/
└── mock-data.service.ts              # Service to load mock data
```

## 🚀 Quick Setup

### Step 1: Add to App Routing

```typescript
// app-routing.module.ts
const routes: Routes = [
  {
    path: 'activity-report',
    loadChildren: () =>
      import('./pages/activity-report/activity-report.module').then(
        (m) => m.ActivityReportModule
      ),
  },
  // ... other routes
];
```

### Step 2: Navigate to the Page

```
http://localhost:4200/activity-report
```

### Step 3: Done! 🎉

The page will load with:
- ✅ Mock filter configuration
- ✅ Mock table data
- ✅ Working pagination
- ✅ Filter functionality
- ✅ Export button

## 📊 Mock Data Files

### 1. Filter Definition (`report-definition.mock.json`)

Contains the filter configuration:
- Wallet Number (text input)
- Activity Type (dropdown)
- Activity Status (dropdown)
- From Date (date picker)
- To Date (date picker)

### 2. Table Data (`activity-report.mock.json`)

Contains 50 sample activity records with:
- Wallet No
- Activity Name
- Activity Status
- Activity Date
- IP Address
- Device

## 🔧 Features Demonstrated

### 1. Dynamic Filters
```typescript
// Filter parameters loaded from mock JSON
filterParameters: DynamicParameter[] = [];

// Current active filters
currentFilters: FilterValues = {};

// When filters applied
onFilterApplied(filters: FilterValues) {
  this.currentFilters = filters;
  this.currentPage = 1;
  this.loadTableData();
}
```

### 2. Dynamic Table
```typescript
// Table data and pagination
tableData: any[] = [];
totalItems: number = 0;
currentPage: number = 1;
pageSize: number = 10;

// When page changes
onPageChange(event: PaginationEvent) {
  this.currentPage = event.page;
  this.pageSize = event.pageSize;
  this.loadTableData();
}
```

### 3. Mock Data Service
```typescript
// Toggle between mock and real API
this.mockDataService.setUseMockData(true); // Use mock
this.mockDataService.setUseMockData(false); // Use real API

// Check current mode
this.usingMockData = this.mockDataService.isUsingMockData();
```

### 4. Client-Side Filtering
The mock service simulates server-side filtering:

```typescript
// Filter by wallet number
if (filters.walletNo) {
  filteredData = filteredData.filter((item) =>
    item['Wallet No'].includes(filters.walletNo)
  );
}

// Filter by activity type
if (filters.activityType) {
  filteredData = filteredData.filter(
    (item) => item['Activity Name'] === filters.activityType
  );
}
```

### 5. Active Filter Display
Shows currently applied filters with badges:

```html
<span *ngFor="let key of currentFilters | keyvalue">
  {{ key.key | propertyName }}: {{ key.value }}
</span>
```

### 6. Export Functionality
```typescript
exportReport() {
  this.mockDataService
    .exportReport(this.reportCode, this.currentFilters)
    .subscribe(response => {
      // Show success message
    });
}
```

## 🎨 UI Components Used

- **Bootstrap** - Grid system and buttons
- **PrimeNG OverlayPanel** - Filter panel
- **PrimeNG ConfirmDialog** - Confirmations
- **Tailwind CSS** - Utility classes
- **Custom Components** - DynamicFilter & DynamicTable

## 📝 Component API

### Inputs
| Input | Type | Description |
|-------|------|-------------|
| None | - | All data loaded from service |

### Outputs
| Output | Type | Description |
|--------|------|-------------|
| None | - | Uses internal navigation |

## 🔄 Data Flow

```
1. Component Loads
   ↓
2. Load Filter Definition
   → MockDataService.getReportDefinition()
   → Updates filterParameters
   ↓
3. Load Initial Table Data
   → MockDataService.getReportData()
   → Updates tableData
   ↓
4. User Applies Filters
   → onFilterApplied() called
   → Updates currentFilters
   → Reloads table data
   ↓
5. User Changes Page
   → onPageChange() called
   → Updates currentPage/pageSize
   → Reloads table data
```

## 🛠️ Customization

### Change Report Configuration

Edit `report-definition.mock.json`:

```json
{
  "parameterKey": "newFilter",
  "parameterDisplayName": "New Filter",
  "parameterDataType": "String",
  "hasDropdown": true,
  "dropdownOptionDtoList": [...]
}
```

### Change Table Data

Edit `activity-report.mock.json`:

```json
{
  "data": [
    {
      "Column 1": "Value 1",
      "Column 2": "Value 2",
      "New Column": "New Value"
    }
  ]
}
```

### Switch to Real API

In `mock-data.service.ts`:

```typescript
private useMockData = false; // Change to false
```

Or in component:

```typescript
this.mockDataService.setUseMockData(false);
```

## 🎯 Use Cases

### 1. Development & Testing
- Test UI without backend
- Develop frontend independently
- Demo to stakeholders

### 2. Prototype New Reports
- Quickly create new report pages
- Test different data structures
- Validate UX flows

### 3. Training & Documentation
- Show how components work
- Provide working examples
- Onboard new developers

## 📋 Checklist for New Reports

Copy this component and customize:

- [ ] Update `reportCode` and `reportTitle`
- [ ] Create new mock JSON files
- [ ] Update filter parameters
- [ ] Customize table columns
- [ ] Add specific business logic
- [ ] Update routing
- [ ] Test all features
- [ ] Switch to real API when ready

## 🚨 Common Issues

**Filters not showing?**
```typescript
// Check: filterParameters must be populated
console.log(this.filterParameters);
```

**Table empty?**
```typescript
// Check: tableData must have items
console.log(this.tableData);
```

**Mock data not loading?**
```typescript
// Check: Mock files exist in assets/mock-data/
// Check: useMockData is true
console.log(this.mockDataService.isUsingMockData());
```

**Filtering not working?**
```typescript
// Check: Filter logic in mock-data.service.ts
// Check: Property names match exactly
```

## 📚 Related Documentation

- **Dynamic Filter Component**: `src/app/components/dynamic-filter/README.md`
- **Dynamic Table Component**: `src/app/components/dynamic-table/README.md`
- **Components Overview**: `src/app/components/COMPONENTS_OVERVIEW.md`

## 🎓 Learning Resources

Study these files to understand the pattern:
1. `activity-report.component.ts` - Main logic
2. `activity-report.component.html` - Template structure
3. `mock-data.service.ts` - Data handling
4. `report-definition.mock.json` - Filter config
5. `activity-report.mock.json` - Table data

## 🔍 Testing

### Manual Testing Steps

1. **Load Page**
   - [ ] Page loads without errors
   - [ ] Table shows data
   - [ ] Pagination works

2. **Apply Filters**
   - [ ] Open filter panel
   - [ ] Select filter values
   - [ ] Click Apply
   - [ ] Table updates

3. **Reset Filters**
   - [ ] Click Reset in filter panel
   - [ ] All filters clear
   - [ ] Table resets

4. **Pagination**
   - [ ] Change page
   - [ ] Change page size
   - [ ] Data updates correctly

5. **Export**
   - [ ] Click Export button
   - [ ] Success message shows

## 💡 Tips

1. **Add More Filters**: Just add to `dynamicParameterDtoList` in mock JSON
2. **Add More Columns**: Add properties to data objects in mock JSON
3. **Simulate Delays**: Adjust `delay()` values in mock service
4. **Test Error States**: Modify mock service to return errors

## 🆕 Creating New Reports

1. Copy `activity-report/` folder
2. Rename to `your-report/`
3. Create new mock JSON files
4. Update component properties
5. Add to routing
6. Test thoroughly

---

**Ready to use!** This complete example shows how to build dynamic, data-driven pages with reusable components. 🚀
