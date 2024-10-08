import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UssdMenuRoutingModule } from './ussd-menu-routing.module';
import {MenuListComponent} from "./menu-list/menu-list.component";
import {TableModule} from "primeng/table";
import {CheckboxModule} from "primeng/checkbox";
import {DropdownModule} from "primeng/dropdown";
import {InputTextModule} from "primeng/inputtext";
import {ReactiveFormsModule} from "@angular/forms";
import {UIComponentModule} from "../../uicomponent/uicomponent.module";
import { MenuFormComponent } from './menu-form/menu-form.component';



@NgModule({
  declarations: [
    MenuListComponent,
    MenuFormComponent,
  ],
  imports: [
    CommonModule,
    UssdMenuRoutingModule,
    TableModule,
    CheckboxModule,
    DropdownModule,
    InputTextModule,
    ReactiveFormsModule,
    UIComponentModule
  ]
})
export class UssdMenuModule { }
