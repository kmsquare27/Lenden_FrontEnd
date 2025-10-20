import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageService } from 'primeng/api';
import { EnumToValuePipe } from './pipes/enum-to-value.pipe';
import { KeyToLabelPipe } from './pipes/key-to-label.pipe';
import { CustomCalendarComponent } from './components/custom-calendar/custom-calendar.component';
import { UIComponentModule } from '../uicomponent/uicomponent.module';
import { BreadcrumbComponent } from './components/breadcrumb/breadcrumb.component';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { SafeHtmlPipePipe } from './pipes/safe-html-pipe.pipe';
import { CameltoTitleCasePipe } from './pipes/camelto-title-case.pipe';
import { TruncateCopyDirective } from './directives/truncate-copy.directive';
import { TooltipTextComponent } from './components/tooltip-text/tooltip-text.component';
import { DateTimeDisplayComponent } from './components/date-time-display/date-time-display.component';
import { RemarksDisplayComponent } from './components/remarks-display/remarks-display.component';
// import { TableSkeletonComponent } from './components/table-skeleton/table-skeleton.component';
import { EnterSubmitDirective } from './directives/enter-submit.directive';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';

@NgModule({
  declarations: [
    EnumToValuePipe,
    KeyToLabelPipe,
    CustomCalendarComponent,
    BreadcrumbComponent,
    SafeHtmlPipePipe,
    CameltoTitleCasePipe,
    TruncateCopyDirective,
    TooltipTextComponent,
    DateTimeDisplayComponent,
    RemarksDisplayComponent,
    EnterSubmitDirective,
    EmptyStateComponent,
  ],
  imports: [UIComponentModule, CommonModule, BreadcrumbModule],
  exports: [
    EnumToValuePipe,
    KeyToLabelPipe,
    CustomCalendarComponent,
    BreadcrumbComponent,
    SafeHtmlPipePipe,
    CameltoTitleCasePipe,
    TruncateCopyDirective,
    EnterSubmitDirective,
    TooltipTextComponent,
    DateTimeDisplayComponent,
    RemarksDisplayComponent,
    EmptyStateComponent,
  ],
  providers: [MessageService],
})
export class SharedModule {}
