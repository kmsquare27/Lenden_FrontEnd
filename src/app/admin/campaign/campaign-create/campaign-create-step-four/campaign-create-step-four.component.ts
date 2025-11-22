import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CampaignService } from '../../campaign.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
    selector: 'app-campaign-create-step-four',
    templateUrl: './campaign-create-step-four.component.html',
    styleUrls: ['./campaign-create-step-four.component.scss'],
    standalone: false
})
export class CampaignCreateStepFourComponent {
  triggerForm: any;
  triggerDetails: any;
  campaignTriggerTypes: any[] = [
    // { name: 'Fixed [Only people who match rules right now]', key: 1 },
    { name: 'Dynamic & repeated [People who match rules now and in the future]', key: 2 }
  ];
  campaignStatusTypes: any[] = [
    { label: 'Active', value: 1 },
    { label: 'Paused', value: 2 },
    { label: 'Ended', value: 3 },
    { label: 'Pending Activation', value: 4 },
    { label: 'Rejected', value: 5 }
  ];


  constructor(
    private alertService: AlertService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private campaignService: CampaignService
  ) { }

  ngOnInit() {
    this.initializeForm();
    const id = this.activatedRoute?.snapshot?.params['id'];
    this.getCampaignInfo(id);
  }

  initializeForm() {
    this.triggerForm = new FormGroup({
      campaignId: new FormControl(''),
      steps: new FormControl(4),
      status: new FormControl(true),
      campaignTriggerRequest: new FormGroup({
        triggerType: new FormControl('', [Validators.required]),
        // campaignStatusType: new FormControl(this.triggerDetails?.campaignStatusType ?? '')
      }),
      campaignDetailsRequest: new FormControl(null),
      campaignConfigRequest: new FormControl(null),
      campaignAudienceRequest: new FormControl(null)
    });
  }

  updateForm() {
    const campaignTriggerResponse = this.triggerDetails?.campaignTriggerResponse;

    this.triggerForm.patchValue({
      campaignId: this.triggerDetails.campaignId ?? '',
      status: this.triggerDetails.status ?? true,
      campaignTriggerRequest: {
        triggerType: campaignTriggerResponse?.triggerType ?? '',
      },
      campaignDetailsRequest: null,
      campaignConfigRequest: null,
      campaignAudienceRequest: null
    });
  }

  getCampaignInfo(id: string) {
    this.campaignService.details(id).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.triggerDetails = res.data;
          this.updateForm();
        }
        else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          this.router.navigate(['/admin/campaign']);
        }

      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
        this.router.navigate(['/admin/campaign']);
      }
    })
  }

  submit() {
    this.triggerForm.get('campaignDetailsRequest').setValue(this.triggerDetails.campaignDetailsResponse);
    this.triggerForm.get('campaignConfigRequest').setValue(this.triggerDetails.campaignConfigResponse);
    this.triggerForm.get('campaignAudienceRequest').setValue(this.triggerDetails.campaignAudienceResponse);
    this.campaignService.createRequest(this.triggerForm.value)
      .subscribe({
        next: (res) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showSuccessMessage();
            this.router.navigate(['/admin/campaign']);
          }
          else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
            // this.router.navigate(['/admin/campaign']);
          }
        },
        error: (err) => {
          this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
          // this.router.navigate(['/admin/campaign']);
        }
      });
  }

  previousState() {
    window.history.back();
  }
}
