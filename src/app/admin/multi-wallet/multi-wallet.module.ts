import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MultiWalletChargeConfigListComponent } from './multi-wallet-charge-config/multi-wallet-charge-config-list/multi-wallet-charge-config-list.component';
import { MultiWalletChargeConfigCreateComponent } from './multi-wallet-charge-config/multi-wallet-charge-config-create/multi-wallet-charge-config-create.component';
import { MultiWalletRoutes } from './multi-wallet-routing';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AccordionModule } from 'primeng/accordion';
import { DialogModule } from 'primeng/dialog';
import { SharedModule } from 'src/app/shared/shared.module';
import { MultiWalletChargeConfigDetailsComponent } from './multi-wallet-charge-config/multi-wallet-charge-config-details/multi-wallet-charge-config-details.component';
import { MultiWalletFeatureConfigCreateComponent } from './multi-wallet-feature-config/multi-wallet-feature-config-create/multi-wallet-feature-config-create.component';
import { MultiWalletFeatureConfigDetailsComponent } from './multi-wallet-feature-config/multi-wallet-feature-config-details/multi-wallet-feature-config-details.component';
import { MultiWalletFeatureConfigListComponent } from './multi-wallet-feature-config/multi-wallet-feature-config-list/multi-wallet-feature-config-list.component';
import { MultiWalletWalletsCreateComponent } from './multi-wallet-wallets/multi-wallet-wallets-create/multi-wallet-wallets-create.component';
import { MultiWalletWalletsDetailsComponent } from './multi-wallet-wallets/multi-wallet-wallets-details/multi-wallet-wallets-details.component';
import { MultiWalletWalletsListComponent } from './multi-wallet-wallets/multi-wallet-wallets-list/multi-wallet-wallets-list.component';

@NgModule({
  declarations: [
    MultiWalletChargeConfigListComponent,
    MultiWalletChargeConfigCreateComponent,
    MultiWalletChargeConfigDetailsComponent,
    MultiWalletFeatureConfigCreateComponent,
    MultiWalletFeatureConfigDetailsComponent,
    MultiWalletFeatureConfigListComponent,
    MultiWalletWalletsCreateComponent,
    MultiWalletWalletsDetailsComponent,
    MultiWalletWalletsListComponent
  ],
  imports: [
    CommonModule,
    MultiWalletRoutes,
    UIComponentModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule,
    AccordionModule,
    DialogModule,]
})
export class MultiWalletModule { }
