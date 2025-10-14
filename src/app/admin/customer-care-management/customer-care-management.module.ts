import { NgModule } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { CustomerCareManagementRoutingModule } from './customer-care-management-routing.module';
import { CustomerCareManagementComponent } from './customer-care-management.component';
import { UserListComponent } from './user-list/user-list.component';
import { UserDetailsComponent } from './user-details/user-details.component';
import { DetailsTabComponent } from './user-details/details-tab/details-tab.component';
import { ProfileLimitTabComponent } from './user-details/profile-limit-tab/profile-limit-tab.component';
import { KycInfoTabComponent } from './user-details/kyc-info-tab/kyc-info-tab.component';
import { DeviceInfoTabComponent } from './user-details/device-info-tab/device-info-tab.component';
import { TransactionHistoryTabComponent } from './user-details/transaction-history-tab/transaction-history-tab.component';
import { OperatorActivityTabComponent } from './user-details/operator-activity-tab/operator-activity-tab.component';
import { TokenizationInfoTabComponent } from './user-details/tokenization-info-tab/tokenization-info-tab.component';
import { BlockStatusTabComponent } from './user-details/block-status-tab/block-status-tab.component';
import { ResetPinHistoryTabComponent } from './user-details/reset-pin-history-tab/reset-pin-history-tab.component';
import { KeyFilterModule } from 'primeng/keyfilter';
import { SharedModule } from 'src/app/shared/shared.module';
import { SkeletonModule } from 'primeng/skeleton';
import { DialogModule } from 'primeng/dialog';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { MenuModule } from 'primeng/menu';
import { TableModule } from 'primeng/table';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ComplainInfoTabComponent } from './user-details/complain-info-tab/complain-info-tab.component';
import { CreateComplaintModalComponent } from './user-details/complain-info-tab/create-complaint-modal/create-complaint-modal.component';
import { ComplaintDetailsModalComponent } from './user-details/complain-info-tab/complaint-details-modal/complaint-details-modal.component';
import { AuditLogTabComponent } from './user-details/audit-log-tab/audit-log-tab.component';

@NgModule({
   declarations: [
    CustomerCareManagementComponent,
    UserListComponent,
    UserDetailsComponent,
    DetailsTabComponent,
    ProfileLimitTabComponent,
    KycInfoTabComponent,
    DeviceInfoTabComponent,
    TransactionHistoryTabComponent,
    OperatorActivityTabComponent,
    TokenizationInfoTabComponent,
    BlockStatusTabComponent,
    ResetPinHistoryTabComponent,
    ComplainInfoTabComponent,
    CreateComplaintModalComponent,
    ComplaintDetailsModalComponent,
    AuditLogTabComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CustomerCareManagementRoutingModule,
    CalendarModule,
    DropdownModule,
    InputTextModule,
    InputTextareaModule,
    ButtonModule,
    TooltipModule,
    UIComponentModule,
    SharedModule,
    KeyFilterModule,
    SkeletonModule,
    DialogModule,
    OverlayPanelModule,
    MenuModule,
    TableModule,
    ConfirmDialogModule,
    ToastModule
  ],
  providers: [ConfirmationService, DecimalPipe]
})
export class CustomerCareManagementModule { }
