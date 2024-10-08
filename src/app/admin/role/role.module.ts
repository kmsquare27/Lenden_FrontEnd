import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { RoleRoutingModule } from './role-routing.module';
import { RoleListComponent } from './role-list/role-list.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RoleFormComponent } from './role-form/role-form.component';


@NgModule({
  declarations: [
    RoleListComponent,
    RoleFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    RoleRoutingModule,
    SharedModule
  ],
  providers: [],
})
export class RoleModule { }
