import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { ImageModule } from 'primeng/image';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TicketRoutingModule } from "./ticket-routing.module";
import { TicketInventoryListComponent } from './ticket-inventory-list/ticket-inventory-list.component';
import { TicketFormComponent } from './ticket-form/ticket-form.component';
import { TicketDetailsComponent } from './ticket-details/ticket-details.component'
import { FileUploadModule } from 'primeng/fileupload';
import { PartnerConfiguratonComponent } from './partner-configuraton/partner-configuraton.component';
import { PartnerFormComponent } from './partner-form/partner-form.component';


@NgModule({
    declarations: [
      TicketInventoryListComponent,
      TicketFormComponent,
      TicketDetailsComponent,
      PartnerConfiguratonComponent,
      PartnerFormComponent
    ],
    imports: [
      CommonModule,
      FormsModule,
      ReactiveFormsModule,
      UIComponentModule,
      SharedModule,
      ImageModule,
      TicketRoutingModule,
      FileUploadModule
    ]
  })
  export class TicketModule { }