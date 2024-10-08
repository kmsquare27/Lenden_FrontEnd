import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FeatureManagementListComponent } from './feature-management-list/feature-management-list.component';



const routes: Routes = [
    { path: '', component : FeatureManagementListComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FeatureManagementRoutingModule { }
