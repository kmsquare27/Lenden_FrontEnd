import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AdminHomeComponent } from './admin-home.component';
import { ServerErrorComponent } from '../core/server-error/server-error.component';
import { NotFoundComponent } from '../core/not-found/not-found.component';
import { TransactionMonitorDashboardComponent } from './transaction/transaction-monitor/transaction-monitor-dashboard/transaction-monitor-dashboard.component';

const routes: Routes = [
  {
    path: '',
    component: AdminHomeComponent,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        component: DashboardComponent,
        data: { breadcrumb: 'Dashboard', breadcrumbParent: 'Home' },
      },
      {
        path: 'users',
        loadChildren: () =>
          import('./user/user.module').then((m) => m.UserModule),
        data: { breadcrumb: null, breadcrumbParent: 'Admin User and Role' },
      },
      {
        path: 'role',
        loadChildren: () =>
          import('./role/role.module').then((m) => m.RoleModule),
        data: { breadcrumb: null, breadcrumbParent: 'Admin User and Role' },
      },
      {
        path: 'transaction-category',
        loadChildren: () =>
          import(
            './transaction/transaction-category/transaction-category.module'
          ).then((m) => m.TransactionCategoryModule),
        data: {
          breadcrumb: 'Transaction Categories',
          breadcrumbParent: 'Transaction Configuration',
        },
      },
      {
        path: 'transaction-feature',
        loadChildren: () =>
          import(
            './transaction/transaction-feature/transaction-feature.module'
          ).then((m) => m.TransactionFeatureModule),
        data: {
          breadcrumb: 'Transaction Features',
          breadcrumbParent: 'Transaction Configuration',
        },
      },
      {
        path: 'auto-pay-policy',
        loadChildren: () =>
          import(
            './transaction/auto-pay-policy/auto-pay-policy.module'
          ).then((m) => m.AutoPayPolicyModule),
        data: { breadcrumb: 'Customer Auto Pay Policies' },
      },
      {
        path: 'transaction-config-selector',
        loadChildren: () =>
          import(
            './transaction/transaction-config-selector/transaction-config-selector.module'
          ).then((m) => m.TransactionConfigSelectorModule),
        data: {
          breadcrumb: 'Config Selectors',
          breadcrumbParent: 'Developer Settings',
        },
      },
      {
        path: 'transaction-monthly-charge-slab',
        loadChildren: () =>
          import(
            './transaction/transaction-monthly-charge-slab/transaction-monthly-charge-slab.module'
          ).then((m) => m.TransactionMonthlyChargeSlabModule),
        data: {
          breadcrumb: 'Monthly Charge Slab',
          breadcrumbParent: 'Transaction Configuration',
        },
      },
      {
        path: 'transaction-amount-charge-slab',
        loadChildren: () =>
          import(
            './transaction/transaction-amount-charge-slab/transaction-amount-charge-slab.module'
          ).then((m) => m.TransactionAmountChargeSlabModule),
        data: {
          breadcrumb: 'Amount Charge Slab',
          breadcrumbParent: 'Transaction Configuration',
        },
      },
      {
        path: 'limit',
        loadChildren: () =>
          import('./limit-configuration/limit-configuration.module').then(
            (m) => m.LimitConfigurationModule
          ),
        data: {
          breadcrumb: null,
          breadcrumbParent: 'Transaction Configuration',
        },
      },
      {
        path: 'charges-and-gl',
        loadChildren: () =>
          import('./charges-fees/charges-fees.module').then(
            (m) => m.ChargesFeesModule
          ),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'customers',
        loadChildren: () =>
          import('./customer/customer.module').then((m) => m.CustomerModule),
        data: { breadcrumb: null, breadcrumbParent: 'Customer Management' },
      },
      {
        path: 'customer-group',
        loadChildren: () =>
          import('./customer-group/customer-group.module').then(
            (m) => m.CustomerGroupModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Customer Management' },
      },
      {
        path: 'cog',
        loadChildren: () => import('./cog/cog.module').then((m) => m.CogModule),
        data: { breadcrumb: 'Cost of Goods' },
      },
      {
        path: 'ticket',
        loadChildren: () =>
          import('./ticket/ticket.module').then((m) => m.TicketModule),
        data: { breadcrumb: 'BPL Ticket' },
      },
      {
        path: 'payment',
        loadChildren: () =>
          import('./payment/payment.module').then((m) => m.PaymentModule),
        data: { breadcrumb: 'Biller for Donation' },
      },
      {
        path: 'aggregator',
        loadChildren: () =>
          import('./aggregator/aggregator.module').then(
            (m) => m.AggregatorModule
          ),
        data: { breadcrumb: 'Billing Integrations' },
      },
      {
        path: 'billing-integrations',
        loadChildren: () =>
          import('./billing-integration/billing-integration.module').then(
            (m) => m.BillingIntegrationModule
          ),
        data: { breadcrumb: 'Billing Integrations' },
      },
      {
        path: 'biller-management',
        loadChildren: () =>
          import('./billing-management/billing-management.module').then(
            (m) => m.BillingManagementModule
          ),
        data: { breadcrumb: 'Billing' },
      },
      {
        path: 'transaction-purpose',
        loadChildren: () =>
          import('./transaction-purpose/transaction-purpose.module').then(
            (m) => m.TransactionPurposeModule
          ),
      },
      {
        path: 'dynamic-billing',
        loadChildren: () =>
          import('./dynamic-billing/dynamic-billing.module').then(
            (m) => m.DynamicBillingModule
          ),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'ticket',
        loadChildren: () =>
          import('./ticket/ticket.module').then((m) => m.TicketModule),
        data: { breadcrumb: 'BPL Ticket' },
      },
      {
        path: 'account',
        loadChildren: () =>
          import('./account/account.module').then((m) => m.AccountModule),
        data: { breadcrumb: 'Account' },
      },
      {
        path: 'ticket',
        loadChildren: () =>
          import('./ticket/ticket.module').then((m) => m.TicketModule),
        data: { breadcrumb: 'BPL Ticket' },
      },
      {
        path: 'bank',
        loadChildren: () =>
          import('./bank-management/bank-management.module').then(
            (m) => m.BankManagementModule
          ),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'activity',
        loadChildren: () =>
          import('./activitylog/activitylog.module').then(
            (m) => m.ActivitylogModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Reports' },
      },
      {
        path: 'app-settings',
        loadChildren: () =>
          import('./application-settings/application-settings.module').then(
            (m) => m.ApplicationSettingsModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Developer Settings' },
      },
      {
        path: 'emoney',
        loadChildren: () =>
          import('./emoney/emoney.module').then((m) => m.EmoneyModule),
        data: { breadcrumb: null, breadcrumbParent: 'E-Money Management' },
      },
      {
        path: 'campaign',
        loadChildren: () =>
          import('./campaign/campaign.module').then((m) => m.CampaignModule),
        data: { breadcrumb: 'Campaign' },
      },
      {
        path: 'counter-management',
        loadChildren: () =>
          import('./counter-management/counter-management.module').then(
            (m) => m.CounterModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Merchant Management' },
      },
      {
        path: 'monthend-process',
        loadChildren: () =>
          import('./monthend-process/monthend-process.module').then(
            (m) => m.MonthendProcessModule
          ),
        data: { breadcrumb: 'Monthend Process' },
      },
      {
        path: 'merchant',
        loadChildren: () =>
          import('./merchant/merchant.module').then((m) => m.MerchantModule),
        data: { breadcrumb: null, breadcrumbParent: 'Merchant Management' },
      },
      {
        path: 'merchant-group',
        loadChildren: () =>
          import('./merchant-group/merchant-group.module').then(
            (m) => m.MerchantGroupModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Merchant Portal Config' },
      },
      {
        path: 'config-setup',
        loadChildren: () =>
          import('./config-setup/config-setup.module').then(
            (m) => m.ConfigSetupModule
          ),
        data: {
          breadcrumb: null,
          breadcrumbParent: 'Configuration Setup',
        },
      },
      {
        path: 'rate-card',
        loadChildren: () =>
          import('./rate-card/rate-card.module').then((m) => m.RateCardModule),
        data: {
          breadcrumb: 'Rate Card',
          breadcrumbParent: 'Developer Settings',
        },
      },
      {
        path: 'merchant-user-management',
        loadChildren: () =>
          import('./merchant-user/merchantuser.module').then(
            (m) => m.MerchantUserModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Merchant Portal Config' },
      },
      {
        path: 'merchant-bulk-registration',
        loadChildren: () =>
          import(
            './merchant-bulk-registration/merchant-bulk-registration.module'
          ).then((m) => m.MerchantBulkRegistrationModule),
        data: { breadcrumb: 'Merchant Admins' },
      },
      {
        path: 'merchant-transaction-category',
        loadChildren: () =>
          import(
            './merchant-transaction/merchant-transaction-category/merchant-transaction-category.module'
          ).then((m) => m.MerchantTransactionCategoryModule),
        data: { breadcrumb: 'Merchant Transaction Categories' },
      },
      {
        path: 'merchant-transaction-feature',
        loadChildren: () =>
          import(
            './merchant-transaction/merchant-transaction-feature/merchant-transaction-feature.module'
          ).then((m) => m.MerchantTransactionFeatureModule),
        data: { breadcrumb: 'Merchant Transaction Features' },
      },
      {
        path: 'merchant-transaction-config-selector',
        loadChildren: () =>
          import(
            './merchant-transaction/merchant-transaction-config-selector/merchant-transaction-config-selector.module'
          ).then((m) => m.MerchantTransactionConfigSelectorModule),
        data: { breadcrumb: 'Merchant Config Selector' },
      },
      {
        path: 'merchant-transaction-monthly-charge-slab',
        loadChildren: () =>
          import(
            './merchant-transaction/merchant-transaction-monthly-charge-slab/merchant-transaction-monthly-charge-slab.module'
          ).then((m) => m.MerchantTransactionMonthlyChargeSlabModule),
        data: { breadcrumb: 'Merchant Monthly Charge Slab' },
      },
      {
        path: 'merchant-transaction-amount-charge-slab',
        loadChildren: () =>
          import(
            './merchant-transaction/merchant-transaction-amount-charge-slab/merchant-transaction-amount-charge-slab.module'
          ).then((m) => m.MerchantTransactionAmountChargeSlabModule),
        data: { breadcrumb: 'Merchant Amount Charge Slab' },
      },
      {
        path: 'merchant-transaction-limit',
        loadChildren: () =>
          import(
            './merchant-transaction/merchant-transaction-limit-configuration/merchant-transaction-limit-configuration.module'
          ).then((m) => m.MerchantTransactionLimitConfigurationModule),
        data: { breadcrumb: 'Merchant Limit Config' },
      },
      {
        path: 'merchant-transaction-monitor',
        loadChildren: () =>
          import(
            './merchant-transaction/merchant-transaction-monitor/merchant-transaction-monitor.module'
          ).then((m) => m.MerchantTransactionMonitorModule),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'transaction-monitor',
        loadChildren: () =>
          import(
            './transaction/transaction-monitor/transaction-monitor.module'
          ).then((m) => m.TransactionMonitorModule),
        data: {
          breadcrumb: null,
          breadcrumbParent: 'Transaction Configuration',
        },
      },
      {
        path: 'transaction-monitor-dashboard',
        component: TransactionMonitorDashboardComponent,
        data: {
          breadcrumb: 'Transaction Dashboard',
          breadcrumbParent: 'Transaction Configuration',
        },
      },
      {
        path: 'promotion-banner',
        loadChildren: () =>
          import('./promotion/promotion.module').then((m) => m.PromotionModule),
        data: { breadcrumb: null, breadcrumbParent: 'Banner Management' },
      },
      {
        path: 'offer',
        loadChildren: () =>
          import('./offer/offer.module').then((m) => m.OfferModule),
        data: { breadcrumb: 'Offer' },
      },
      {
        path: 'topup',
        loadChildren: () =>
          import('./topup-offer/topup-offer.module').then(
            (m) => m.TopupOfferModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Recharge Configuration' },
      },
      {
        path: 'requests',
        loadChildren: () =>
          import('./maker-checker-request/maker-checker-request.module').then(
            (m) => m.MakerCheckerRequestModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Home' },
      },
      {
        path: 'language',
        loadChildren: () =>
          import('./language/language.module').then((m) => m.LanguageModule),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'feedback',
        loadChildren: () =>
          import('./feedback/feedback.module').then((m) => m.FeedbackModule),
        data: { breadcrumb: null, breadcrumbParent: 'Feedbacks' },
      },
      {
        path: 'report',
        loadChildren: () =>
          import('./report/report.module').then((m) => m.ReportModule),
        data: { breadcrumb: null, breadcrumbParent: 'Reports' },
      },
      {
        path: 'reconciliation',
        loadChildren: () =>
          import('./reconciliation/reconciliation.module').then(
            (m) => m.ReconciliationModule
          ),
        data: {
          breadcrumb: null,
          breadcrumbParent: 'Reconciliation Management',
        },
      },
      {
        path: 'settlement',
        loadChildren: () =>
          import('./settlement/settlement.module').then(
            (m) => m.SettlementModule
          ),
        data: { breadcrumb: null },
      },
      {
        path: 'payout',
        loadChildren: () =>
          import('./payout/payout.module').then((m) => m.PayoutModule),
        data: { breadcrumb: null, breadcrumbParent: 'Refund Management' },
      },
      {
        path: 'prefund',
        loadChildren: () =>
          import('./prefund/prefund.module').then((m) => m.PrefundModule),
        data: { breadcrumb: null, breadcrumbParent: 'Prefund Management' },
      },
      {
        path: 'tfa-config',
        loadChildren: () =>
          import('./tfa-config/tfa-config.module').then(
            (m) => m.TfaConfigModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Developer Settings' },
      },
      {
        path: 'notification-template',
        loadChildren: () =>
          import('./notification-template/notification-template.module').then(
            (m) => m.NotificationTemplateModule
          ),
        data: {
          breadcrumb: null,
          breadcrumbParent: 'Notifications Management',
        },
      },
      {
        path: 'terms-and-condition',
        loadChildren: () =>
          import('./terms-condition/terms-condition.module').then(
            (m) => m.TermsConditionModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'System Settings' },
      },
      {
        path: 'menu',
        loadChildren: () =>
          import('./dynamic-menu/dynamic-menu.module').then(
            (m) => m.DynamicMenuModule
          ),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'customer-care-management',
        loadChildren: () =>
          import(
            './customer-care-management/customer-care-management.module'
          ).then((m) => m.CustomerCareManagementModule),
        data: {
          breadcrumb: 'Customer Care Management',
          breadcrumbParent: 'Customer Support',
        },
      },
      {
        path: 'debit-card-operations',
        loadChildren: () =>
          import('./debit-card-operations/debit-card-operations.module').then(
            (m) => m.DebitCardOperationsModule
          ),
        data: { breadcrumb: 'Debit Card Operations' },
      },
      {
        path: 'gl-account',
        loadChildren: () =>
          import('./gl-account/gl-account.module').then(
            (m) => m.GlAccountModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Accounting' },
      },
      {
        path: 'journal',
        loadChildren: () =>
          import('./journal/journal.module').then((m) => m.JournalModule),
        data: { breadcrumb: null, breadcrumbParent: 'Accounting' },
      },
      {
        path: 'cbs-report',
        loadChildren: () =>
          import('./cbs-report/cbs-report.module').then((m) => m.CbsModule),
        data: { breadcrumb: null, breadcrumbParent: 'Reports' },
      },
      { path: 'error/:code', component: ServerErrorComponent },
      {
        path: 'debit-card-operations',
        loadChildren: () =>
          import('./debit-card-operations/debit-card-operations.module').then(
            (m) => m.DebitCardOperationsModule
          ),
        data: { breadcrumb: 'Debit Card Operations' },
      },

      {
        path: 'merchant-registration',
        loadChildren: () =>
          import('./merchant-registration/merchant-registration.module').then(
            (m) => m.MerchantRegistrationModule
          ),
      },
      {
        path: 'bangla-qr-merchant-transaction',
        loadChildren: () =>
          import(
            './bangla-qr/bangla-qr-merchant/bangla-qr-merchant.module'
          ).then((m) => m.BanglaQrMerchantModule),
      },
      {
        path: 'bangla-qr-customer-transaction',
        loadChildren: () =>
          import(
            './bangla-qr/bangla-qr-customer/bangla-qr-customer.module'
          ).then((m) => m.BanglaQrCustomerModule),
      },
      {
        path: 'merchant-bangla-qr-code',
        loadChildren: () =>
          import(
            './bangla-qr/merchant-bangla-qr-code/merchant-bangla-qr-code.module'
          ).then((m) => m.MerchantBanglaQrCodeModule),
      },
      {
        path: 'bulk-bangla-qr-code',
        loadChildren: () =>
          import(
            './bangla-qr/bulk-bangla-qr-code/bulk-bangla-qr-code.module'
          ).then((m) => m.BulkBanglaQrCodeModule),
        data: { breadcrumb: null, breadcrumbParent: 'Bangla QR' },
      },
      {
        path: 'generate-qr',
        loadChildren: () =>
          import('./qr/generate-qr/generate-qr.module').then(
            (m) => m.GenerateQrModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Generate QR' },
      },
      {
        path: 'bangla-qr-charge-fee-config',
        loadChildren: () =>
          import(
            './bangla-qr/bangla-qr-charge-fee-config/bangla-qr-charge-fee-config.module'
          ).then((m) => m.BanglaQrChargeFeeConfigModule),
      },
      {
        path: 'bangla-qr-settlement',
        loadChildren: () =>
          import(
            './bangla-qr/bangla-qr-settlement/bangla-qr-settlement.module'
          ).then((m) => m.BanglaQrSettlementModule),
      },

      {
        path: 'ussd-option',
        loadChildren: () =>
          import('./option/option.module').then((m) => m.OptionModule),
      },
      {
        path: 'ussd-menu',
        loadChildren: () =>
          import('./ussd-menu/ussd-menu.module').then((m) => m.UssdMenuModule),
      },
      {
        path: 'ussd-telco',
        loadChildren: () =>
          import('./ussd-telco/ussd-telco.module').then(
            (m) => m.UssdTelcoModule
          ),
      },

      {
        path: 'slider-banner',
        loadChildren: () =>
          import('./slider-banner/slider-banner.module').then(
            (m) => m.SliderModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Banner Management' },
      },
      {
        path: 'feature-management',
        loadChildren: () =>
          import('./feature-management/feature-management.module').then(
            (m) => m.FeatureManagementModule
          ),
      },

      {
        path: 'multi-wallet',
        loadChildren: () =>
          import('./multi-wallet/multi-wallet.module').then(
            (m) => m.MultiWalletModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Multiwallet Management' },
      },
      {
        path: 'distributor',
        loadChildren: () =>
          import('./distributor/distributor.module').then(
            (m) => m.DistributorModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Distributor Management' },
      },
      {
        path: 'dsr',
        loadChildren: () => import('./dsr/dsr.module').then((m) => m.DsrModule),
        data: { breadcrumb: null, breadcrumbParent: 'DSO Management' },
      },
      {
        path: 'agent',
        loadChildren: () =>
          import('./agent/agent.module').then((m) => m.AgentModule),
        data: { breadcrumb: null, breadcrumbParent: 'Agent Management' },
      },
      {
        path: 'slider-banner',
        loadChildren: () =>
          import('./slider-banner/slider-banner.module').then(
            (m) => m.SliderModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Banner Management' },
      },
      {
        path: 'feature-management',
        loadChildren: () =>
          import('./feature-management/feature-management.module').then(
            (m) => m.FeatureManagementModule
          ),
      },

      {
        path: 'multi-wallet',
        loadChildren: () =>
          import('./multi-wallet/multi-wallet.module').then(
            (m) => m.MultiWalletModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Multiwallet Management' },
      },
      {
        path: 'commission-config',
        loadChildren: () =>
          import('./transaction/commision-config/commision-config.module').then(
            (m) => m.CommisionConfigModule
          ),
        data: {
          breadcrumb: 'Commission Config',
          breadcrumbParent: 'Transaction Configuration',
        },
      },
      {
        path: 'password-policy',
        loadChildren: () =>
          import('./password/password.module').then((m) => m.PasswordModule),
        data: { breadcrumb: null, breadcrumbParent: 'System Settings' },
      },
      {
        path: 'un-sanction',
        loadChildren: () =>
          import('./un-sanction/un-sanction.module').then(
            (m) => m.UnSanctionModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'System Settings' },
      },
      {
        path: 'pra',
        loadChildren: () => import('./pra/pra.module').then((m) => m.PRAModule),
        data: { breadcrumb: null, breadcrumbParent: 'PRA Management' },
      },
      {
        path: 'menu',
        loadChildren: () =>
          import('./menu-add/menu-add.module').then((m) => m.MenuAddModule),
      },
      {
        path: 'complain',
        loadChildren: () =>
          import('./dispute-management/dispute-management.module').then(
            (m) => m.DisputeManagementModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Complain Management' },
      },
      {
        path: 'ekyc',
        loadChildren: () =>
          import('./ekyc/ekyc.module').then((m) => m.EkycModule),
        data: {
          breadcrumb: null,
          breadcrumbParent: 'Customer EKYC Management',
        },
      },
      {
        path: 'transaction-feature-mapping',
        loadChildren: () =>
          import(
            './transaction-feature-mapping/transaction-feature-mapping.module'
          ).then((m) => m.TransactionFeatureMappingModule),
        data: {
          breadcrumb: 'Transaction Feature Mapping List',
          breadcrumbParent: 'Transaction Configuration',
        },
      },
      {
        path: 'fraud-management',
        loadChildren: () =>
          import('./fraud-management/fraud-management.module').then(
            (m) => m.FraudManagementModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Fraud Management' },
      },
      {
        path: 'app-configuration',
        loadChildren: () =>
          import('./app-configuration/app-configuration.module').then(
            (m) => m.AppConfigurationModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Developer Settings' },
      },
      {
        path: 'message-config',
        loadChildren: () =>
          import('./message-config/message-config.module').then(
            (m) => m.MessageConfigModule
          ),
        data: { breadcrumb: null, breadcrumbParent: 'Developer Settings' },
      },
      {
        path: 'str-report',
        loadChildren: () =>
          import('./str-report/str-report.module').then(
            (m) => m.STRReportModule
          ),
        data: { breadcrumb: 'STR Report' },
      },
      {
        path: 'not-found',
        component: NotFoundComponent,
        data: { breadcrumb: 'Page Not Found' },
      },
      { path: 'error/:code', component: ServerErrorComponent },
      {
        path: 'settlement-configuration',
        loadChildren: () =>
          import(
            './transaction/settlement-configuration/settlement-configuration.module'
          ).then((m) => m.SettlementConfigurationModule),
        data: { breadcrumb: 'Settlement Configuration' },
      },
    ],
  },
];

@NgModule({
  declarations: [],
  imports: [CommonModule, RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AdminRoutingModule {}
