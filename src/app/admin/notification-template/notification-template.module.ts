import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { NotificationTemplateRoutingModule } from './notification-template-routing.module';
import { NotificationTemplateListComponent } from './notification-template-list/notification-template-list.component';
import { NotificationTemplateFormComponent } from './notification-template-form/notification-template-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';


@NgModule({
  declarations: [
    NotificationTemplateListComponent,
    NotificationTemplateFormComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    NotificationTemplateRoutingModule
  ]
})
export class NotificationTemplateModule { }
