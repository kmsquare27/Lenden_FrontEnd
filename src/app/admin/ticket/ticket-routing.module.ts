import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TicketInventoryListComponent } from './ticket-inventory-list/ticket-inventory-list.component';
import { TicketFormComponent } from './ticket-form/ticket-form.component';
import { TicketDetailsComponent } from './ticket-details/ticket-details.component';
// import { TicketHistoryComponent } from './ticket-history/ticket-history.component';
import { PartnerConfiguratonComponent } from './partner-configuraton/partner-configuraton.component';
import { PartnerFormComponent } from './partner-form/partner-form.component';



const routes: Routes = [
  { path: '', component: TicketInventoryListComponent },
  { path: 'create', component:TicketFormComponent},
  { path: 'edit/:eventDetailsCode', component: TicketFormComponent},
  { path: 'details/:eventDayDetailsCode', component:TicketDetailsComponent},
  // { path: 'history', component:TicketHistoryComponent},
  { path: 'partner', component:PartnerConfiguratonComponent},
  { path: 'partner/create', component:PartnerFormComponent},
  
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TicketRoutingModule { }