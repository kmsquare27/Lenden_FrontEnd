import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MenuAddRoutingModule } from './menu-add-routing.module';
import { AddMenuComponent } from './add-menu/add-menu.component';
import { ReactiveFormsModule } from '@angular/forms';
import { SubMenuAddComponent } from './sub-menu-add/sub-menu-add.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { ApiPermissionAddComponent } from './api-permission-add/api-permission-add.component';

@NgModule({
  declarations: [
    AddMenuComponent,
    SubMenuAddComponent,
    ApiPermissionAddComponent,
  ],
  imports: [
    CommonModule,
    MenuAddRoutingModule,
    ReactiveFormsModule,
    UIComponentModule,
  ],
})
export class MenuAddModule {}
