import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DynamicTableComponent } from './dynamic-table.component';
import { PropertyNamePipe } from './pipes/property-name.pipe';

// PrimeNG Modules
import { TableModule } from 'primeng/table';
import { SkeletonModule } from 'primeng/skeleton';

@NgModule({
  declarations: [DynamicTableComponent, PropertyNamePipe],
  imports: [
    CommonModule, 
    FormsModule,
    TableModule,
    SkeletonModule
  ],
  exports: [DynamicTableComponent, PropertyNamePipe],
})
export class DynamicTableModule {}
