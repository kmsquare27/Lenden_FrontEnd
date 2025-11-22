# DotPay Wallet Admin Frontend - Project Context

## Overview
Large-scale Angular 19 admin dashboard for a fintech/wallet application that has been successfully upgraded from Angular 15 to Angular 19 and PrimeNG 15 to PrimeNG 19.

## Technology Stack

### Core Framework
- **Angular**: v19.2.15 (upgraded from v15)
- **Angular CLI**: v19.2.17
- **TypeScript**: Latest compatible version
- **Node.js**: v18 (Docker build)

### UI Framework & Styling
- **PrimeNG**: v19.0.0 (upgraded from v15)
- **@primeng/themes**: v19.0.0 (new theming system with Aura preset)
- **PrimeIcons**: v6.0.1
- **TailwindCSS**: Utility-first styling
- **Bootstrap**: v5.2.0
- **SCSS**: Custom styling and theming
- **FontAwesome**: v6.7.2
- **Flaticon UIcons**: v3.3.1

### Data Visualization & Charts
- **Chart.js**: v4.3.3
- **ApexCharts**: v3.35.0
- **D3.js**: v7.6.1

### State Management & HTTP
- **RxJS**: v7.8.0
- **NgxWebstorage**: v20.0.0 (local/session storage)
- **NgxSpinner**: v19.0.0 (loading indicators)
- **JWT Decode**: v4.0.0

### File Handling & Utilities
- **ExcelJS**: v4.4.0 (Excel export/import)
- **File-saver**: v2.0.5
- **JSZip**: v3.10.1
- **Lodash**: v4.17.21
- **Moment.js**: v2.30.1
- **Date-fns**: v4.1.0
- **UUID**: v13.0.0

### Security & Encryption
- **Crypto-js**: v4.2.0
- **DOMPurify**: v3.2.3
- **JWT-based authentication**

## Project Architecture

### Module Structure
```
src/app/
├── admin/               # Feature modules (lazy-loaded)
│   ├── customer/        # Customer management
│   ├── merchant/        # Merchant management
│   ├── agent/          # Agent network
│   ├── transaction/    # Transaction management
│   ├── report/         # Reporting modules
│   ├── user/           # User management
│   └── ...             # Other business modules
├── core/               # Core services, guards, interceptors
├── shared/             # Reusable components, pipes, services
├── uicomponent/        # Centralized PrimeNG imports
├── layout/             # App layout components
├── _layout/            # Layout services
├── auth/               # Authentication module
└── main/               # Main/landing module
```

### Routing Architecture
- **Main Routes**: `/admin` (protected), `/auth`, `/main`
- **Lazy Loading**: All feature modules use lazy loading
- **Guard Protection**: `AccountGuard` with role-based access control
- **Breadcrumb Navigation**: Integrated into routing configuration

### HTTP Interceptor Chain (Ordered)
1. **NoCacheInterceptor**: Prevents caching
2. **JwtInterceptor**: Adds authentication headers
3. **RefreshTokenInterceptor**: Handles token refresh
4. **ErrorInterceptor**: Global error handling
5. **LoadingInterceptor**: Loading state management

## Angular 19 Modern Configuration

### App Module Configuration
```typescript
// Modern Angular 19 setup
@NgModule({
  providers: [
    provideHttpClient(withInterceptorsFromDi()),
    provideNgxWebstorage(
      withNgxWebstorageConfig({
        prefix: '',
        separator: '',
        caseSensitive: true,
      }),
      withLocalStorage(),
      withSessionStorage()
    ),
    providePrimeNG({
      theme: {
        preset: Aura,
        options: {
          prefix: 'p',
          darkModeSelector: '.app-dark',
          cssLayer: false,
        },
      },
    }),
  ],
})
```

### Build Configuration
- **Builder**: `@angular-devkit/build-angular:application` (Angular 19)
- **Memory Optimization**: `--max_old_space_size=4096`
- **Multi-environment**: prod, uat, preprod, qa, k8s, alpha

## Business Domain Modules

### Customer Management
- **All Customer List**: Search, filter, pagination
- **Customer Details**: Tab-based navigation
  - Details, Profile Limit, KYC Info, Device Info
  - Transaction History, Operator Activity
  - Tokenization Info, Block Status, Reset PIN History, DPS
