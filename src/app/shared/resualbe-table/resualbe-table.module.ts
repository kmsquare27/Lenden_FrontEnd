import { NgModule } from '@angular/core';
import {
  CommonModule,
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
  PercentPipe,
} from '@angular/common';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { TooltipModule } from 'primeng/tooltip';

import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { DynamicTableComponentComponent } from './dynamic-table-component/dynamic-table-component.component';
import { DynamicTablePipe } from './dynamic-table.pipe';

@NgModule({
  declarations: [DynamicTableComponentComponent, DynamicTablePipe],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    DropdownModule,
    CalendarModule,
    OverlayPanelModule,
    TooltipModule,
  ],
  providers: [DatePipe, CurrencyPipe, DecimalPipe, PercentPipe],
  exports: [DynamicTableComponentComponent, DynamicTablePipe],
})
export class ResualbeTableModule {}
