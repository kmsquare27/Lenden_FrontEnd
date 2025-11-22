import { NgModule } from '@angular/core';
import { CampaignListComponent } from './campaign-list/campaign-list.component';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { SharedModule } from 'primeng/api';
import { ImageModule } from 'primeng/image';
import { CampaignRoutingModule } from './campaign-routing.module';
import { CampaignCreateComponent } from './campaign-create/campaign-create.component';
import { StepsModule } from 'primeng/steps';
import { CampaignCreateStepOneComponent } from './campaign-create/campaign-create-step-one/campaign-create-step-one.component';
import { CampaignCreateStepTwoComponent } from './campaign-create/campaign-create-step-two/campaign-create-step-two.component';
import { CampaignCreateStepThreeComponent } from './campaign-create/campaign-create-step-three/campaign-create-step-three.component';
import { CampaignCreateStepFourComponent } from './campaign-create/campaign-create-step-four/campaign-create-step-four.component';
import { CampaignManagementMakerListComponent } from './campaign-management-maker-list/campaign-management-maker-list.component';
import { CampaignManagementCheckerListComponent } from './campaign-management-checker-list/campaign-management-checker-list.component';
import { CampaignTransactionHistoryComponent } from './campaign-transaction-history/campaign-transaction-history.component';
import { TooltipModule } from 'primeng/tooltip';
import { MessagesModule } from 'primeng/messages';
import { CampaignDraftComponent } from './campaign-draft/campaign-draft.component';
import { DialogModule } from 'primeng/dialog';

@NgModule({
  declarations: [
    CampaignListComponent,
    CampaignCreateComponent,
    CampaignCreateStepOneComponent,
    CampaignCreateStepTwoComponent,
    CampaignCreateStepThreeComponent,
    CampaignCreateStepFourComponent,
    CampaignManagementMakerListComponent,
    CampaignManagementCheckerListComponent,
    CampaignTransactionHistoryComponent,
    CampaignDraftComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    UIComponentModule,
    SharedModule,
    ImageModule,
    CampaignRoutingModule,
    StepsModule,
    TooltipModule,
    MessagesModule,
    DialogModule
  ],
  providers: [
    DatePipe
  ],
})
export class CampaignModule { }
