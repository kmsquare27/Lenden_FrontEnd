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
import { FormsModule } from '@angular/forms';

@NgModule({
  declarations: [EnumToValuePipe, KeyToLabelPipe, CustomCalendarComponent, BreadcrumbComponent, SafeHtmlPipePipe, CameltoTitleCasePipe, TruncateCopyDirective],
  imports: [UIComponentModule, FormsModule, CommonModule, BreadcrumbModule],
  exports: [EnumToValuePipe, KeyToLabelPipe, CustomCalendarComponent, BreadcrumbComponent, SafeHtmlPipePipe, CameltoTitleCasePipe, TruncateCopyDirective],
  providers: [MessageService],
})
export class SharedModule {}