- **Customer Onboarding**: Multi-step wizard
- **PIN Reset**: Three-step process
- **KYC Management**: Basic, Intermediate, Graduate levels
- **Status Management**: 12 different account statuses

### Merchant Management
- **Merchant Registration**: Complex approval workflow
- **Settlement Configuration**: Transaction settlement rules
- **Bank Account Management**: Maker-checker approval
- **Payment Gateway**: PGW configuration
- **Signatory Hierarchy**: Multi-level approval chains
- **Charge Configuration**: Fee and commission setup

### Agent Network
- **Agent Registration**: Multi-role agent types
- **DSR (District Sales Representative)**: Regional management
- **PRA (Point of Retail Agent)**: Retail network
- **Distributor Management**: Distribution hierarchy

### Transaction Management
- **Settlement Configuration**: Transaction processing rules
- **Fraud Management**: Rule-based fraud detection
- **CBS Reports**: Core banking system integration
- **eKYC**: Electronic KYC processing
- **Bangla QR**: Local QR payment system

### Reporting & Analytics
- **Customer Reports**: Detailed customer analytics
- **Merchant Reports**: Merchant performance metrics
- **Wallet Balance**: Real-time balance tracking
- **Transaction History**: Comprehensive audit trails
- **Mobile Recharge**: Mobile top-up transactions

## UI/UX Patterns

### Design System
- **Primary Theme**: Aura theme with blue primary colors
- **Status Colors**: Semantic color coding (green/red/blue badges)
- **Card Layout**: White cards with subtle shadows
- **Responsive Design**: Mobile-first approach with TailwindCSS

### Navigation Patterns
- **Tab Navigation**: Horizontal tabs with active states
- **Breadcrumb**: Customer ID + Status badge + Balance
- **Search Interface**: Dropdown filter + text input + action buttons
- **User Avatars**: Circular colored initials

### Data Display
- **Tables**: PrimeNG p-table with lazy loading
- **Pagination**: `[rowsPerPageOptions]="[10, 20, 30, 50, 100]"`
- **Status Badges**: Pill-shaped with semantic colors
- **Currency Format**: Bangladesh Taka (৳) formatting
- **Date Format**: `{{ date | date : "MMM d, y" : "Asia/Dhaka" }}`

### Form Patterns
- **Reactive Forms**: Angular reactive forms with validation
- **Multi-step Wizards**: Step-by-step processes
- **File Upload**: PrimeNG FileUpload with validation
- **Confirmation Dialogs**: Consistent approval/rejection flows

## Customer Care Management Workflow

### User Search & Navigation
1. **Search Interface**: Dropdown filter (All Types) + search input
2. **Results Table**: Name, Account No., NID, PIN Status, DOB, KYC Status
3. **Details Navigation**: Click "Details" → User detail view
4. **User Header**: Customer ID, Status badge, Balance with show/hide

### User Detail Tabs
- **Details**: Personal information (two-column layout)
- **Profile Limit**: Transaction limits and usage
- **KYC Info**: Verification status and documents
- **Device Info**: Device binding and authentication
- **Transaction History**: Complete transaction records
- **Operator Activity**: Admin actions and audit logs
- **Tokenization Info**: Token management
- **Block Status**: Account restrictions
- **Reset PIN History**: PIN reset audit trail
- **DPS**: Deposit/savings account information

### Action Buttons
- **Send Auth Code**: SMS/push notifications
- **Suspend Account**: Temporary suspension
- **Change Status**: Account status modifications
- **Change Account Type**: Account tier changes

## Development Workflows

### Module Generation
```bash
# Create new feature module with routing
ng generate module <name> --routing

# Create component within module
cd <module_name>
ng generate component <component-name>

# Create service in module root
ng g service <service-name> --flat=true --skip-tests=true
```

### Build Commands
```bash
npm run start              # Development server (port 4200)
npm run start-prod         # Production-like server (port 3200)
npm run build-[env]        # Environment-specific builds
npm run check-[env]        # Build and serve for testing
```

### Environment Configuration
- **Environment Files**: `src/environments/env.[environment]`
- **Docker Build**: Environment file replacement during build
- **API Configuration**: Centralized endpoint construction

## Deployment Architecture

### Docker Configuration
```dockerfile
# Multi-stage build
FROM node:18-alpine as build
# Build Angular app with environment-specific configuration
FROM nginx:1.15.8-alpine
# Serve with custom nginx configuration
```

