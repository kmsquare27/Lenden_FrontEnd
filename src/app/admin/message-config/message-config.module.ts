import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { MessageConfigFormComponent } from './message-config-form/message-config-form.component';
import { MessageConfigListComponent } from './message-config-list/message-config-list.component';
import { MessageConfigRoutingModule } from './message-config-routing.module';

@NgModule({
  declarations: [MessageConfigListComponent, MessageConfigFormComponent],
  imports: [
    CommonModule,
    MessageConfigRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
  ],
})
export class MessageConfigModule {}
