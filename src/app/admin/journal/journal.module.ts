import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {JournalListComponent} from './journal-list/journal-list.component';
import {JournalRoutingModule} from './journal-routing.module';
import {UIComponentModule} from 'src/app/uicomponent/uicomponent.module';
import {JournalFormComponent} from "./journal-form/journal-form.component";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import { JournalDetailsComponent } from './journal-details/journal-details.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    JournalListComponent,
    JournalFormComponent,
    JournalDetailsComponent
  ],
  imports: [
    JournalRoutingModule,
    UIComponentModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule
  ]
})
export class JournalModule {
}
