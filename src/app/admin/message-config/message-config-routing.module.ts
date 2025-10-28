import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MessageConfigFormComponent } from './message-config-form/message-config-form.component';
import { MessageConfigListComponent } from './message-config-list/message-config-list.component';

const routes: Routes = [
  {
    path: '',
    component: MessageConfigListComponent,
    data: { breadcrumb: 'Message Config' },
  },
  { path: 'create', component: MessageConfigFormComponent },
  { path: 'edit/:id', component: MessageConfigFormComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MessageConfigRoutingModule {}
