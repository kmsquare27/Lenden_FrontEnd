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
import { NotificationConfigListComponent } from './notification-config-list/notification-config-list.component';
import { ResuableTableModule } from 'src/app/components/resuable-table/resuable-table.module';
import { NotificationConfigComponent } from './notification-config/notification-config.component';
import { ConfigDetailsComponent } from './config-details/config-details.component';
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
    NotificationConfigListComponent,
    NotificationConfigComponent,
    ConfigDetailsComponent,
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
    ResuableTableModule,
  ],
  providers: [DatePipe],
})
export class NotificationTemplateModule {}
