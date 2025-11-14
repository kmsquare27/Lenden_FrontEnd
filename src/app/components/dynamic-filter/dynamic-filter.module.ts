import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { DynamicFilterComponent } from './dynamic-filter.component';
import { DynamicFilterService } from './dynamic-filter.service';

// PrimeNG Modules
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { KeyFilterModule } from 'primeng/keyfilter';

@NgModule({
  declarations: [DynamicFilterComponent],
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    DropdownModule,
    CalendarModule,
    InputTextModule,
    ButtonModule,
    KeyFilterModule
  ],
  exports: [DynamicFilterComponent],
  providers: [DynamicFilterService],
})
export class DynamicFilterModule {}
