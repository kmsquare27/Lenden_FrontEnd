import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';   
import { NotificationTemplateRoutingModule } from './notification-template-routing.module';
import { NotificationTemplateListComponent } from './notification-template-list/notification-template-list.component';
import { NotificationTemplateFormComponent } from './notification-template-form/notification-template-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { PushNotificationListComponent } from './push-notification/push-notification-list/push-notification-list.component';
import { PushNotificationFormComponent } from './push-notification/push-notification-form/push-notification-form.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { NgxEditorModule } from 'ngx-editor';
import { DatePipe } from '@angular/common';
import { PushNotificationDetailsComponent } from './push-notification/push-notification-details/push-notification-details.component';
import { PushNotificationConfigListComponent } from './push-notification/push-notification-config-list/push-notification-config-list.component';
import { PushNotificationConfigFormComponent } from './push-notification/push-notification-config-form/push-notification-config-form.component';
import { TagModule } from 'primeng/tag';
import { SMSHistoryComponent } from './sms-history/sms-history.component';
@NgModule({
  declarations: [
    NotificationTemplateListComponent,
    NotificationTemplateFormComponent,
    PushNotificationListComponent,
    PushNotificationFormComponent,
    PushNotificationDetailsComponent,
    PushNotificationConfigListComponent,
    PushNotificationConfigFormComponent,
    SMSHistoryComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    NotificationTemplateRoutingModule,
    SharedModule,
    InputTextareaModule,
    NgxEditorModule,
    DialogModule,
    TagModule,
  ],
  providers: [DatePipe],
})
export class NotificationTemplateModule {}
