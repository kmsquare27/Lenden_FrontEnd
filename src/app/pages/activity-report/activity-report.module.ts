import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule } from '@angular/forms';

// PrimeNG Modules
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';

// Custom Components
import { DynamicFilterModule } from '../../components/dynamic-filter/dynamic-filter.module';
import { DynamicTableModule } from '../../components/dynamic-table/dynamic-table.module';
import { ActivityReportComponent } from './activity-report.component';

// Services
import { MockDataService } from '../../services/mock-data.service';

const routes: Routes = [
  {
    path: '',
    component: ActivityReportComponent,
  },
];

@NgModule({
  declarations: [ActivityReportComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes),
    OverlayPanelModule,
    ConfirmDialogModule,
    DynamicFilterModule,
    DynamicTableModule,
  ],
  providers: [MockDataService, ConfirmationService],
})
export class ActivityReportModule {}
