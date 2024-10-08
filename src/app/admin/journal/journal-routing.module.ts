import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {JOURNAL_ROUTES} from "./journal.route";


const routes: Routes = [
  ...JOURNAL_ROUTES
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class JournalRoutingModule {
}
