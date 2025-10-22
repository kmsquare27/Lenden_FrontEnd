import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FraudRuleListComponent } from './fraud-rule-list/fraud-rule-list.component';
import { ASC } from 'src/app/config/navigation.constants';
import { ConfigFraudRuleComponent } from './config-fraud-rule/config-fraud-rule.component';
import { SuspiciousWalletListComponent } from './suspicious-wallet-list/suspicious-wallet-list.component';
import { SuspiciouswalletdetailsComponent } from './suspiciouswalletdetails/suspiciouswalletdetails.component';

const routes: Routes = [
  {
    path: 'list',
    component: FraudRuleListComponent,
    data: {
      defaultSort: 'id,' + ASC,
      breadcrumb: 'All Rules',
    },
  },
  {
    path: 'create',
    component: ConfigFraudRuleComponent,
  },
  {
    path: 'edit/:id',
    component: ConfigFraudRuleComponent,
  },
  {
    path: 'suspicious-list',
    component: SuspiciousWalletListComponent,
    data: { breadcrumb: 'Suspicious Wallets' },
  },
  {
    path: 'suspicious-wallet-details/:id',
    component: SuspiciouswalletdetailsComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FraudManagementRoutingModule {}
