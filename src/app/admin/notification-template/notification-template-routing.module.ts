import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NotificationTemplateListComponent } from './notification-template-list/notification-template-list.component';
import { NotificationTemplateFormComponent } from './notification-template-form/notification-template-form.component';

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
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class NotificationTemplateRoutingModule { }
