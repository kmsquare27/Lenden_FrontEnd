import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { ImageModule } from 'primeng/image';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FileUploadModule } from 'primeng/fileupload';
import { SliderBannerListComponent } from './slider-banner-list/slider-banner-list.component';
import { SliderRoutingModule } from './slider-banner-routing.module';
import { SliderBannerFormComponent } from './slider-banner-form/slider-banner-form.component';
import { SliderBannerDetailsComponent } from './slider-banner-details/slider-banner-details.component';
import { NgxEditorModule } from 'ngx-editor';


@NgModule({
    declarations: [
        SliderBannerListComponent,
        SliderBannerFormComponent,
        SliderBannerDetailsComponent
    ],
    imports: [
      CommonModule,
      UIComponentModule,
      FormsModule,
      ImageModule,
      ReactiveFormsModule,
      SliderRoutingModule,
      SharedModule,
      NgxEditorModule,
    ],
    providers: [
      DatePipe, 
    ],
  })
  export class SliderModule { }