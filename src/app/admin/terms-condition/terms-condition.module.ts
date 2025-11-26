import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TermsConditionRoutingModule } from './terms-condition-routing.module';
import { TermsConditionListComponent } from './terms-condition-list/terms-condition-list.component';
import { TermsConditionFormComponent } from './terms-condition-form/terms-condition-form.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { NgxEditorModule } from 'ngx-editor';
import { SharedModule } from 'src/app/shared/shared.module';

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
