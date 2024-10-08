import { MerchantRegistrationFormComponent } from "./merchant-registration-form/merchant-registration-form.component"
import { MerchantRegistrationListComponent } from "./merchant-registration-list/merchant-registration-list.component"

export const MERCHANT_REGISTRATION_ROUTES = [
    {
      path: '',
      component: MerchantRegistrationListComponent
    },
    {
      path: 'create',
      component: MerchantRegistrationFormComponent
    },
    {
      path: 'edit/:userIdentity',
      component: MerchantRegistrationFormComponent
    },
  
  ]