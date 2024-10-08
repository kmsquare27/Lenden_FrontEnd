import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CogListComponent } from './cog-list/cog-list.component';
import { CogConfigComponent } from './cog-config/cog-config.component';
import { CogConfigFormComponent } from './cog-config-form/cog-config-form.component'
import { CogConfigDetailsComponent } from './cog-config-details/cog-config-details.component';
import { CogProcessHistoryComponent } from './cog-process-history/cog-process-history.component';
import { CogScheduleServiceComponent } from './cog-schedule-service/cog-schedule-service.component';
import { CogScheduleFormComponent } from './cog-schedule-service/cog-schedule-form/cog-schedule-form.component';


const routes: Routes = [
  { path: '', component: CogListComponent },
  { path: 'cog-config', component: CogConfigComponent },
  { path: 'cog-config/create', component:CogConfigFormComponent},
  { path: 'cog-config/edit/:id', component: CogConfigFormComponent},
  { path: 'cog-config/details/:id', component:CogConfigDetailsComponent},
  { path: 'cog-process-history', component:CogProcessHistoryComponent},
  { path: 'cog-schedule', component:CogScheduleServiceComponent},
  { path: 'cog-schedule/create', component:CogScheduleFormComponent},
  { path: 'cog-schedule/update/:id', component:CogScheduleFormComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CogRoutingModule { }
