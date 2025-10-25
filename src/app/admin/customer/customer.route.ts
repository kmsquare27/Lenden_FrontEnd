import { AllCustomerComponent } from './all-customer/all-customer.component';
// import { ApprovedCustomerComponent } from './approved-customer/approved-customer.component';
import { CustomerDetailsComponent as CustomerAccessDetailsComponent } from './customer-access-details/customer-details.component';
import { CustomerActivityLogComponent } from './customer-activity-log/customer-activity-log.component';
import { CustomerDetailsComponent } from './customer-details/customer-details.component';
import { CustomerFeedbackListComponent } from './customer-feedback-list/customer-feedback-list.component';
import { CustomerFormComponent } from './customer-form/customer-form.component';
import { CustomerListComponent } from './customer-list/customer-list.component';
import { CustomerOnboardStepFourComponent } from './customer-onboard/customer-onboard-step-four/customer-onboard-step-four.component';
import { CustomerOnboardStepOneComponent } from './customer-onboard/customer-onboard-step-one/customer-onboard-step-one.component';
import { CustomerOnboardStepThreeComponent } from './customer-onboard/customer-onboard-step-three/customer-onboard-step-three.component';
import { CustomerOnboardStepTwoComponent } from './customer-onboard/customer-onboard-step-two/customer-onboard-step-two.component';
import { CustomerPinResetStepOneComponent } from './customer-pin-reset/customer-pin-reset-step-one/customer-pin-reset-step-one.component';
import { CustomerPinResetStepThreeComponent } from './customer-pin-reset/customer-pin-reset-step-three/customer-pin-reset-step-three.component';
import { CustomerPinResetStepTwoComponent } from './customer-pin-reset/customer-pin-reset-step-two/customer-pin-reset-step-two.component';
import { CustomerPinResetComponent } from './customer-pin-reset/customer-pin-reset.component';
import { CustomerRegistrationComponent } from './customer-registration/customer-registration.component';
import { CustomerStatusFormComponent } from './customer-status-form/customer-status-form.component';
import { PendingCustomerComponent } from './pending-customer/pending-customer.component';
export const CUSTOMER_ONBOARD_ROUTES = [
  { path: '', redirectTo: 'step-1', pathMatch: 'full' },
  {
    path: 'step-1',
    component: CustomerOnboardStepOneComponent,
  },
  {
    path: 'step-2',
    queryParams: { sessionId: ':sessionId', phoneNo: ':phoneNo' },
    component: CustomerOnboardStepTwoComponent,
  },
  {
    path: 'step-3',
    queryParams: { sessionId: ':sessionId', phoneNo: ':phoneNo' },
    component: CustomerOnboardStepThreeComponent,
  },
  {
    path: 'step-4',
    queryParams: {
      sessionId: ':sessionId',
      phoneNo: ':phoneNo',
      porichoyRequestId: ':porichoyRequestId',
    },
    component: CustomerOnboardStepFourComponent,
  },
];

export const CUSTOMER_RESET_PIN_ROUTES = [
  { path: '', redirectTo: 'step-1', pathMatch: 'full' },
  {
    path: 'step-1',
    component: CustomerPinResetStepOneComponent,
  },
  {
    path: 'step-2',
    queryParams: { level: ':level', sessionId: ':sessionId' },
    component: CustomerPinResetStepTwoComponent,
  },
  {
    path: 'step-3',
    queryParams: { level: ':level', sessionId: ':sessionId' },
    component: CustomerPinResetStepThreeComponent,
  },
];

export const CUSTOMER_ROUTES = [
  {
    path: '',
    component: CustomerListComponent,
    data: {
      breadcrumb: 'User Control',
      breadcrumbParent: 'System Settings',
    },
  },
  {
    path: 'all',
    component: AllCustomerComponent,
    data: { breadcrumb: 'All Customers' },
  },
  {
    path: 'pending',
    component: PendingCustomerComponent,
    data: { breadcrumb: 'Pending Customers' },
  },
  // {
  //   path: 'approved',
  //   component: ApprovedCustomerComponent,
  // },
  {
    path: 'create',
    component: CustomerFormComponent,
  },
  {
    path: 'registration',
    component: CustomerRegistrationComponent,
    data: { breadcrumb: 'Customer Onboarding' },
  },
  {
    path: 'edit/:mobile',
    component: CustomerRegistrationComponent,
  },
  {
    path: 'feedback/list',
    component: CustomerFeedbackListComponent,
  },
  {
    path: 'activity-log/list',
    component: CustomerActivityLogComponent,
    data: {
      breadcrumb: 'User Activity Log',
      breadcrumbParent: 'System Settings',
    },
  },
  {
    path: 'details/:mobile',
    component: CustomerDetailsComponent,
  },
  {
    path: ':id',
    component: CustomerAccessDetailsComponent,
  },
  {
    path: ':id/:status/update',
    component: CustomerStatusFormComponent,
  },
  {
    path: ':userIdentity/transaction-details',
    component: CustomerPinResetComponent,
  },
];
