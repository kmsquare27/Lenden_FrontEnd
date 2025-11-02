import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AdminHomeComponent } from './admin-home.component';
import { MerchantBulkRegistrationModule } from './merchant-bulk-registration/merchant-bulk-registration.module';
import { ServerErrorComponent } from '../core/server-error/server-error.component';
import { CustomerCareManagmentModule } from './customer-care-managment/customer-care-managment.module';
import { Breadcrumb } from 'primeng/breadcrumb';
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
        data: { breadcrumb: '' },
      },
      {
        path: 'users',
        loadChildren: () =>
          import('./user/user.module').then((m) => m.UserModule),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'role',
        loadChildren: () =>
          import('./role/role.module').then((m) => m.RoleModule),
        data: { breadcrumb: 'Roles' },
      },
      {
        path: 'transaction-category',
        loadChildren: () =>
          import(
            './transaction/transaction-category/transaction-category.module'
          ).then((m) => m.TransactionCategoryModule),
        data: { breadcrumb: 'Customer Transaction Categories' },
      },
      {
        path: 'transaction-feature',
        loadChildren: () =>
          import(
            './transaction/transaction-feature/transaction-feature.module'
          ).then((m) => m.TransactionFeatureModule),
        data: { breadcrumb: 'Customer Transaction Features' },
      },
      {
        path: 'transaction-config-selector',
        loadChildren: () =>
          import(
            './transaction/transaction-config-selector/transaction-config-selector.module'
          ).then((m) => m.TransactionConfigSelectorModule),
        data: { breadcrumb: 'Customer Config Selector' },
      },
      {
        path: 'transaction-monthly-charge-slab',
        loadChildren: () =>
          import(
            './transaction/transaction-monthly-charge-slab/transaction-monthly-charge-slab.module'
          ).then((m) => m.TransactionMonthlyChargeSlabModule),
        data: { breadcrumb: 'Customer Monthly Charge Slab' },
      },
      {
        path: 'transaction-amount-charge-slab',
        loadChildren: () =>
          import(
            './transaction/transaction-amount-charge-slab/transaction-amount-charge-slab.module'
          ).then((m) => m.TransactionAmountChargeSlabModule),
        data: { breadcrumb: 'Customer Amount Charge Slab' },
      },
      {
        path: 'limit',
        loadChildren: () =>
          import('./limit-configuration/limit-configuration.module').then(
            (m) => m.LimitConfigurationModule
          ),
        data: { breadcrumb: 'Customer Limit Config' },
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
        data: { breadcrumb: 'Customer' },
      },
      {
        path: 'customer-group',
        loadChildren: () =>
          import('./customer-group/customer-group.module').then(
            (m) => m.CustomerGroupModule
          ),
        data: { breadcrumb: 'Customer Groups' },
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
        data: { breadcrumb: 'Activity Log' },
      },
      {
        path: 'app-settings',
        loadChildren: () =>
          import('./application-settings/application-settings.module').then(
            (m) => m.ApplicationSettingsModule
          ),
        data: { breadcrumb: 'App Settings' },
      },
      {
        path: 'emoney',
        loadChildren: () =>
          import('./emoney/emoney.module').then((m) => m.EmoneyModule),
        data: { breadcrumb: 'Emoney' },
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
        data: { breadcrumb: 'Counter' },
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
        data: { breadcrumb: 'Merchant' },
      },
      {
        path: 'merchant-group',
        loadChildren: () =>
          import('./merchant-group/merchant-group.module').then(
            (m) => m.MerchantGroupModule
          ),
        data: { breadcrumb: 'Merchant Groups' },
      },
      {
        path: 'merchant-rate-card',
        loadChildren: () =>
          import('./merchant-rate-card/merchant-rate-card.module').then(
            (m) => m.MerchantRateCardModule
          ),
        data: { breadcrumb: 'Merchant Rate Card' },
      },
      {
        path: 'merchant-user-management',
        loadChildren: () =>
          import('./merchant-user/merchantuser.module').then(
            (m) => m.MerchantUserModule
          ),
        data: { breadcrumb: 'Merchant Admins' },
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
        data: { breadcrumb: 'Customer Transaction' },
      },
      {
        path: 'transaction-monitor-dashboard',
        component: TransactionMonitorDashboardComponent,
        data: { breadcrumb: 'Transaction Dashboard' },
      },
      {
        path: 'promotion-banner',
        loadChildren: () =>
          import('./promotion/promotion.module').then((m) => m.PromotionModule),
        data: { breadcrumb: 'Promotional Banner' },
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
        data: { breadcrumb: 'Topup' },
      },
      {
        path: 'requests',
        loadChildren: () =>
          import('./maker-checker-request/maker-checker-request.module').then(
            (m) => m.MakerCheckerRequestModule
          ),
        data: { breadcrumb: 'Pending Actions' },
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
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'report',
        loadChildren: () =>
          import('./report/report.module').then((m) => m.ReportModule),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'reconciliation',
        loadChildren: () =>
          import('./reconciliation/reconciliation.module').then(
            (m) => m.ReconciliationModule
          ),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'settlement',
        loadChildren: () =>
          import('./settlement/settlement.module').then(
            (m) => m.SettlementModule
          ),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'payout',
        loadChildren: () =>
          import('./payout/payout.module').then((m) => m.PayoutModule),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'tfa-config',
        loadChildren: () =>
          import('./tfa-config/tfa-config.module').then(
            (m) => m.TfaConfigModule
          ),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'notification-template',
        loadChildren: () =>
          import('./notification-template/notification-template.module').then(
            (m) => m.NotificationTemplateModule
          ),
        data: { breadcrumb: 'Users' },
      },
      {
        path: 'terms-and-condition',
        loadChildren: () =>
          import('./terms-condition/terms-condition.module').then(
            (m) => m.TermsConditionModule
          ),
        data: { breadcrumb: 'Users' },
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
        path: 'customer-care',
        loadChildren: () =>
          import(
            './customer-care-managment/customer-care-managment.module'
          ).then((m) => CustomerCareManagmentModule),
        data: { breadcrumb: 'Dispute' },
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
      },
      {
        path: 'journal',
        loadChildren: () =>
          import('./journal/journal.module').then((m) => m.JournalModule),
      },
      {
        path: 'cbs-report',
        loadChildren: () =>
          import('./cbs-report/cbs-report.module').then((m) => m.CbsModule),
      },
      { path: 'error/:code', component: ServerErrorComponent },
      {
        path: 'customer-care',
        loadChildren: () =>
          import(
            './customer-care-managment/customer-care-managment.module'
          ).then((m) => CustomerCareManagmentModule),
        data: { breadcrumb: 'Dispute' },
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
        path: 'merchant-registration',
        loadChildren: () =>
          import('./merchant-registration/merchant-registration.module').then(
            (m) => m.MerchantRegistrationModule
          ),
      },
      {
        path: 'customer-care',
        loadChildren: () =>
          import(
            './customer-care-managment/customer-care-managment.module'
          ).then((m) => CustomerCareManagmentModule),
        data: { breadcrumb: 'Dispute' },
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
        data: { breadcrumb: 'Multi Wallet' },
      },
      {
        path: 'distributor',
        loadChildren: () =>
          import('./distributor/distributor.module').then(
            (m) => m.DistributorModule
          ),
      },
      {
        path: 'dsr',
        loadChildren: () => import('./dsr/dsr.module').then((m) => m.DsrModule),
      },
      {
        path: 'agent',
        loadChildren: () =>
          import('./agent/agent.module').then((m) => m.AgentModule),
      },
      {
        path: 'slider-banner',
        loadChildren: () =>
          import('./slider-banner/slider-banner.module').then(
            (m) => m.SliderModule
          ),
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
        data: { breadcrumb: 'Multi Wallet' },
      },
      {
        path: 'commission-config',
        loadChildren: () =>
          import('./transaction/commision-config/commision-config.module').then(
            (m) => m.CommisionConfigModule
          ),
        data: { breadcrumb: 'Commission Config' },
      },
      {
        path: 'password-policy',
        loadChildren: () =>
          import('./password/password.module').then((m) => m.PasswordModule),
      },
      {
        path: 'un-sanction',
        loadChildren: () =>
          import('./un-sanction/un-sanction.module').then(
            (m) => m.UnSanctionModule
          ),
      },
      {
        path: 'pra',
        loadChildren: () => import('./pra/pra.module').then((m) => m.PRAModule),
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
      },
      {
        path: 'ekyc',
        loadChildren: () =>
          import('./ekyc/ekyc.module').then((m) => m.EkycModule),
      },
      {
        path: 'transaction-feature-mapping',
        loadChildren: () =>
          import(
            './transaction-feature-mapping/transaction-feature-mapping.module'
          ).then((m) => m.TransactionFeatureMappingModule),
      },
      {
        path: 'fraud-management',
        loadChildren: () =>
          import('./fraud-management/fraud-management.module').then(
            (m) => m.FraudManagementModule
          ),
      },
      {
        path: 'app-configuration',
        loadChildren: () =>
          import('./app-configuration/app-configuration.module').then(
            (m) => m.AppConfigurationModule
          ),
      },
      {
        path: 'message-config',
        loadChildren: () =>
          import('./message-config/message-config.module').then(
            (m) => m.MessageConfigModule
          ),
        data: { breadcrumb: 'Message Config' },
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
