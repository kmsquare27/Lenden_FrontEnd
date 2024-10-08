import { NgModule } from '@angular/core';
import { TransactionCategoryRoutingModule } from './transaction-category-routing.module';
import { TransactionCategoryListComponent } from './transaction-category-list/transaction-category-list.component';
import { TransactionCategoryFormComponent } from './transaction-category-form/transaction-category-form.component';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { ConfirmationService } from 'primeng/api';
import { TransactionFilterComponent } from './transaction-filter/transaction-filter.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    TransactionCategoryListComponent,
    TransactionCategoryFormComponent,
    TransactionFilterComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    TransactionCategoryRoutingModule,
    SharedModule,
  ],
  providers: [ConfirmationService],
})
export class TransactionCategoryModule {}
