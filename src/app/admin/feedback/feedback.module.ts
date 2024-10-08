import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { FeedbackRoutingModule } from './feedback-routing.module';
import { FeedbackListComponent } from './feedback-list/feedback-list.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { RatingModule } from 'primeng/rating';
import { FeedbackDetailsComponent } from './feedback-details/feedback-details.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [FeedbackListComponent, FeedbackDetailsComponent],
  imports: [
    CommonModule,
    FormsModule,
    UIComponentModule,
    RatingModule,
    FeedbackRoutingModule,
    SharedModule,
  ],
})
export class FeedbackModule {}
