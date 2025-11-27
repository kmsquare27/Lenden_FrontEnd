import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxEditorModule } from 'ngx-editor';
import { SharedModule } from 'src/app/shared/shared.module';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';

import { TermsConditionFormComponent } from './terms-condition-form/terms-condition-form.component';
import { TermsConditionListComponent } from './terms-condition-list/terms-condition-list.component';
import { TermsConditionRoutingModule } from './terms-condition-routing.module';

@NgModule({
  declarations: [TermsConditionListComponent, TermsConditionFormComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    NgxEditorModule,
    SharedModule,
    TermsConditionRoutingModule,
  ],
})
export class TermsConditionModule {}
