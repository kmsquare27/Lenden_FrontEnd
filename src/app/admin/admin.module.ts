import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { AdminRoutingModule } from './admin-routing.module';
import { AdminHomeComponent } from './admin-home.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AppLayoutModule } from '../layout/app.layout.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { UIComponentModule } from '../uicomponent/uicomponent.module';
import { ChartModule } from 'primeng/chart';
//component

@NgModule({
  declarations: [
    DashboardComponent,
    AdminHomeComponent,
  ],
  imports: [
    AppLayoutModule,
    ReactiveFormsModule,
    SharedModule,
    UIComponentModule,
    ChartModule,
    AdminRoutingModule,
    CommonModule
  ],
  providers: [
    ConfirmationService
  ]
})
export class AdminModule { }
