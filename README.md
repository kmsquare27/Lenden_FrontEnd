# FinanceDream

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 14.2.4.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.

# Finance-angular-template

############ The way how to add a new module in this project ############

###### Takrimul Hasan

Go to the parent module where you want to add a new module. i.e, src/app/admin

# ng generate module <name> --routing

# example : ng generate module event --routing

This command does several things:

Create the event module.
Set up routing for the module.
Avoid creating a component.

--->>> To create a component within this new feature module:

# navigate to module folder by cd <module_name>

# ng generate component <your-component-name>

# example : ng generate component event-details

Creates the EventDetailsComponent inside the event module directory.
Automatically adds the new component to the EventModule (in event.module.ts).

--->>> To create a service for this feature:

# ng g service event --flat=true --skip-tests=true

Explanation:
--flat=true: Creates the service in the event folder without creating a new subfolder.
--skip-tests=true: Skips generating the spec (test) file for the service.

--->>> To create a modle for this module:

Angular doesn't have a built-in command to generate a model like it does for services, but you can manually create a model file. Here's how to do it:

Create the Model File: Create a model.ts file inside the event module directory.

--->>>> To create a directive for this feature module:

ng generate directive event/event-highlight --module event

# Table Skeleton Component Usage

## Overview
The `app-table-skeleton` component is a comprehensive, reusable component for tables throughout the application. It handles both loading skeleton states and empty states with minimal configuration.

## Basic Usage

### Loading State Only
```html
<app-table-skeleton 
  [isLoading]="isLoading"
  [isEmpty]="false"
  [rows]="10" 
  [columns]="6">
</app-table-skeleton>
```

### Loading + Empty State
```html
<app-table-skeleton 
  [isLoading]="isLoading"
  [isEmpty]="!isLoading && (!dataList || dataList.length === 0)"
  [rows]="10" 
  [columns]="6"
  emptyIcon="pi pi-inbox"
  emptyTitle="No Data Found"
  emptyMessage="There are currently no records to display.">
</app-table-skeleton>
```

## Configuration Options

### Component Inputs
- `isLoading: boolean = true` - Whether to show skeleton loading state
- `isEmpty: boolean = false` - Whether to show empty state
- `rows: number = 10` - Number of skeleton rows to display
- `columns: number = 6` - Number of skeleton columns to display
- `emptyIcon: string = 'pi pi-inbox'` - Icon for empty state
- `emptyTitle: string = 'No Data Found'` - Title for empty state
- `emptyMessage: string = 'There are currently no records to display.'` - Message for empty state
- `showEmptyActions: boolean = false` - Whether to show action content in empty state

## Examples

### Simple Loading Skeleton
```html
<app-table-skeleton 
  [isLoading]="isLoading"
  [isEmpty]="false">
</app-table-skeleton>
```

### Custom Empty State
```html
<app-table-skeleton 
  [isLoading]="isLoading"
  [isEmpty]="!isLoading && dataList.length === 0"
  [rows]="15" 
  [columns]="8"
  emptyIcon="pi pi-search"
  emptyTitle="No Results Found"
  emptyMessage="Try adjusting your search criteria or filters.">
</app-table-skeleton>
```

### With Custom Empty Actions
```html
<app-table-skeleton 
  [isLoading]="isLoading"
  [isEmpty]="!isLoading && dataList.length === 0"
  emptyIcon="pi pi-plus"
  emptyTitle="No Items Yet"
  emptyMessage="Get started by creating your first item."
  [showEmptyActions]="true">
  <button pButton label="Create New" 
          class="p-button-primary" 
          (click)="createNew()">
  </button>
</app-table-skeleton>
```

### Different Table Sizes
```html
<!-- Small table -->
<app-table-skeleton 
  [isLoading]="isLoading"
  [isEmpty]="isEmpty"
  [rows]="5" 
  [columns]="4">
</app-table-skeleton>

<!-- Large table -->
<app-table-skeleton 
  [isLoading]="isLoading"
  [isEmpty]="isEmpty"
  [rows]="20" 
  [columns]="12">
</app-table-skeleton>
```

## Integration with Existing Tables

Replace both skeleton loading and empty state code:

### Before:
```html
<!-- Loading skeleton -->
<p-table *ngIf="isLoading" [value]="[1,2,3,4,5]">
  <!-- Complex skeleton template -->
</p-table>

<!-- Empty state -->
<div *ngIf="!isLoading && dataList.length === 0" class="empty-state">
  <!-- Complex empty state template -->
</div>

<!-- Actual table -->
<p-table *ngIf="!isLoading && dataList.length > 0" [value]="dataList">
  <!-- Table content -->
</p-table>
```

