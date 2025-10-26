import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NotificationTemplateListComponent } from './notification-template-list/notification-template-list.component';
import { NotificationTemplateFormComponent } from './notification-template-form/notification-template-form.component';
import { PushNotificationListComponent } from './push-notification/push-notification-list/push-notification-list.component';
import { PushNotificationFormComponent } from './push-notification/push-notification-form/push-notification-form.component';
import { PushNotificationDetailsComponent } from './push-notification/push-notification-details/push-notification-details.component';
import { PushNotificationConfigListComponent } from './push-notification/push-notification-config-list/push-notification-config-list.component';
import { PushNotificationConfigFormComponent } from './push-notification/push-notification-config-form/push-notification-config-form.component';
import { SMSHistoryComponent } from './sms-history/sms-history.component';
import { NotificationConfigListComponent } from './notification-config-list/notification-config-list.component';
import { NotificationConfigComponent } from './notification-config/notification-config.component';
import { ConfigDetailsComponent } from './config-details/config-details.component';

const routes: Routes = [
  {
    path: 'type/:type',
    component: NotificationTemplateListComponent,
    data: {
      breadcrumb: 'SMS template',
      breadcrumbParent: 'Notifications Management',
    },
  },
  {
    path: 'type/:type/create',
    component: NotificationTemplateFormComponent,
  },
  {
    path: 'type/:type/edit/:id',
    component: NotificationTemplateFormComponent,
  },
  {
    path: 'push-notification',
    component: PushNotificationListComponent,
    data: { breadcrumb: 'Push', breadcrumbParent: 'Notifications Management' },
  },
  {
    path: 'push-notification/create',
    component: PushNotificationFormComponent,
  },
  {
    path: 'push-notification/details/:id',
    component: PushNotificationDetailsComponent,
  },
  {
    path: 'push-configure',
    component: PushNotificationConfigListComponent,
    data: {
      breadcrumb: 'Push-Notification Config',
      breadcrumbParent: 'Notifications Management',
    },
  },
  {
    path: 'push-configure/create',
    component: PushNotificationConfigFormComponent,
  },
  {
    path: 'push-configure/edit/:id',
    component: PushNotificationConfigFormComponent,
  },
  {
    path: 'SMS-history',
    component: SMSHistoryComponent,
    data: {
      breadcrumb: 'SMS history',
      breadcrumbParent: 'Notifications Management',
    },
  },
  {
    path: 'push-notification/config/list',
    component: NotificationConfigListComponent,
    data: {
      breadcrumb: 'Generic Notification Config',
      breadcrumbParent: 'Notifications Management',
    },
  },
  {
    path: 'push-notification/config/create',
    component: NotificationConfigComponent,
  },
  {
    path: 'push-notification/config/edit/:id',
    component: NotificationConfigComponent,
  },
  {
    path: 'push-notification/notification-config/:id/view',
    component: ConfigDetailsComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class NotificationTemplateRoutingModule {}
