import { NgModule } from '@angular/core';
import {RouterModule, Routes} from "@angular/router";
import {OptionListComponent} from "./option-list/option-list.component";
import {OptionFormComponent} from "./option-form/option-form.component";

const routes: Routes = [
  {
    path: '',
    component: OptionListComponent
  },
  {
    path: 'create',
    component: OptionFormComponent
  },
  {
    path: 'edit/:id',
    component: OptionFormComponent
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OptionRoutingModule { }
