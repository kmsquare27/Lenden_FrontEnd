import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { PrefundRoutingModule } from './prefund-routing.module';
import { CreatePrefundComponent } from './create-prefund/create-prefund.component';
import { PrefundListComponent } from './prefund-list/prefund-list.component';
import { PrefundDetailsComponent } from './prefund-details/prefund-details.component';

// PrimeNG Modules
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { SkeletonModule } from 'primeng/skeleton';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { TooltipModule } from 'primeng/tooltip';
import { RippleModule } from 'primeng/ripple';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { KeyFilterModule } from 'primeng/keyfilter';

// Shared Module
import { SharedModule } from '../../shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

@NgModule({
  declarations: [
    CreatePrefundComponent,
    PrefundListComponent,
    PrefundDetailsComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PrefundRoutingModule,
    SharedModule,
    UIComponentModule,

    // PrimeNG Modules
    ButtonModule,
    InputTextModule,
    InputTextareaModule,
    DropdownModule,
    CalendarModule,
    TableModule,
    DialogModule,
    SkeletonModule,
    OverlayPanelModule,
    TooltipModule,
    RippleModule,
    DynamicDialogModule,
    InputNumberModule,
    KeyFilterModule,
  ],
})
export class PrefundModule {}
