import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';

import { CreateMappingComponent } from './create-mapping/create-mapping.component';
import { TransactionFeatureMappingListComponent } from './transaction-feature-mapping-list/transaction-feature-mapping-list.component';
import { TransactionFeatureMappingRoutingModule } from './transaction-feature-mapping-routing.module';

@NgModule({
  declarations: [TransactionFeatureMappingListComponent, CreateMappingComponent],
  imports: [
    CommonModule,
    FormsModule,
    TransactionFeatureMappingRoutingModule,
    ReactiveFormsModule,
    RouterModule,
    SharedModule,
  ],
})
export class TransactionFeatureMappingModule {}
