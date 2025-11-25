import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxEditorModule } from 'ngx-editor';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from 'src/app/shared/shared.module';

import { UnSanctionFormComponent } from './un-sanction-form/un-sanction-form.component';
import { UnSanctionListComponent } from './un-sanction-list/un-sanction-list.component';
import { UnSanctionRoutingModule } from './un-sanction-routing.module';

@NgModule({
  declarations: [UnSanctionListComponent, UnSanctionFormComponent],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, UnSanctionRoutingModule, SharedModule, NgxEditorModule],
  providers: [ConfirmationService, DatePipe],
})
export class UnSanctionModule {}
