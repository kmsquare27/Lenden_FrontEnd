import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { StatusPipe } from './status.pipe';
import { DynamicTablePipe } from './dynamic-table.pipe';
import { DynamicTableComponent } from './dynamic-table/dynamic-table.component';

@NgModule({
  declarations: [
    StatusPipe,
    DynamicTablePipe,
    DynamicTableComponent
  ],
  imports: [CommonModule],
})
export class ResuableTableModule {}
