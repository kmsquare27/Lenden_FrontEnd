import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppConfigurationRoutingModule } from './app-configuration-routing.module';
import { AppConfigListComponent } from './app-config-list/app-config-list.component';
import { AppConfigFormComponent } from './app-config-form/app-config-form.component';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DropdownModule } from 'primeng/dropdown';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { DynamicDialogModule } from 'primeng/dynamicdialog';

@NgModule({
  declarations: [
    AppConfigListComponent,
    AppConfigFormComponent
  ],
  imports: [
    CommonModule,
    AppConfigurationRoutingModule,
    ReactiveFormsModule,
    InputTextModule,
    InputTextareaModule,
    DropdownModule,
    CheckboxModule,
    ButtonModule,
    TableModule,
    TagModule,
    FormsModule,
    DialogModule,
    DynamicDialogModule
  ]
})
export class AppConfigurationModule { }
