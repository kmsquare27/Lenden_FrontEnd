import { CampaignCreateStepFourComponent } from "./campaign-create/campaign-create-step-four/campaign-create-step-four.component";
import { CampaignCreateStepOneComponent } from "./campaign-create/campaign-create-step-one/campaign-create-step-one.component";
import { CampaignCreateStepThreeComponent } from "./campaign-create/campaign-create-step-three/campaign-create-step-three.component";
import { CampaignCreateStepTwoComponent } from "./campaign-create/campaign-create-step-two/campaign-create-step-two.component";
import { CampaignCreateComponent } from "./campaign-create/campaign-create.component";
import { CampaignDraftComponent } from "./campaign-draft/campaign-draft.component";
import { CampaignListComponent } from "./campaign-list/campaign-list.component";
import { CampaignManagementCheckerListComponent } from "./campaign-management-checker-list/campaign-management-checker-list.component";
import { CampaignManagementMakerListComponent } from "./campaign-management-maker-list/campaign-management-maker-list.component";
import { CampaignTransactionHistoryComponent } from "./campaign-transaction-history/campaign-transaction-history.component";

export const CAMPAIGN_CREATE_ROUTES = [
    { path: '', redirectTo: 'step-1', pathMatch: 'full' },
    {
        path: 'step-1',
        component: CampaignCreateStepOneComponent,
    },
    {
        path: 'step-1/:id',
        component: CampaignCreateStepOneComponent,
    },
    {
        path: 'step-2/:id',
        component: CampaignCreateStepTwoComponent,
    },
    {
        path: 'step-3/:id',
        component: CampaignCreateStepThreeComponent,
    },
    {
        path: 'step-4/:id',
        component: CampaignCreateStepFourComponent,
    }
];

export const CAMPAIGN_ROUTES = [
    {
        path: '',
        component: CampaignListComponent
    },
    {
        path: 'create',
        component: CampaignCreateComponent,
        children: [...CAMPAIGN_CREATE_ROUTES]
    },
    {
        path: 'edit',
        component: CampaignCreateComponent
    },
    {
        path: 'maker',
        component: CampaignManagementMakerListComponent
    },
    {
        path: 'checker',
        component: CampaignManagementCheckerListComponent
    },
    {
        path: 'transaction-history',
        component: CampaignTransactionHistoryComponent
    },
    {
        path: 'drafts',
        component: CampaignDraftComponent
    }
];