import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { DynamicFilterComponent } from './dynamic-filter.component';
import { DynamicFilterService } from './dynamic-filter.service';

@NgModule({
  declarations: [
    DynamicFilterComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule
  ],
  exports: [
    DynamicFilterComponent
  ],
  providers: [
    DynamicFilterService
  ]
})
export class DynamicFilterModule { }
