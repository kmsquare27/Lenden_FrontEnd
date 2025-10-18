import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
    EmptyStateComponent,
  ],
  imports: [UIComponentModule, CommonModule, BreadcrumbModule, FormsModule],
  exports: [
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
    EmptyStateComponent,
    UIComponentModule
  ],
  providers: [MessageService],
})
export class SharedModule {}
