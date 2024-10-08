import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { TransactionPurposeRoutingModule } from './transaction-purpose-routing.module';
import { SharedModule } from 'primeng/api';
import { TransactionPurposeListComponent } from './transaction-purpose-list/transaction-purpose-list.component';
import { TransactionPurposeFormComponent } from './transaction-purpose-form/transaction-purpose-form.component';


@NgModule({
  declarations: [
    TransactionPurposeListComponent,
    TransactionPurposeFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    TransactionPurposeRoutingModule,
    SharedModule,
  ],
  providers: [],
})
export class TransactionPurposeModule { }
