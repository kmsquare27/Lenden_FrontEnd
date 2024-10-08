import { ASC } from "src/app/config/navigation.constants";
import { TransactionPurposeFormComponent } from "./transaction-purpose-form/transaction-purpose-form.component";
import { TransactionPurposeListComponent } from "./transaction-purpose-list/transaction-purpose-list.component";


export const TRANSACTION_PURPOSE_ROUTES = [
    {
        path: '',
        component: TransactionPurposeListComponent,
        data: {
            defaultSort: 'id,' + ASC,
        }
    },
    {
        path: 'create',
        component: TransactionPurposeFormComponent,
    },
    {
        path: 'edit/:id',
        component: TransactionPurposeFormComponent,
    }
];