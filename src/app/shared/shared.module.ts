import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { RippleModule } from 'primeng/ripple';
import { TooltipModule } from 'primeng/tooltip';

import { UIComponentModule } from '../uicomponent/uicomponent.module';
import { AdvancedFilterComponent } from './components/advanced-filter/advanced-filter.component';
import { BreadcrumbComponent } from './components/breadcrumb/breadcrumb.component';
import { CustomCalendarComponent } from './components/custom-calendar/custom-calendar.component';
import { DateTimeDisplayComponent } from './components/date-time-display/date-time-display.component';
import { DocumentViewerComponent } from './components/document-viewer/document-viewer.component';
import { DocumentViewerButtonComponent } from './components/document-viewer-button/document-viewer-button.component';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { RemarksDisplayComponent } from './components/remarks-display/remarks-display.component';
import { ReusableDataTableComponent } from './components/reusable-data-table/reusable-data-table.component';
import { StatusBadgeComponent } from './components/status-badge/status-badge.component';
import { TooltipTextComponent } from './components/tooltip-text/tooltip-text.component';
import { RequiredLabelDirective } from './directives/required-label.directive';
import { ScrollToRightDirective } from './directives/scroll-to-right.directive';
import { TruncateCopyDirective } from './directives/truncate-copy.directive';
import { CameltoTitleCasePipe } from './pipes/camelto-title-case.pipe';
import { EnumToValuePipe } from './pipes/enum-to-value.pipe';
import { KeyToLabelPipe } from './pipes/key-to-label.pipe';
import { SafeHtmlPipePipe } from './pipes/safe-html-pipe.pipe';

@NgModule({
  declarations: [
    AdvancedFilterComponent,
    BreadcrumbComponent,
    CameltoTitleCasePipe,
    CustomCalendarComponent,
    DateTimeDisplayComponent,
    DocumentViewerButtonComponent,
    DocumentViewerComponent,
    EmptyStateComponent,
    EnumToValuePipe,
    KeyToLabelPipe,
    RemarksDisplayComponent,
    RequiredLabelDirective,
    ReusableDataTableComponent,
    SafeHtmlPipePipe,
    ScrollToRightDirective,
    StatusBadgeComponent,
    TooltipTextComponent,
    TruncateCopyDirective,
  ],
  imports: [
    BreadcrumbModule,
    ButtonModule,
    CommonModule,
    DialogModule,
    FormsModule,
    RippleModule,
    TooltipModule,
    UIComponentModule,
  ],
  exports: [
    AdvancedFilterComponent,
    BreadcrumbComponent,
    CameltoTitleCasePipe,
    CustomCalendarComponent,
    DateTimeDisplayComponent,
    DocumentViewerButtonComponent,
    DocumentViewerComponent,
    EmptyStateComponent,
    EnumToValuePipe,
    KeyToLabelPipe,
    RemarksDisplayComponent,
    RequiredLabelDirective,
    ReusableDataTableComponent,
    SafeHtmlPipePipe,
    ScrollToRightDirective,
    StatusBadgeComponent,
    TooltipTextComponent,
    TruncateCopyDirective,
    UIComponentModule,
  ],
  providers: [MessageService],
})
export class SharedModule {}
