# Reusable Data Table - Quick Reference

## 🚀 Quick Start

```typescript
// 1. Import in your component
import { DataTableConfig, DataTableEvent } from '@shared/models/data-table-config.model';

// 2. Define config
tableConfig: DataTableConfig = {
  tableId: 'my-table',
  columns: [
    { field: 'id', header: 'ID', width: '100px' },
    { field: 'name', header: 'Name', minWidth: '200px' }
  ]
};

// 3. Use in template
<app-reusable-data-table
  [config]="tableConfig"
  [data]="myData"
  (tableEvent)="handleEvent($event)">
</app-reusable-data-table>
```

---

## 📋 Column Types & Examples

### Text Column
```typescript
{ field: 'name', header: 'Name', dataType: 'text' }
```

### Currency Column
```typescript
{
  field: 'balance',
  header: 'Balance',
  dataType: 'currency',
  currencyCode: 'BDT', // or 'USD'
  headerClass: 'text-right',
  bodyClass: 'text-right font-semibold'
}
```

### Date Column
```typescript
{
  field: 'createdAt',
  header: 'Created',
  dataType: 'date',
  dateFormat: 'MMM d, y' // or 'MM/dd/yyyy', 'yyyy-MM-dd'
}
```

### Badge Column (Status)
```typescript
{
  field: 'status',
  header: 'Status',
  dataType: 'badge',
  badgeSeverityMap: {
    'Active': 'success',
    'Pending': 'warn',
    'Inactive': 'danger'
  }
}
```

### Boolean Column
```typescript
{
  field: 'isVerified',
  header: 'Verified',
  dataType: 'boolean',
  headerClass: 'text-center',
  bodyClass: 'text-center'
}
```

### Custom Template Column
```typescript
// In component
@ViewChild('myTemplate') myTemplate!: TemplateRef<any>;

// In config
{ field: 'avatar', header: 'Avatar', templateRef: 'myTemplate' }

// In template
<ng-template #myTemplate let-rowData>
  <img [src]="rowData.avatar" class="w-10 h-10 rounded-full" />
</ng-template>

// Pass to table
[customTemplates]="{ myTemplate: myTemplate }"
```

---

## 🎯 Common Configurations

### Basic Table (No Pagination)
```typescript
{
  tableId: 'basic-table',
  columns: [...],
  features: { pagination: false }
}
```

### Table with Selection
```typescript
{
  tableId: 'selectable-table',
  columns: [...],
  features: {
    rowSelection: true,
    selectionMode: 'multiple' // or 'single'
  }
}

// In template
[(selection)]="selectedRows"
```

### Lazy Loading Table
```typescript
{
  tableId: 'lazy-table',
  columns: [...],
  lazy: true,
  features: { pagination: true }
}

// Handle lazyLoad event
handleTableEvent(event: DataTableEvent) {
  if (event.type === 'lazyLoad') {
    const params = event.event as DataTableLazyLoadEvent;
    this.loadData(params);
  }
}
```

### Frozen Columns
```typescript
{
  field: 'id',
  header: 'ID',
  frozen: true, // Freeze left
  freezable: true
},
{
  field: 'actions',
  header: 'Actions',
  frozen: true,
  alignFrozen: 'right' // Freeze right
}
```

### Clickable Rows
```typescript
{
  tableId: 'clickable-table',
  columns: [...],
  features: { clickableRows: true }
}

// Handle click
handleTableEvent(event: DataTableEvent) {
  if (event.type === 'rowClick') {
    this.viewDetails(event.data);
  }
}
```

---

## 🎨 Styling Examples

### Tailwind Classes
```typescript
{
  field: 'amount',
  header: 'Amount',
  headerClass: 'bg-blue-50 text-right font-bold',
  bodyClass: 'text-right text-green-600 font-semibold'
}
```

### Custom Height
```typescript
{
  styling: {
    height: 'calc(100vh - 300px)' // Adjust based on layout
  }
}
```

### Table Size
```typescript
{
  styling: {
    size: 'small' // or 'large' or null
  }
}
```

---

## 🔧 Action Buttons

### Basic Actions
```typescript
actions: [
  {
    id: 'view',
    label: 'View',
    icon: 'pi pi-eye',
    severity: 'info',
    variant: 'text'
  },
  {
    id: 'edit',
    label: 'Edit',
    icon: 'pi pi-pencil',
    severity: 'secondary',
    variant: 'outlined'
  },
  {
    id: 'delete',
    label: 'Delete',
    icon: 'pi pi-trash',
    severity: 'danger',
    variant: 'text'
  }
]
```

### Conditional Actions
```typescript
{
  id: 'approve',
  label: 'Approve',
  icon: 'pi pi-check',
  severity: 'success',
  // Only show for pending items
  visible: (row) => row.status === 'Pending',
  // Disable if already processed
  disabled: (row) => row.processed === true
}
```

---

## 📊 Filter Types

```typescript
// Text filter
{ filterType: 'text', filterMatchMode: 'contains' }

// Numeric filter
{ filterType: 'numeric', filterMatchMode: 'equals' }

// Date filter
{ filterType: 'date', filterMatchMode: 'dateIs' }

// Boolean filter
{ filterType: 'boolean' }

// Menu filter (advanced)
{ filterType: 'text', showFilterMenu: true }
```

---

## 🎪 Event Handling

```typescript
handleTableEvent(event: DataTableEvent) {
  switch (event.type) {
    case 'create':
      // Create button clicked
      break;
      
    case 'export':
      // Export button clicked (CSV auto-exported)
      break;
      
    case 'import':
      // Import button clicked
      break;
      
    case 'action':
      // Row action clicked
      // event.action = action id
      // event.data = row data
      break;
      
    case 'rowClick':
      // Row clicked (when clickableRows: true)
      // event.data = row data
      break;
      
    case 'rowSelect':
      // Selection changed
      // event.data = selected rows
      break;
      
    case 'lazyLoad':
      // Data needs loading (lazy mode)
      // event.event = LazyLoadEvent
      break;
  }
}
```

---

## 💡 Best Practices

### ✅ DO
- Use unique `tableId` for each table
- Provide `dataKey` (usually 'id') for performance
- Use `minWidth` for flexible layouts
- Enable `statePersistence` for admin tables
- Use lazy loading for >1000 records
- Freeze important columns (ID, actions)
- Use badge type for status fields

### ❌ DON'T
- Don't use `width` for all columns (layout breaks)
- Don't enable all features if not needed
- Don't forget to handle loading states
- Don't use client-side pagination for huge datasets

---

## 🐛 Common Issues

### Table height not working?
```typescript
// Make sure parent container has defined height
styling: { height: 'calc(100vh - 250px)' }
```

### Filters not working?
```typescript
// Ensure columns have filterable: true
// Check globalFilterFields includes the column field
```

### Custom template not showing?
```typescript
// 1. Define ViewChild
@ViewChild('myTemplate', { static: true }) myTemplate!: TemplateRef<any>;

// 2. Pass to table
[customTemplates]="{ myTemplate: myTemplate }"

// 3. Reference in column
{ templateRef: 'myTemplate' }
```

### State not persisting?
```typescript
// Enable persistence and provide unique tableId
features: { statePersistence: true },
tableId: 'unique-table-id'
```

---

## 📚 Full Example

See `examples/reusable-table-example.component.ts` for a complete working example with all features.

---

## 🔗 Related Files

- Model: `shared/models/data-table-config.model.ts`
- Component: `shared/components/reusable-data-table/`
- Example: `shared/components/reusable-data-table/examples/`
- Docs: `shared/components/reusable-data-table/README.md`