### Environment Support
- **Production**: `build-prod` → `dist/abg-admin-prod`
- **UAT**: `build-uat` → `dist/abg-admin-alpha`  
- **Pre-prod**: `build-preprod` → `dist/abg-admin-preprod`
- **QA**: `build-qa` → `dist/abg-admin-qa`
- **K8s**: `build-k8s` → Kubernetes deployment
- **Alpha**: Development/testing environment

### Key Configuration Files
- **angular.json**: Multi-environment build configurations
- **tailwind.config.js**: TailwindCSS customization
- **docker/nginx.conf**: Production server configuration
- **k8s/service.yml**: Kubernetes service definition

## Service Layer Architecture

### Core Services
- **ApplicationConfigService**: API endpoint construction
- **CommonService**: Shared utilities and query string building
- **AlertService**: Notification and messaging
- **LayoutService**: UI layout state management

### Service Patterns
```typescript
// Standard service constructor pattern
constructor(
  private httpClient: HttpClient,
  private commonService: CommonService,
  private applicationConfigService: ApplicationConfigService
) {}

// HTTP call pattern with full response
this.httpClient.get(endpoint, { observe: 'response' })
```

### Data Models
- **QueryModel**: Standardized query parameters
- **ResponseCodeEnum**: Centralized response codes
- **Customer/Merchant Models**: Typed business entities
- **Filter Models**: Search and filter configurations

## Security Implementation

### Authentication & Authorization
- **JWT Tokens**: Access and refresh token management
- **Role-based Access**: Multi-level permission system
- **Route Guards**: Protected route access
- **Session Management**: Secure session handling

### Data Security
- **Encryption**: AES encryption for sensitive data
- **Input Sanitization**: DOMPurify for XSS prevention
- **HTTPS**: Secure communication
- **CORS**: Cross-origin request security

## Performance Optimizations

### Bundle Optimization
- **Lazy Loading**: All feature modules lazy-loaded
- **Tree Shaking**: Unused code elimination
- **Memory Management**: Large build memory allocation
- **Code Splitting**: Module-based code splitting

### Runtime Performance
- **OnPush Change Detection**: Where applicable
- **Trackby Functions**: Efficient list rendering
- **Async Pipes**: Reactive data handling
- **Subscription Management**: Proper cleanup with Subject

## Testing & Quality

### Testing Setup
- **Jasmine**: Unit testing framework
- **Karma**: Test runner
- **Component Testing**: Component-specific test files
- **Service Testing**: Service layer testing

### Code Quality
- **TypeScript**: Strong typing throughout
- **ESLint**: Code linting (Angular 19 setup)
- **SCSS Linting**: Style consistency
- **Git Hooks**: Pre-commit validation

## Migration Notes (Angular 15 → 19)

### Successfully Upgraded
✅ **Angular Core**: 15 → 19.2.15  
✅ **PrimeNG**: 15 → 19.0.0  
✅ **Build System**: Updated to new application builder  
✅ **HTTP Client**: Migrated to new provider system  
✅ **Theming**: Upgraded to new PrimeNG theme system  
✅ **Dependencies**: All major dependencies updated  

### Key Changes Made
- **HttpClient**: `provideHttpClient(withInterceptorsFromDi())`
- **PrimeNG Config**: `providePrimeNG()` with Aura theme
- **Build Config**: Application builder in angular.json
- **Standalone Components**: Ready for gradual migration
- **Modern APIs**: Using latest Angular 19 features

### Maintained Compatibility
- **Module Architecture**: Kept existing module structure
- **Component Templates**: No breaking template changes
- **Business Logic**: Preserved all business functionality
- **Styling**: Maintained existing design system

This project represents a successful large-scale Angular upgrade with modern architecture patterns, comprehensive business domain coverage, and production-ready deployment configurations.

## Development Environment
- **Node.js**: v18+ recommended
- **NPM**: Latest version
- **IDE**: VS Code with Angular extensions
- **Browser**: Chrome/Edge for development
- **Docker**: For containerized deployment

## Additional Resources
- **PrimeNG 19 Documentation**: https://primeng.org/
- **Angular 19 Documentation**: https://angular.io/
- **TailwindCSS**: https://tailwindcss.com/
- **Chart.js**: https://www.chartjs.org/

---
*Last Updated: October 17, 2025*
*Context gathered and documented for project reference*