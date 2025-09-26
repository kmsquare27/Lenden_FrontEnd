import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FileService } from 'src/app/core/services/file.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CampaignService } from '../../campaign.service';

@Component({
    selector: 'app-campaign-create-step-three',
    templateUrl: './campaign-create-step-three.component.html',
    styleUrls: ['./campaign-create-step-three.component.scss'],
    standalone: false
})
export class CampaignCreateStepThreeComponent {
  targetAudienceForm: any;
  targetAudienceDetails: any;
  excelFile: any;
  uploadUserCount!: number;
  audienceSelectionTypes: any[] = [
    { name: 'Bulk upload', key: 1 },
    { name: 'Define audience', key: 2 }
  ];
  userTypes: any[] = [
    { name: 'All', key: 1 },
    { name: 'Merchant', key: 2 },
    { name: 'Customer', key: 3 }
  ];


  constructor(
    private alertService: AlertService,
    private fileService: FileService,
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
    this.targetAudienceForm = new FormGroup({
      campaignId: new FormControl(''),
      steps: new FormControl(3),
      status: new FormControl(true),
      campaignAudienceRequest: new FormGroup({
        targetAudienceType: new FormControl('', [Validators.required]),
        userType: new FormControl(''),
        walletType: new FormControl(''),
        audiences: new FormControl(null)
      })
    });
  }

  updateForm() {
    const campaignAudienceResponse = this.targetAudienceDetails?.campaignAudienceResponse;

    this.targetAudienceForm.patchValue({
      campaignId: this.targetAudienceDetails.campaignId ?? '',
      status: this.targetAudienceDetails?.status ?? true,
      campaignAudienceRequest: {
        targetAudienceType: campaignAudienceResponse?.targetAudienceType ?? '',
        userType: campaignAudienceResponse?.userType ?? '',
        walletType: campaignAudienceResponse?.walletType ?? '',
        audiences: campaignAudienceResponse?.audiences ?? null
      }
    });

    this.uploadUserCount = campaignAudienceResponse?.audiences.length ?? null;
  }

  onFiledSourceChange(event: any) {

    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      this.excelFile = file;
      const formData = new FormData();
      formData.append("file", this.excelFile);
      this.campaignService.public(formData).subscribe({
        next: (res: any) => {
          this.targetAudienceForm.get('campaignAudienceRequest.audiences').setValue(res.body.data?.users);
          this.uploadUserCount = res.body.data?.totalNumberOfUser;
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        },
        error: (err: any) => {
          // this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }
  }

  getCampaignInfo(id: string) {

    this.campaignService.details(id).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.targetAudienceDetails = res.data;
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
    this.removeUnnecessaryData();
    this.campaignService.createRequest(this.targetAudienceForm.value)
      .subscribe({
        next: (res) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.targetAudienceDetails = res.data;
            this.router.navigate(['/admin/campaign', 'create', 'step-4', this.targetAudienceDetails.campaignId]);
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

  audienceSelectionUpdateValidation(data: any) {
    const selectedUpload = this.targetAudienceForm.get('campaignAudienceRequest.audiences');
    const selectedUserType = this.targetAudienceForm.get('campaignAudienceRequest.userType');

    if (data === 1) {
      selectedUpload?.setValidators([Validators.required]);
      selectedUserType?.clearValidators();
    }
    else {
      selectedUpload?.clearValidators();
      selectedUserType?.setValidators([Validators.required]);
    }
    selectedUpload.updateValueAndValidity();
    selectedUserType.updateValueAndValidity();
  }
  
  previousState() {
    window.history.back();
  }

  removeUnnecessaryData() {
    if (this.targetAudienceForm.value.campaignAudienceRequest.targetAudienceType === 2) {
      this.targetAudienceForm.get('campaignAudienceRequest.audiences').setValue(null);
    }
    else {
      this.targetAudienceForm.get('campaignAudienceRequest.userType').setValue(null);
    }
  }
}
