import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppsettingsListComponent } from './appsettings-list/appsettings-list.component';
import { AppsettingsFormComponent } from './appsettings-form/appsettings-form.component';
import { AppsettingsRoutingModule } from './appsettings-routing.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SettingsDetailsComponent } from './settings-details/settings-details.component';
import { AppsettingsHomeComponent } from './appsettings-home/appsettings-home.component';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { ConfirmationService } from 'primeng/api';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AppSettingsValuePopupComponent } from './app-settings-value-popup/app-settings-value-popup.component';


@NgModule({
  declarations: [
    AppsettingsListComponent,
    AppsettingsFormComponent,
    SettingsDetailsComponent,
    AppsettingsHomeComponent,
    AppSettingsValuePopupComponent
  ],
  providers: [ConfirmationService, TempRequestService],
  imports: [
    CommonModule,
    AppsettingsRoutingModule,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule,
    DynamicDialogModule,
  ]
})
export class ApplicationSettingsModule { }
