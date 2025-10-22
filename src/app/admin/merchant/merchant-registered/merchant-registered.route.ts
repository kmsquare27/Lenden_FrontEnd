import { MerchantPinResetStepOneComponent } from '../merchant-pin-reset/merchant-pin-reset-step-one/merchant-pin-reset-step-one.component';
import { MerchantPinResetStepThreeComponent } from '../merchant-pin-reset/merchant-pin-reset-step-three/merchant-pin-reset-step-three.component';
import { MerchantPinResetStepTwoComponent } from '../merchant-pin-reset/merchant-pin-reset-step-two/merchant-pin-reset-step-two.component';
import { MerchantPinResetComponent } from '../merchant-pin-reset/merchant-pin-reset.component';
import { MerchantFileComponent } from '../merchant-request/merchant-file/merchant-file.component';
import { MerchantRegisteredDetailsComponent } from './merchant-registered-details/merchant-registered-details.component';
import { MerchantRegisteredFormComponent } from './merchant-registered-form/merchant-registered-form.component';
import { MerchantRegisteredListComponent } from './merchant-registered-list/merchant-registered-list.component';
import { SignatoryHierarchyComponent } from './signatory-hierarchy/signatory-hierarchy/signatory-hierarchy.component';
import { MerchantRegisteredBankFormComponent } from '../merchant-registered/merchant-registered-bank-form/merchant-registered-bank-form.component';
import { SignatoryHierarchySetComponent } from './signatory-hierarchy/signatory-hierarchy-add/signatory-hierarcy-set.component';

export const MERCHANT_RESET_PIN_ROUTES = [
  { path: '', redirectTo: 'step-1', pathMatch: 'full' },
  {
    path: 'step-1',
    component: MerchantPinResetStepOneComponent,
  },
  {
    path: 'step-2',
    queryParams: { sessionId: ':sessionId' },
    component: MerchantPinResetStepTwoComponent,
  },
  {
    path: 'step-3',
    queryParams: { sessionId: ':sessionId' },
    component: MerchantPinResetStepThreeComponent,
  },
];

export const MERCHANT_REGISTERED_ROUTES = [
  {
    path: 'registered/:userIdentity/edit/signatory-hierarchy',
    component: SignatoryHierarchyComponent,
  },
  {
    path: 'registered',
    component: MerchantRegisteredListComponent,
    data: {
      breadcrumb: 'Registered Merchants',
      breadcrumbParent: 'Merchant Portal Config',
    },
  },
  {
    path: 'registered/:userIdentity',
    component: MerchantRegisteredDetailsComponent,
  },
  {
    path: 'registered/:userIdentity/edit',
    component: MerchantRegisteredFormComponent,
  },
  {
    path: 'registered/:userIdentity/reset-pin',
    component: MerchantPinResetComponent,
    children: [...MERCHANT_RESET_PIN_ROUTES],
  },
  {
    path: 'registered/:userIdentity/docs',
    component: MerchantFileComponent,
  },
  {
    path: 'registered/:userIdentity/create',
    component: MerchantRegisteredBankFormComponent,
  },
  {
    path: 'registered/:id/edit',
    component: MerchantRegisteredBankFormComponent,
  },
  {
    path: 'registered/:userIdentity/docs',
    component: MerchantFileComponent,
  },
  {
    path: 'set-signatory-hierarchy',
    component: SignatoryHierarchySetComponent,
    data: {
      breadcrumb: 'Set Signatory Hierarchy',
      breadcrumbParent: 'Merchant Portal Config',
    },
  },
];
