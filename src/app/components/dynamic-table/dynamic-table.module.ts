import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DynamicTableComponent } from './dynamic-table.component';
import { PropertyNamePipe } from './pipes/property-name.pipe';
import { JsonViewerModalComponent } from '../json-viewer-modal/json-viewer-modal.component';
import { SharedModule } from 'src/app/shared/shared.module';

// PrimeNG Modules
import { TableModule } from 'primeng/table';
import { SkeletonModule } from 'primeng/skeleton';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { DynamicDialogModule } from 'primeng/dynamicdialog';

@NgModule({
  declarations: [DynamicTableComponent, PropertyNamePipe, JsonViewerModalComponent],
  imports: [
    CommonModule, 
    FormsModule,
    TableModule,
    SkeletonModule,
    ButtonModule,
    TooltipModule,
    DynamicDialogModule,
    SharedModule
  ],
  exports: [DynamicTableComponent, PropertyNamePipe],
})
export class DynamicTableModule {}
