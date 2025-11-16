# 🚀 Quick Start Guide - Dynamic Components with Mock Data

This guide will get you up and running with the Dynamic Filter and Dynamic Table components in **5 minutes**.

## ✅ What's Included

- **Dynamic Filter Component** - Auto-generates filters from API config
- **Dynamic Table Component** - Auto-generates columns from data
- **Mock Data Service** - Test without backend
- **Complete Example Page** - Activity Report with both components
- **Mock JSON Files** - Sample data ready to use

## 📦 Prerequisites

- Angular project running
- PrimeNG installed (`npm install primeng primeicons`)
- Tailwind CSS configured
- HttpClientModule imported

## 🎯 Step-by-Step Setup

### Step 1: Add Route (30 seconds)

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
];
```

### Step 2: Navigate to Page (10 seconds)

Open browser:
```
http://localhost:4200/activity-report
```

### Step 3: See It Working! ✨

You should see:
- ✅ Page header with filters and export buttons
- ✅ Data table with 10 rows
- ✅ Pagination controls
- ✅ Filter button with overlay panel
- ✅ "Using Mock Data" badge

## 🎨 What You Can Do

### Apply Filters

1. Click **Filter** button
2. Select options (Activity Type, Status, etc.)
3. Click **Apply**
4. Table updates with filtered data

### Change Pages

1. Use pagination controls at bottom
2. Change page size dropdown
3. Navigate through pages

### Export Data

1. Click **Export** button
2. See success message

### View Row Details

1. Click any table row
2. See row data in console

## 📂 File Locations

```
Components:
├── src/app/components/dynamic-filter/     ← Filter component
├── src/app/components/dynamic-table/      ← Table component

Example Page:
├── src/app/pages/activity-report/         ← Working example

Mock Data:
├── src/assets/mock-data/
│   ├── report-definition.mock.json        ← Filter config
│   └── activity-report.mock.json          ← Table data

Service:
└── src/app/services/mock-data.service.ts  ← Data loader
```

## 🔧 Configuration

### Use Mock Data (Default)

```typescript
// mock-data.service.ts
private useMockData = true; // ← Currently set to true
```

### Use Real API

```typescript
// mock-data.service.ts
private useMockData = false; // ← Change to false

// Then update API URLs in service methods
```

## 📊 Mock Data Structure

### Filter Definition

Location: `src/assets/mock-data/report-definition.mock.json`

```json
{
  "responseCode": "S100000",
  "data": [{
    "dynamicParameterDtoList": [
      {
        "parameterKey": "walletNo",
        "parameterDisplayName": "Wallet Number",
        "hasDropdown": false,
        "parameterDataType": "String"
      }
    ]
  }]
}
```

### Table Data

Location: `src/assets/mock-data/activity-report.mock.json`

```json
{
  "responseCode": "S100000",
  "data": {
    "currentPage": 1,
    "pageSize": 10,
    "totalItems": 50,
    "data": [
      {
        "Wallet No": "01222278257",
        "Activity Name": "Login",
        "Activity Date": "2025-10-22T11:44:46.381+00:00"
      }
    ]
  }
}
```

## 🎯 Create Your Own Report

### Option 1: Copy Example (Recommended)

```bash
# Copy activity-report folder
cp -r src/app/pages/activity-report src/app/pages/my-report

# Update component name and selector
# Create new mock JSON files
# Add to routing
```

### Option 2: Use Components Directly

```typescript
@Component({
  template: `
    <app-dynamic-filter
      [parameters]="filterParams"
      (filterApplied)="onFilter($event)"
    ></app-dynamic-filter>

    <app-dynamic-table
      [data]="tableData"
      [totalItems]="total"
      (pageChange)="onPage($event)"
    ></app-dynamic-table>
  `
})
export class MyComponent {
  filterParams = [];
  tableData = [];
  total = 0;

  ngOnInit() {
    // Load from service or mock data
  }
}
```

## 🧪 Testing Scenarios

### Test 1: Filters

```
1. Click Filter button
2. Select "Login" from Activity Type
3. Click Apply
4. Verify: Only "Login" activities show
```

### Test 2: Pagination

```
1. Click page 2
2. Verify: Different data loads
3. Change page size to 20
4. Verify: More rows per page
```

### Test 3: Reset

```
1. Apply some filters
2. Click "Clear All" or Reset in panel
3. Verify: All data shows again
```

## 📚 Documentation Links

- **Dynamic Filter**: `src/app/components/dynamic-filter/README.md`
- **Dynamic Table**: `src/app/components/dynamic-table/README.md`
- **Example Page**: `src/app/pages/activity-report/README.md`
- **Components Overview**: `src/app/components/COMPONENTS_OVERVIEW.md`

## 🐛 Troubleshooting

### Page Not Loading?

```typescript
// Check routing is configured
// Check module imports
// Check console for errors
```

### Mock Data Not Working?

```bash
# Check files exist
ls src/assets/mock-data/

# Expected output:
# report-definition.mock.json
# activity-report.mock.json
```

### Filters Not Showing?

```typescript
// Check filterParameters is populated
console.log(this.filterParameters);

// Should show array of parameter objects
```

### Table Empty?

```typescript
// Check tableData is populated
console.log(this.tableData);

// Should show array of data objects
```

## 💡 Quick Tips

1. **Mock Data First**: Always develop with mock data first
2. **Test Filters**: Test each filter independently
3. **Check Console**: Watch for errors and log messages
4. **Use DevTools**: Inspect network calls and component state
5. **Read READMEs**: Each component has detailed documentation

## 🎓 Learning Path

1. **Day 1**: Explore activity report example
2. **Day 2**: Understand how filters work
3. **Day 3**: Understand how table works
4. **Day 4**: Create your own report page
5. **Day 5**: Connect to real API

## ✨ Features to Explore

- [x] Dynamic column generation
- [x] Property name formatting (walletNo → Wallet No)
- [x] Date/number detection
- [x] Cascading filters
- [x] Pagination with page size
- [x] Loading states
- [x] Empty states
- [x] Row click events
- [x] Export functionality
- [x] Active filter display

## 🚀 Next Steps

After you're comfortable:

1. **Create More Reports**: Copy the pattern
2. **Add Custom Columns**: Use ng-template
3. **Add Sorting**: Extend table component
4. **Add Custom Filters**: Create specialized inputs
5. **Connect Real API**: Switch off mock mode

## 🎉 You're Ready!

You now have:
- ✅ Working example page
- ✅ Reusable components
- ✅ Mock data for testing
- ✅ Complete documentation

**Start building your reports now!** 🚀

---

**Questions?** Check the component READMEs or the example code.

**Need Help?** Review the activity-report component - it shows best practices.

**Want More?** Explore the COMPONENTS_OVERVIEW.md for advanced patterns.
