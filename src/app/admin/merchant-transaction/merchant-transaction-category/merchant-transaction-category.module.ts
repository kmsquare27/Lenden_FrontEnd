import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { ConfirmationService } from 'primeng/api';
import { MerchantTransactionCategoryFormComponent } from './merchant-transaction-category-form/merchant-transaction-category-form.component';
import { MerchantTransactionCategoryListComponent } from './merchant-transaction-category-list/merchant-transaction-category-list.component';
import { MerchantTransactionCategoryRoutingModule } from './merchant-transaction-category-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    MerchantTransactionCategoryListComponent,
    MerchantTransactionCategoryFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    MerchantTransactionCategoryRoutingModule,
    SharedModule,
  ],
  providers: [ConfirmationService],
})
export class MerchantTransactionCategoryModule {}
