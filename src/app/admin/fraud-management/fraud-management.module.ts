import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { FraudManagementRoutingModule } from './fraud-management-routing.module';
import { ConfigFraudRuleComponent } from './config-fraud-rule/config-fraud-rule.component';
import { FraudRuleListComponent } from './fraud-rule-list/fraud-rule-list.component';

// PrimeNG Modules
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { TooltipModule } from 'primeng/tooltip';
import { SharedModule } from 'src/app/shared/shared.module';
import { CheckboxModule } from 'primeng/checkbox';
import { SuspiciousWalletListComponent } from './suspicious-wallet-list/suspicious-wallet-list.component';
import { DialogModule } from 'primeng/dialog';
import { RadioButton } from 'primeng/radiobutton';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SuspiciouswalletdetailsComponent } from './suspiciouswalletdetails/suspiciouswalletdetails.component';
import { DialogService } from 'primeng/dynamicdialog';

@NgModule({
  declarations: [
    ConfigFraudRuleComponent,
    FraudRuleListComponent,
    SuspiciousWalletListComponent,
    SuspiciouswalletdetailsComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    FraudManagementRoutingModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    OverlayPanelModule,
    TooltipModule,
    SharedModule,
    CheckboxModule,
    DialogModule,
    RadioButtonModule,
  ],
  providers:[DialogService]
})
export class FraudManagementModule {}
