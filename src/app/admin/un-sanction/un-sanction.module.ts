import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UnSanctionRoutingModule } from './un-sanction-routing.module';
import { UnSanctionListComponent } from './un-sanction-list/un-sanction-list.component';
import { UnSanctionFormComponent } from './un-sanction-form/un-sanction-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { ConfirmationService } from 'primeng/api';

@NgModule({
  declarations: [UnSanctionListComponent, UnSanctionFormComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    UnSanctionRoutingModule,
    SharedModule,
  ],
  providers: [ConfirmationService],
})
export class UnSanctionModule {}
