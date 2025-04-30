import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NotificationTemplateListComponent } from './notification-template-list/notification-template-list.component';
import { NotificationTemplateFormComponent } from './notification-template-form/notification-template-form.component';
import { PushNotificationListComponent } from './push-notification/push-notification-list/push-notification-list.component';
import { PushNotificationFormComponent } from './push-notification/push-notification-form/push-notification-form.component';
import { PushNotificationDetailsComponent } from './push-notification/push-notification-details/push-notification-details.component';

const routes: Routes = [
  {
    path: 'type/:type',
    component: NotificationTemplateListComponent
  },
  {
    path: 'type/:type/create',
    component: NotificationTemplateFormComponent
  },
  {
    path: 'type/:type/edit/:id',
    component: NotificationTemplateFormComponent
  },
  {
    path: 'push-notification',
    component: PushNotificationListComponent
  },
  {
    path: 'push-notification/create',
    component: PushNotificationFormComponent
  },
  {
    path: 'push-notification/details/:id',
    component: PushNotificationDetailsComponent
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class NotificationTemplateRoutingModule { }
