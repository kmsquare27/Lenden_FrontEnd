import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { ImageModule } from 'primeng/image';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MonthendProcessListComponent } from './monthend-process-list/monthend-process-list.component';
import { MonthendProcessRoutingModule } from './monthend-process-routing.module';
import { MonthendProcessDetailsComponent } from './monthend-process-details/monthend-process-details.component';
import { DialogService } from 'primeng/dynamicdialog';
import { MonthendProcessExecuteComponent } from './monthend-process-execute/monthend-process-execute.component';


@NgModule({
  declarations: [
    MonthendProcessListComponent,
    MonthendProcessDetailsComponent,
    MonthendProcessExecuteComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    SharedModule,
    ImageModule,
    MonthendProcessRoutingModule
  ],
  providers: [DialogService]
})
export class MonthendProcessModule { }
