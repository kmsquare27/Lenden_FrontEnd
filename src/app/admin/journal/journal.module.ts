import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';

import { JournalDetailsComponent } from './journal-details/journal-details.component';
import { JournalFormComponent } from './journal-form/journal-form.component';
import { JournalListComponent } from './journal-list/journal-list.component';
import { JournalRoutingModule } from './journal-routing.module';

@NgModule({
  declarations: [JournalListComponent, JournalFormComponent, JournalDetailsComponent],
  imports: [JournalRoutingModule, CommonModule, FormsModule, ReactiveFormsModule, SharedModule],
})
export class JournalModule {}
