import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActvityListComponent } from './actvity-list/actvity-list.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule } from '@angular/forms';
import { ActvityRoutingModule } from './actvity-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';
@NgModule({
  declarations: [ActvityListComponent],
  imports: [
    CommonModule,
    UIComponentModule,
    FormsModule,
    ActvityRoutingModule,
    SharedModule,
  ],
})
export class ActivitylogModule {}
