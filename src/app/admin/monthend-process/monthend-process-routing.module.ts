import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { MonthendProcessListComponent } from "./monthend-process-list/monthend-process-list.component";
import { MonthendProcessExecuteComponent } from "./monthend-process-execute/monthend-process-execute.component";

const routes: Routes = [
  {
    path: '',
    component: MonthendProcessListComponent
  },
  {
    path: 'execute',
    component: MonthendProcessExecuteComponent
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MonthendProcessRoutingModule { }