### After:
```html
<!-- Combined skeleton + empty state -->
<app-table-skeleton 
  [isLoading]="isLoading"
  [isEmpty]="!isLoading && dataList.length === 0"
  [rows]="10" 
  [columns]="6">
</app-table-skeleton>

<!-- Actual table -->
<p-table *ngIf="!isLoading && dataList.length > 0" [value]="dataList">
  <!-- Table content -->
</p-table>
```

## Common Patterns

### User Lists
```html
<app-table-skeleton 
  [isLoading]="isLoading"
  [isEmpty]="!isLoading && userList.length === 0"
  [columns]="7"
  emptyIcon="pi pi-users"
  emptyTitle="No Users Found"
  emptyMessage="No users match your current search criteria.">
</app-table-skeleton>
```

### Transaction Lists
```html
<app-table-skeleton 
  [isLoading]="isLoading"
  [isEmpty]="!isLoading && transactionList.length === 0"
  [columns]="9"
  emptyIcon="pi pi-credit-card"
  emptyTitle="No Transactions Found"
  emptyMessage="There are no transactions for the selected period.">
</app-table-skeleton>
```

### Request Lists
```html
<app-table-skeleton 
  [isLoading]="isLoading"
  [isEmpty]="!isLoading && requestList.length === 0"
  [columns]="10"
  emptyIcon="pi pi-inbox"
  emptyTitle="No Pending Requests"
  emptyMessage="All requests have been processed.">
</app-table-skeleton>
```

## Best Practices

1. **Consistent Usage**: Use the same component for all table loading/empty states
2. **Appropriate Icons**: Choose relevant PrimeNG icons for different contexts
3. **Clear Messages**: Write helpful empty state messages that guide users
4. **Column Matching**: Set `columns` to match your actual table column count
5. **Loading Logic**: Use clear boolean logic for `isLoading` and `isEmpty` states

## Migration Guide

To migrate existing implementations:

1. Replace separate skeleton and empty state templates
2. Use single `<app-table-skeleton>` component
3. Set appropriate `isLoading` and `isEmpty` conditions
4. Customize empty state text and icons as needed
5. Remove old skeleton and empty state code

---

##  Document Download Service

**Location**: `src/app/shared/services/document-download.service.ts`

A comprehensive service for handling document downloads with automatic single file vs ZIP archive logic.

### Features:
- **Smart Logic**: Automatically downloads single files directly, creates ZIP for multiple files
- **State Management**: Tracks download progress and prevents duplicate requests
- **Error Handling**: Timeout protection, fallback mechanisms, graceful error recovery
- **File Naming**: Intelligent naming with reference IDs and sanitization
- **Progress Tracking**: Loading states and UI feedback

### Usage:
```typescript
// Inject service
constructor(
  public documentDownloadService: DocumentDownloadService
) {}

// Download documents - using Observable pattern
downloadDocuments(request: any) {
  const downloadRequest: DownloadRequest = {
    documents: request.uploadedDocumentList.map(doc => ({
      path: doc.path,
      type: doc.type,
      fileName: doc.fileName
    })),
    referenceId: request.tnxRefNo,
    entityName: 'documents'
  };

  this.documentDownloadService.downloadDocuments(downloadRequest).subscribe({
    next: () => {
      // Download completed successfully
    },
    error: (error) => {
      // Handle download error if needed
      console.error('Download failed:', error);
    }
  });
}

// UI helpers
getDocumentCountText(request: any): string {
  const count = request?.uploadedDocumentList?.length || 0;
  const downloadId = request?.tnxRefNo || '';
  return this.documentDownloadService.getDownloadButtonText(count, downloadId);
}
```

### Template Integration:
```html
<button pButton pRipple type="button"
  [icon]="isDocumentsDownloading(request) ? 'pi pi-spin pi-spinner' : 'pi pi-file-export'"
  [label]="getDocumentCountText(request)"
  [pTooltip]="getDownloadTooltip(request)"
  (click)="downloadAllDocuments(request)"
  [disabled]="isDocumentsDownloading(request)">
</button>
```

### Benefits:
- **95% Code Reduction**: From 150+ lines to 10 lines per component
- **Automatic ZIP Logic**: No need to decide between single file or ZIP
- **Robust Error Handling**: Handles network issues, timeouts, and file failures
- **Consistent Naming**: Standardized file naming across the application
- **Better UX**: Loading states, progress feedback, and error recovery

### Implementation Guidelines:
1. Import and inject the service in your component
2. Map your document arrays to the `DownloadRequest` interface
3. Use the provided UI helper methods for buttons and tooltips
4. Handle download states using the service's tracking methods

