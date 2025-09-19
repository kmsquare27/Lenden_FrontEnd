import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MenuAddRoutingModule } from './menu-add-routing.module';
import { AddMenuComponent } from './add-menu/add-menu.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SubMenuAddComponent } from './sub-menu-add/sub-menu-add.component';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { ApiPermissionAddComponent } from './api-permission-add/api-permission-add.component';
import { MenuListComponent } from './menu-list/menu-list.component';
import { MenudetailsComponent } from './menudetails/menudetails.component';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { RippleModule } from 'primeng/ripple';
import { RouterModule } from '@angular/router';
import { DialogModule } from 'primeng/dialog';

@NgModule({
  declarations: [
    AddMenuComponent,
    SubMenuAddComponent,
    ApiPermissionAddComponent,
    MenuListComponent,
    MenudetailsComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    MenuAddRoutingModule,
    ReactiveFormsModule,
    UIComponentModule,
    TableModule,
    ButtonModule,
    CardModule,
    ProgressSpinnerModule,
    RippleModule,
    RouterModule,
    DialogModule,
  ],
})
export class MenuAddModule {}
