import { JournalListComponent } from './journal-list/journal-list.component';
import { JournalFormComponent } from './journal-form/journal-form.component';
import { JournalDetailsComponent } from './journal-details/journal-details.component';

export const JOURNAL_ROUTES = [
  {
    path: '',
    component: JournalListComponent,
    data: { breadcrumb: 'Journal Entries' },
  },
  {
    path: 'create',
    component: JournalFormComponent,
  },
  {
    path: ':transactionId',
    component: JournalDetailsComponent,
  },
];
