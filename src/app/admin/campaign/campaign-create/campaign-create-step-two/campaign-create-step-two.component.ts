import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CampaignService } from '../../campaign.service';
import { greaterThanZeroValidator } from '../../campaign.model';
import { catchError, of } from 'rxjs';

@Component({
    selector: 'app-campaign-create-step-two',
    templateUrl: './campaign-create-step-two.component.html',
    styleUrls: ['./campaign-create-step-two.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})

export class CampaignCreateStepTwoComponent {
  campaignConfigurationForm: any;
  campaignConfigurationDetails: any;
  pocketGlAccountCode = 1060;
  merchantGlAccountCode = 1030;
  glTypes : any;
  showTransactionValidation!: boolean;
  minDate: any = new Date();
  numberPattern = /^\d+$/;
  decimalValidation = /^[0-9]+(\.[0-9]{1,2})?$/;
  offerAppliedAsType?: number;
  ownerShipTypes: any[] = [
    { label: 'POCKET Owned', value: 1 },
    { label: 'Merchant Owned', value: 2 },
    { label: 'Partnership', value: 3 }
  ];
  campaignBudgetTypes: any[] = [
    { name: 'Unlimited', key: 1 },
    { name: 'Set limit', key: 2 }
  ];
  durationTypes: any[] = [
    { name: 'Set date', key: 1 },
    { name: 'Forever', key: 2 }
  ];
  redemptionTypes: any[] = [
    { name: 'Limit over campaign', key: 1 },
    { name: 'Unlimited', key: 3 },
    { name: 'Daily Limit', key: 2 }
  ];
  redemtionLimitValueTypes: any[] = [
    { name: 'Count', key: 1 },
    { name: 'Amount', key: 2 }
  ];

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private campaignService: CampaignService
  ) {

  }

  async ngOnInit() {
    this.initializeForm();
    await this.getDropDowns();
    const id = this.activatedRoute?.snapshot?.params['id'];
    this.getCampaignInfo(id);
  }



  initializeForm() {
    this.campaignConfigurationForm = new FormGroup({
      campaignId: new FormControl(''),
      steps: new FormControl(2),
      status: new FormControl(true),
      campaignConfigRequest: new FormGroup({
        ownershipCode: new FormControl('', [Validators.required]),
        merchantPaysInPercentage: new FormControl(''),
        walletPaysInPercentage: new FormControl(''),
        campaignBudgetType: new FormControl('',[Validators.required]),
        limitAmount: new FormControl(''),
        durationType: new FormControl('', [Validators.required]),
        startDate: new FormControl(''),
        endDate: new FormControl(''),
        redemptionLimitType: new FormControl('', [Validators.required]),
        redemptionLimitValueType: new FormControl(''),
        redemptionLimitValue: new FormControl(null),
        perTransactionLimit: new FormControl(null,[Validators.pattern(this.decimalValidation)]),
        minTransactionAmount: new FormControl(null,[Validators.pattern(this.decimalValidation)]),
        pocketCashbackGlId: new FormControl(null),
        merchantCashbackGlId: new FormControl(null)
      })
    });
  }

  updateForm() {
    const campaignConfigResponse = this.campaignConfigurationDetails?.campaignConfigResponse;
    this.offerAppliedAsType = this.campaignConfigurationDetails?.campaignDetailsResponse?.offerAppliedAsType;

    if (this.offerAppliedAsType === 1) {
      this.campaignConfigurationForm.get('campaignConfigRequest.perTransactionLimit').disable();
    }

    this.campaignConfigurationForm.patchValue({
      campaignId: this.campaignConfigurationDetails?.campaignId,
      status: this.campaignConfigurationDetails?.status ?? true,
      campaignConfigRequest: {
        ownershipCode: campaignConfigResponse?.ownershipCode ?? '',
        merchantPaysInPercentage: campaignConfigResponse?.merchantPaysInPercentage ?? '',
        walletPaysInPercentage: campaignConfigResponse?.walletPaysInPercentage ?? '',
        campaignBudgetType: campaignConfigResponse?.campaignBudgetType ?? '',
        limitAmount: campaignConfigResponse?.limitAmount ?? '',
        durationType: campaignConfigResponse?.durationType ?? '',
        startDate: campaignConfigResponse?.startDate ? new Date(campaignConfigResponse?.startDate).toISOString().substring(0, 10) : '',
        endDate: campaignConfigResponse?.endDate ? new Date(campaignConfigResponse?.endDate).toISOString().substring(0, 10) : '',
        redemptionLimitType: campaignConfigResponse?.redemptionLimitType ?? '',
        redemptionLimitValueType: campaignConfigResponse?.redemptionLimitValueType ?? '',
        redemptionLimitValue: campaignConfigResponse?.redemptionLimitValue ?? '',
        perTransactionLimit: this.offerAppliedAsType === 1 ? '' : campaignConfigResponse?.perTransactionLimit ?? '',
        minTransactionAmount: campaignConfigResponse?.minTransactionAmount ?? '',
        pocketCashbackGlId: this.pocketGlAccountCode,
        merchantCashbackGlId: this.merchantGlAccountCode
      }
    });
  }

  setMinMaxDate() {
    const startDate = this.campaignConfigurationForm.get('campaignConfigRequest.startDate')?.value;
    const endDate = this.campaignConfigurationForm.get('campaignConfigRequest.endDate')?.value;

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      this.campaignConfigurationForm.get('campaignConfigRequest.endDate')?.setErrors({ 'invalidEndDate': true });
    } else {
      this.campaignConfigurationForm.get('campaignConfigRequest.endDate')?.setErrors(null);
    }
  }

  getCampaignInfo(id: string) {
    this.campaignService.details(id).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.campaignConfigurationDetails = res.data;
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

    this.campaignService.createRequest(this.campaignConfigurationForm.value)
      .subscribe({
        next: (res) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.campaignConfigurationDetails = res.data;
            this.router.navigate(['/admin/campaign', 'create', 'step-3', this.campaignConfigurationDetails.campaignId]);
          }
          else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          }
        },
        error: (err) => {
          this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
        }
      });
  }

  previousState() {
    this.router.navigate(['/admin/campaign', 'create', 'step-1', this.campaignConfigurationDetails.campaignId]);
  }

  ownerShipUpdateValidation(data: number) {
    const selectedMerchantPay = this.campaignConfigurationForm.get('campaignConfigRequest.merchantPaysInPercentage');
    const selectedPocketCashbackGlId = this.campaignConfigurationForm.get('campaignConfigRequest.pocketCashbackGlId');
    const selectedMerchantCashbackGlId = this.campaignConfigurationForm.get('campaignConfigRequest.merchantCashbackGlId');
    
    if (data === 1) {
      selectedPocketCashbackGlId?.setValidators([Validators.required]);
      selectedMerchantCashbackGlId?.clearValidators();
      selectedMerchantPay?.clearValidators();
    }
    else if (data === 2) {
      selectedMerchantCashbackGlId?.setValidators([Validators.required]);
      selectedPocketCashbackGlId?.clearValidators();
      selectedMerchantPay?.clearValidators();
    }
    else if (data === 3) {
      selectedMerchantPay?.setValidators([Validators.required, greaterThanZeroValidator, Validators.max(100), Validators.pattern(this.decimalValidation)]);
      selectedPocketCashbackGlId?.setValidators([Validators.required]);
      selectedMerchantCashbackGlId?.setValidators([Validators.required]);
    }
    else {
      selectedMerchantPay?.clearValidators();
      selectedPocketCashbackGlId?.clearValidators();
      selectedMerchantCashbackGlId?.clearValidators();
    }

    selectedPocketCashbackGlId.updateValueAndValidity();
    selectedMerchantCashbackGlId.updateValueAndValidity();
    selectedMerchantPay.updateValueAndValidity();
  }

  budgetUpdateValidation(data: number) {
    const selectedLimitAmount = this.campaignConfigurationForm.get('campaignConfigRequest.limitAmount');

    if (data === 2) {
      selectedLimitAmount?.setValidators([Validators.required, greaterThanZeroValidator, Validators.pattern(this.decimalValidation)]);
    }
    else {
      selectedLimitAmount?.clearValidators();
    }
    selectedLimitAmount.updateValueAndValidity();
  }

  durationUpdateValidation(data: number) {
    const selectedStartDate = this.campaignConfigurationForm.get('campaignConfigRequest.startDate');
    const selectedEndDate = this.campaignConfigurationForm.get('campaignConfigRequest.endDate');

    if (data === 1) {
      selectedStartDate?.setValidators([Validators.required]);
      selectedEndDate?.setValidators([Validators.required]);
    }
    else {
      selectedStartDate?.clearValidators();
      selectedEndDate?.clearValidators();
    }
    selectedStartDate.updateValueAndValidity();
    selectedEndDate.updateValueAndValidity();
  }

  redemptionUpdateValidation(data: number) {
    const selectedLimitValueType = this.campaignConfigurationForm.get('campaignConfigRequest.redemptionLimitValueType');

    if (data && data != 3) {
      selectedLimitValueType?.setValidators([Validators.required]);

    }
    else {
      selectedLimitValueType?.clearValidators();
    }
    selectedLimitValueType.updateValueAndValidity();
  }

  redemptionLimitValueValidation(value: any) {
    const selectedLimitValue = this.campaignConfigurationForm.get('campaignConfigRequest.redemptionLimitValue');
    selectedLimitValue?.clearValidators();

    if (value === 1) {
      selectedLimitValue?.setValidators([Validators.required, Validators.min(1), Validators.pattern(this.numberPattern)]);
    }
    else {
      selectedLimitValue?.setValidators([Validators.required, Validators.min(1), Validators.pattern(this.decimalValidation)]);
    }
    selectedLimitValue.updateValueAndValidity();
  }

  preventInvalidNumber(event: any) {

    if (this.campaignConfigurationForm.value.campaignConfigRequest.redemptionLimitValueType === 1) {
      const reg = /^\d*(\.\d{1,2})?$/;
      let input = event.target.value + String.fromCharCode(event.charCode);

      if (!reg.test(input)) {
        event.preventDefault();
      }
    }
    else if (!this.campaignConfigurationForm.value.campaignConfigRequest.redemptionLimitValueType) {
      event.preventDefault();
    }
  }

  checkValidity(event: any){
    const value = event.value;
    const control = this.campaignConfigurationForm.get('campaignConfigRequest.limitAmount');
    if (value <= 0) {
      control.setErrors({ 'invalid': true });
    } else {
      control.setErrors(null); // Clear any previous errors
    }
  }

  removeUnnecessaryData() {

    this.campaignConfigurationForm.get('campaignConfigRequest.pocketCashbackGlId').setValue(this.glTypes.find( (x:any) =>x.code == 1060)?.glAccountId);
    this.campaignConfigurationForm.get('campaignConfigRequest.merchantCashbackGlId').setValue(this.glTypes.find( (x:any) =>x.code == 1030)?.glAccountId);

    if (this.campaignConfigurationForm.value.campaignConfigRequest.ownershipCode != 3) {
      this.campaignConfigurationForm.get('campaignConfigRequest.merchantPaysInPercentage').setValue(null);
    }
    
    if (this.campaignConfigurationForm.value.campaignConfigRequest.ownershipCode === 1) {
      this.campaignConfigurationForm.get('campaignConfigRequest.merchantCashbackGlId').setValue(null);
    }
    else if (this.campaignConfigurationForm.value.campaignConfigRequest.ownershipCode === 2) {
      this.campaignConfigurationForm.get('campaignConfigRequest.pocketCashbackGlId').setValue(null);
    }

    if (this.campaignConfigurationForm.value.campaignConfigRequest.campaignBudgetType === 1) {
      this.campaignConfigurationForm.get('campaignConfigRequest.limitAmount').setValue(null);
    }

    if (this.campaignConfigurationForm.value.campaignConfigRequest.durationType === 2) {
      this.campaignConfigurationForm.get('campaignConfigRequest.startDate').setValue(null);
      this.campaignConfigurationForm.get('campaignConfigRequest.endDate').setValue(null);
    }

    if (this.campaignConfigurationForm.value.campaignConfigRequest.redemptionLimitType === 3) {
      this.campaignConfigurationForm.get('campaignConfigRequest.redemptionLimitValueType').setValue(null);
      this.campaignConfigurationForm.get('campaignConfigRequest.redemptionLimitValue').setValue(null);
    }
    
  }

  getDropDowns(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.campaignService.getAllGlAccounts().pipe(catchError(error => of(error)))
        .subscribe({
          next: (res: any) => {
            this.glTypes = res?.data
            resolve(true);
          },
          error: (err: any) => {
            this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
            this.router.navigateByUrl("/admin/campaign");
          }
        });
    });
  }

  transactionAmountValidation(minValue: any, perValue: any){
   
    if(minValue && perValue && Number(minValue) > Number(perValue)){
      this.showTransactionValidation = true;
    }
    else{
      this.showTransactionValidation = false;
    }
  }

  isStartDateInvalid(): boolean {
    const startDate = this.campaignConfigurationForm.value.campaignConfigRequest.startDate;
    return startDate && startDate < this.minDate.toISOString().split('T')[0];
  }
}
