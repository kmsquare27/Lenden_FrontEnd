# Angular Upgrade Guide: 15 → 18

This guide provides step-by-step instructions for upgrading your Angular admin dashboard from version 15 to version 18, focusing on version updates only while maintaining existing module-based architecture.

## Prerequisites

1. **Node.js**: Ensure Node.js v18 or v20 LTS is installed
2. **Clean working directory**: Commit all changes before upgrading

```bash
# Commit all changes before upgrading
git add .
git commit -m "Pre-upgrade snapshot"
```

## Current Project State
- **Angular**: 15.0.4
- **Angular CLI**: 15.2.11  
- **PrimeNG**: 15.0.1
- **TypeScript**: 4.8.4
- **Architecture**: Module-based (will be maintained)

## Phase 1: Angular 15 → 16

### 1.1 Update Angular Core and CLI

```bash
# Install latest Angular CLI globally
npm install -g @angular/cli@16

# Update to Angular 16
ng update @angular/core@16 @angular/cli@16
```

### 1.2 Key Changes in Angular 16
- **Standalone components** become stable
- **New reactivity model** with signals (experimental)
- **Required inputs** feature
- **Router data as input** feature

### 1.3 Update Dependencies
```bash
# Update Angular-related packages
npm update primeng@16
```

### 1.4 Breaking Changes to Address
1. **TypeScript 4.9+** requirement
2. **Node.js 16+** requirement
3. **Standalone APIs** stabilized

## Phase 2: Angular 16 → 17

### 2.1 Major Updates
```bash
ng update @angular/core@17 @angular/cli@17
```

### 2.2 Key Features in Angular 17
- **New Application Builder** (esbuild + Vite)
- **New Control Flow** (`@if`, `@for`, `@switch`)
- **View Transitions API**
- **Standalone ng-new collection**

### 2.4 Build Configuration Update (Optional)
Angular 17 introduces a new application builder for better performance. This is optional and can be done later:
```json
{
  "build": {
    "builder": "@angular-devkit/build-angular:application",
    "options": {
      "browser": "src/main.ts",
      "index": "src/index.html"
    }
  }
}
```

**Note**: Keep current build configuration if it's working well.

## Phase 3: Angular 17 → 18

### 3.1 Update to Angular 18
```bash
ng update @angular/core@18 @angular/cli@18
```

### 3.2 Key Features in Angular 18
- **Built-in control flow stable**
- **Event replay for SSR** 
- **Improved hydration**
- **New lifecycle hooks**
- **Better performance optimizations**

### 3.3 Update Dependencies
```bash
# Update major dependencies
npm update primeng@18
npm update typescript@5.4
```

## Third-Party Dependencies Updates

### PrimeNG Updates
Your project heavily uses PrimeNG. Update strategy:
```bash
# Check current version compatibility
npm ls primeng

# Update to latest compatible version
npm update primeng@latest

# Update theme imports in angular.json if needed
```

### Chart.js and Dependencies
```bash
npm update chart.js@latest
npm update ngx-spinner@latest
npm update rxjs@latest
```

## Future Modernization Options (For Reference Only)

### Standalone Components Migration (Future Task)
```typescript
// Current Module-based Component
@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html'
})
export class UserListComponent {}

// Future Standalone Component
@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule],
  templateUrl: './user-list.component.html'
})
export class UserListComponent {}
```

### New Control Flow Syntax (Future Task)
```html
<!-- Current Syntax -->
<div *ngIf="users.length > 0; else noUsers">
  <div *ngFor="let user of users; trackBy: trackByFn">
    {{ user.name }}
  </div>
</div>
<ng-template #noUsers>No users found</ng-template>

<!-- New Syntax (Angular 17+) -->
@if (users.length > 0) {
  @for (user of users; track user.id) {
    <div>{{ user.name }}</div>
  }
} @else {
  <div>No users found</div>
}
```

### Modern Routing (Future Task)
```typescript
// Future routing with standalone components
export const routes: Routes = [
  {
    path: 'users',
    loadComponent: () => import('./user-list/user-list.component').then(c => c.UserListComponent)
  }
];
```

## Build Configuration Updates

### Update angular.json for Performance (Optional)
```json
{
  "build": {
    "builder": "@angular-devkit/build-angular:application",
    "options": {
      "outputPath": "dist/bs-wallet-admin",
      "index": "src/index.html",
      "browser": "src/main.ts",
      "polyfills": ["zone.js"],
      "tsConfig": "tsconfig.app.json",
      "assets": ["src/favicon.ico", "src/assets"],
      "styles": [
        "src/styles.scss",
        "node_modules/primeng/resources/themes/saga-blue/theme.css",
        "node_modules/primeng/resources/primeng.min.css"
      ],
      "budgets": [
        {
          "type": "initial",
          "maximumWarning": "2mb",
          "maximumError": "5mb"
        }
      ]
    }
  }
}
```

## Testing and Validation

### 1. Build Testing
```bash
# Test all build configurations
npm run build-prod
npm run build-uat
npm run build-preprod
npm run build-qa
npm run build-k8s
```

### 2. Run Tests
```bash
# Run unit tests
npm test

# Run e2e tests (if available)
npm run e2e
```

### 3. Manual Testing Checklist
- [ ] Authentication flow works
- [ ] Customer management features
- [ ] Transaction history loading
- [ ] Dashboard charts render correctly
- [ ] All PrimeNG components display properly
- [ ] Responsive layout works
- [ ] All environment builds work

## Common Issues and Solutions

### 1. TypeScript Compilation Errors
```bash
# Update TypeScript
npm update typescript@latest

# Fix strict mode issues
# Update tsconfig.json with proper types
```

### 2. PrimeNG Theme Issues
```bash
# Update theme imports in angular.json
# Check for breaking changes in PrimeNG documentation
```

### 3. Build Bundle Size Issues
```bash
# Analyze bundle
npm run build -- --stats-json
npx webpack-bundle-analyzer dist/bs-wallet-admin/stats.json
```

### 4. Dependency Conflicts
```bash
# Check for peer dependency issues
npm ls
npm audit fix
```

## Post-Upgrade Optimization (Optional)

### 1. Performance Improvements
- Analyze bundle size and optimize imports
- Use trackBy functions in *ngFor loops
- Ensure OnPush change detection where appropriate

### 2. Code Quality
- Update ESLint configuration for new Angular version
- Review and update TypeScript strict mode settings
- Remove any deprecated API usage

## Rollback Plan

If issues arise:
```bash
# Restore from backups
cp package.json.backup package.json
cp package-lock.json.backup package-lock.json
cp angular.json.backup angular.json
npm install
```

Keep the old package.json and node_modules as backup until upgrade is validated.
