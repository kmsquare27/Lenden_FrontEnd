import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { MessageService } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { RippleModule } from 'primeng/ripple';
import { TooltipModule } from 'primeng/tooltip';
import { UIComponentModule } from '../uicomponent/uicomponent.module';
import { BreadcrumbComponent } from './components/breadcrumb/breadcrumb.component';
import { CustomCalendarComponent } from './components/custom-calendar/custom-calendar.component';
import { DateTimeDisplayComponent } from './components/date-time-display/date-time-display.component';
import { DocumentViewerButtonComponent } from './components/document-viewer-button/document-viewer-button.component';
import { DocumentViewerComponent } from './components/document-viewer/document-viewer.component';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { ReusableDataTableComponent } from './components/reusable-data-table/reusable-data-table.component';
import { AdvancedFilterComponent } from './components/advanced-filter/advanced-filter.component';
import { RequiredLabelDirective } from './directives/required-label.directive';
import { RemarksDisplayComponent } from './components/remarks-display/remarks-display.component';
import { TooltipTextComponent } from './components/tooltip-text/tooltip-text.component';
import { ScrollToRightDirective } from './directives/scroll-to-right.directive';
import { TruncateCopyDirective } from './directives/truncate-copy.directive';
import { CameltoTitleCasePipe } from './pipes/camelto-title-case.pipe';
import { EnumToValuePipe } from './pipes/enum-to-value.pipe';
import { KeyToLabelPipe } from './pipes/key-to-label.pipe';
import { SafeHtmlPipePipe } from './pipes/safe-html-pipe.pipe';

@NgModule({
  declarations: [
    EnumToValuePipe,
    KeyToLabelPipe,
    CustomCalendarComponent,
    BreadcrumbComponent,
    SafeHtmlPipePipe,
    CameltoTitleCasePipe,
    ScrollToRightDirective,
    TruncateCopyDirective,
    RequiredLabelDirective,
    TooltipTextComponent,
    DateTimeDisplayComponent,
    RemarksDisplayComponent,
    EmptyStateComponent,
    ReusableDataTableComponent,
    AdvancedFilterComponent,
    DocumentViewerComponent,
    DocumentViewerButtonComponent,
  ],
  imports: [
    UIComponentModule,
    CommonModule,
    BreadcrumbModule,
    DialogModule,
    ButtonModule,
    RippleModule,
    TooltipModule,
    FormsModule,
  ],
  exports: [
    EnumToValuePipe,
    KeyToLabelPipe,
    CustomCalendarComponent,
    BreadcrumbComponent,
    SafeHtmlPipePipe,
    CameltoTitleCasePipe,
    ScrollToRightDirective,
    TruncateCopyDirective,
    RequiredLabelDirective,
    TooltipTextComponent,
    DateTimeDisplayComponent,
    RemarksDisplayComponent,
    EmptyStateComponent,
    ReusableDataTableComponent,
    AdvancedFilterComponent,
    UIComponentModule,
    DocumentViewerComponent,
    DocumentViewerButtonComponent,
  ],
  providers: [MessageService],
})
export class SharedModule {}
