import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { TransactionFeatureMappingRoutingModule } from './transaction-feature-mapping-routing.module';
import { TransactionFeatureMappingListComponent } from './transaction-feature-mapping-list/transaction-feature-mapping-list.component';
import { CreateMappingComponent } from './create-mapping/create-mapping.component';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [
    TransactionFeatureMappingListComponent,
    CreateMappingComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    TransactionFeatureMappingRoutingModule,
    UIComponentModule,
    ReactiveFormsModule,
    RouterModule,
  ],
})
export class TransactionFeatureMappingModule {}
