# Mock Data Files

This directory contains mock JSON files for testing and development without a backend.

## 📁 Available Mock Files

### 1. `report-definition.mock.json`
**Purpose:** Filter configuration for dynamic reports

**Contains:**
- Filter field definitions
- Dropdown options
- Field data types
- Dependencies between fields

**Used By:** DynamicFilterComponent

**Example Structure:**
```json
{
  "responseCode": "S100000",
  "data": [{
    "dynamicParameterDtoList": [
      {
        "parameterKey": "walletNo",
        "parameterDisplayName": "Wallet Number",
        "hasDropdown": false
      }
    ]
  }]
}
```

### 2. `activity-report.mock.json`
**Purpose:** Sample activity log data

**Contains:**
- 50 sample activity records
- Paginated response structure
- Various activity types and statuses

**Used By:** DynamicTableComponent

**Example Structure:**
```json
{
  "responseCode": "S100000",
  "data": {
    "currentPage": 1,
    "pageSize": 10,
    "totalItems": 50,
    "data": [...]
  }
}
```

## 🎯 How to Use

### In Components

```typescript
this.http.get('/assets/mock-data/report-definition.mock.json')
  .subscribe(data => {
    // Use the data
  });
```

### With Mock Data Service

```typescript
// Service handles loading automatically
this.mockDataService.getReportDefinition('R-ACTIVITY-REPORT')
  .subscribe(data => {
    // Data loaded from mock file
  });
```

## ➕ Adding New Mock Files

1. Create new JSON file: `your-data.mock.json`
2. Follow response format:
```json
{
  "responseCode": "S100000",
  "responseMessage": "Operation is successful.",
  "data": { /* your data */ }
}
```
3. Add getter method in `MockDataService`
4. Use in components

## 📝 Best Practices

1. **Match Real API Structure**: Keep same format as production
2. **Include Edge Cases**: Empty data, errors, large datasets
3. **Update Regularly**: Keep in sync with API changes
4. **Version Control**: Commit mock files with code

## 🔄 Switching to Real API

When ready to use real backend:

```typescript
// mock-data.service.ts
private useMockData = false; // Change this

// Then update API URLs in service
```

## 📊 Mock Data Guidelines

### Response Structure
```json
{
  "responseCode": "S100000",  // Success: S100000, Error: E*****
  "responseMessage": "...",    // Human-readable message
  "data": { }                  // Actual data payload
}
```

### Pagination Structure
```json
{
  "currentPage": 1,
  "pageSize": 10,
  "totalItems": 100,
  "totalPages": 10,
  "data": []
}
```

### Date Format
Use ISO 8601: `"2025-10-22T11:44:46.381+00:00"`

### Property Names
- Use spaces: `"Wallet No"` not `"walletNo"`
- Or use camelCase/snake_case - pipe will format

## 🧪 Testing with Mock Data

### Advantages
- ✅ No backend required
- ✅ Fast development
- ✅ Consistent test data
- ✅ Offline development
- ✅ Easy to simulate errors

### Simulating Different Scenarios

**Success:**
```json
{ "responseCode": "S100000", "data": {...} }
```

**Error:**
```json
{ "responseCode": "E10001", "responseMessage": "Invalid request" }
```

**Empty Data:**
```json
{ "responseCode": "S100000", "data": { "data": [] } }
```

**Large Dataset:**
```json
{ "responseCode": "S100000", "data": { "totalItems": 10000 } }
```

## 🎨 Customizing Mock Data

### Add More Records

Edit JSON file:
```json
{
  "data": {
    "data": [
      { "field": "value1" },
      { "field": "value2" },
      // Add more...
    ]
  }
}
```

### Add More Filters

Edit `report-definition.mock.json`:
```json
{
  "dynamicParameterDtoList": [
    {
      "parameterKey": "newFilter",
      "parameterDisplayName": "New Filter",
      // ... configuration
    }
  ]
}
```

### Change Data Structure

Modify object properties:
```json
{
  "Old Field": "value",      // Before
  "New Field Name": "value"  // After
}
```

Table will automatically adapt!

## 📚 Related Files

- **Service**: `src/app/services/mock-data.service.ts`
- **Example**: `src/app/pages/activity-report/`
- **Components**: `src/app/components/dynamic-*/`

## 🔍 File Details

| File | Size | Records | Purpose |
|------|------|---------|---------|
| report-definition.mock.json | ~4KB | 7 params | Filter config |
| activity-report.mock.json | ~3KB | 50 items | Activity data |

## 🆕 Creating New Mock Files

**Template:**
```json
{
  "responseCode": "S100000",
  "responseMessage": "Operation is successful.",
  "data": {
    "currentPage": 1,
    "pageSize": 10,
    "totalItems": 0,
    "totalPages": 0,
    "data": []
  }
}
```

**Steps:**
1. Copy template above
2. Fill in your data
3. Save as `your-name.mock.json`
4. Add service method to load it
5. Use in component

## 🎯 Common Use Cases

### Development
```typescript
// Work on UI without waiting for backend
useMockData = true;
```

### Demo
```typescript
// Show features to stakeholders
// No internet required
```

### Testing
```typescript
// Consistent test data
// Fast test execution
```

### Documentation
```typescript
// Working examples
// Onboarding new developers
```

## ⚠️ Important Notes

- Mock files are for **development only**
- Don't use in production
- Keep files small (<1MB)
- Update when API changes
- Version control these files

## 🔗 Quick Links

- [Quick Start Guide](../../QUICK_START_GUIDE.md)
- [Activity Report Example](../app/pages/activity-report/README.md)
- [Components Overview](../app/components/COMPONENTS_OVERVIEW.md)

---

**Happy Mocking!** 🎭 These files help you build faster without dependencies.
