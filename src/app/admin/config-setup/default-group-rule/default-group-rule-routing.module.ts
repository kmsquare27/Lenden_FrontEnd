import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DefaultGroupRuleListComponent } from './default-group-rule-list/default-group-rule-list.component';

const routes: Routes = [
  {
    path: '',
    component: DefaultGroupRuleListComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DefaultGroupRuleRoutingModule {}
