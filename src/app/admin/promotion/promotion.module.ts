import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PromotionListComponent } from './promotion-list/promotion-list.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PromotionRoutingModule } from './promotion-routing.module';
import { BannerFormComponent } from './banner-form/banner-form.component';
import { BannerDetailsComponent } from './banner-details/banner-details.component';
import { ImageModule } from 'primeng/image';
import { SharedModule } from 'src/app/shared/shared.module';
import { NgxEditorModule } from 'ngx-editor'; 
import { DatePipe } from '@angular/common';

@NgModule({
  declarations: [
    PromotionListComponent,
    BannerFormComponent,
    BannerDetailsComponent,
  ],
  imports: [
    CommonModule,
    UIComponentModule,
    FormsModule,
    ImageModule,
    ReactiveFormsModule,
    PromotionRoutingModule,
    SharedModule,
    NgxEditorModule,
  ],
  providers: [
    DatePipe, 
  ],
})
export class PromotionModule {}
