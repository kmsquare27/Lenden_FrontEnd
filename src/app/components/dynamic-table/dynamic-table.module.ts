import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DynamicTableComponent } from './dynamic-table.component';
import { PropertyNamePipe } from './pipes/property-name.pipe';

@NgModule({
  declarations: [DynamicTableComponent, PropertyNamePipe],
  imports: [CommonModule, FormsModule],
  exports: [DynamicTableComponent, PropertyNamePipe],
})
export class DynamicTableModule {}
