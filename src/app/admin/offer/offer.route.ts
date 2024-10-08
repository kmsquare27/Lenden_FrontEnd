import { OfferDetailsComponent } from "./offer-details/offer-details.component";
import { OfferFormComponent } from "./offer-form/offer-form.component";
import { OfferListComponent } from "./offer-list/offer-list.component";

export const OFFER_ROUTES = [
  {
    path: '',
    component: OfferListComponent
  },
  {
    path: 'create',
    component: OfferFormComponent
  },
  {
    path: 'edit/:code',
    component: OfferFormComponent
  },
  {
    path: ':code',
    component: OfferDetailsComponent
  }
];