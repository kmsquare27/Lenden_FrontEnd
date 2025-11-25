import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
// PrimeNG Modules
import { KeyFilterModule } from 'primeng/keyfilter';

import { CreatePrefundComponent } from './create-prefund/create-prefund.component';
import { PrefundDetailsComponent } from './prefund-details/prefund-details.component';
import { PrefundListComponent } from './prefund-list/prefund-list.component';
import { PrefundRoutingModule } from './prefund-routing.module';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [CreatePrefundComponent, PrefundListComponent, PrefundDetailsComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PrefundRoutingModule, SharedModule, KeyFilterModule],
})
export class PrefundModule {}
