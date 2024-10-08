import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BankInfoListComponent } from './bank-info-list/bank-info-list.component';
import { BankManagementRoutingModule } from './bank-management-routing.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { BankDetailsComponent } from './bank-details/bank-details.component';
import { AddBankComponent } from './add-bank/add-bank.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BranchFormComponent } from './branch-form/branch-form.component';
import { BankFormComponent } from './bank-form/bank-form.component';
import { LinkedBankListComponent } from './linked-bank-list/linked-bank-list.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    BankInfoListComponent,
    BankDetailsComponent,
    AddBankComponent,
    BranchFormComponent,
    BankFormComponent,
    LinkedBankListComponent,
  ],
  imports: [
    CommonModule,
    BankManagementRoutingModule,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
  ],
})
export class BankManagementModule {}
