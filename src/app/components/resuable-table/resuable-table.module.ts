import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { StatusPipe } from './status.pipe';
import { DynamicTablePipe } from './dynamic-table.pipe';
import { DynamicTableComponent } from './dynamic-table/dynamic-table.component';
import { DyanmicTableService } from './dyanmic-table.service';

@NgModule({
  declarations: [DynamicTableComponent],
  imports: [
    CommonModule,
    UIComponentModule,
    CommonModule,
    FormsModule,
    RouterModule,
    StatusPipe,
    DynamicTablePipe,
  ],
  providers: [DyanmicTableService],
  exports: [DynamicTableComponent, DynamicTablePipe, StatusPipe],
})
export class ResuableTableModule {}
