import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {OptionListComponent} from "./option-list/option-list.component";
import { OptionRoutingModule } from './option-routing.module';
import {TableModule} from "primeng/table";
import { OptionFormComponent } from './option-form/option-form.component';
import {CheckboxModule} from "primeng/checkbox";
import {DropdownModule} from "primeng/dropdown";
import {InputTextModule} from "primeng/inputtext";
import {ReactiveFormsModule} from "@angular/forms";
import {UIComponentModule} from "../../uicomponent/uicomponent.module";



@NgModule({
  declarations: [
    OptionListComponent,
    OptionFormComponent
  ],
  imports: [
    CommonModule,
    OptionRoutingModule,
    TableModule,
    CheckboxModule,
    DropdownModule,
    InputTextModule,
    ReactiveFormsModule,
    UIComponentModule

  ]
})
export class OptionModule { }
