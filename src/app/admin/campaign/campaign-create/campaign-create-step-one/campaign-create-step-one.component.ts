import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { FileService } from 'src/app/core/services/file.service';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CampaignService } from '../../campaign.service';
import { CampaignCategory, greaterThanZeroValidator } from '../../campaign.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
    selector: 'app-campaign-create-step-one',
    templateUrl: './campaign-create-step-one.component.html',
    styleUrls: ['./campaign-create-step-one.component.scss'],
    standalone: false
})

export class CampaignCreateStepOneComponent {
  campaignDetailsForm: any;
  campaignDetails: any;
  maxLength: number = 256;
  remainingChars: number = this.maxLength;
  isLimitExceeded: boolean = false;
  showRemainingChars: boolean = false;
  csvFile: any;
  campaignAppliedTypes!: CampaignCategory[];
  campaignAppliedTypesDict: any;
  billerTypes: any;
  isUpload: boolean = false;
  selectedCategoryObject: any;
  uploadMerchantCount!: number;
  offerAppliedAsValueControl!: FormControl;
  walletNumberPattern = /^01\d{9}$/;
  campaignCategories: any[] = [
    { name: 'Cashback', key: 1 },
    // { name: 'Cash bonus', key: 2 }
  ];
  offerAppliedTypes: any[] = [
    { name: 'Amount', key: 1 },
    { name: 'Percentage', key: 2 }
  ];
  merchantSelection: any[] = [
    { name: 'Single Merchant', key: 1 },
    { name: 'Multi Merchant', key: 2 }
  ];


  constructor(
    private alertService: AlertService,
    private fileService: FileService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private campaignService: CampaignService
  ) { }

  async ngOnInit() {
    this.initializeForm();
    await this.getDropDowns();
    const id = this.activatedRoute?.snapshot?.params['id'];
    this.getCampaignInfo(id);
    const numberPattern = /^[0-9]+(\.[0-9]{1,2})?$/;
    const control = this.campaignDetailsForm.get('campaignDetailsRequest.offerAppliedAsValue');

    this.campaignDetailsForm.get('campaignDetailsRequest.offerAppliedAsType').valueChanges.subscribe((val: any) => {

      if (val === 1) {
        control?.setValidators([Validators.required, greaterThanZeroValidator, Validators.pattern(numberPattern)]);
      }
      else if (val === 2) {
        control?.setValidators([Validators.required, greaterThanZeroValidator, Validators.max(100), Validators.pattern(numberPattern)]);
      }
      control?.updateValueAndValidity();
    });
  }

  initializeForm() {
    this.campaignDetailsForm = new FormGroup({
      campaignId: new FormControl(''),
      steps: new FormControl(1),
      status: new FormControl(true),
      campaignDetailsRequest: new FormGroup({
        campaignAppliedCategory: new FormControl('', [Validators.required]),
        merchantCount: new FormControl(''),
        campaignAppliedIdentifier: new FormControl(''),
        merchantIdentities: new FormControl<[]>([]),
        merchantWalletID: new FormControl(null),
        campaignName: new FormControl('', [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
        campaignDescription: new FormControl('', [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
        campaignCategory: new FormControl('', [Validators.required]),
        offerAppliedAsType: new FormControl('', [Validators.required]),
        offerAppliedAsValue: new FormControl('')
      })
    });
  }

  getCampaignInfo(id: string) {
    this.campaignService.details(id).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.campaignDetails = res.data;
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

  updateForm() {
    const campaignDetailsResponse = this.campaignDetails?.campaignDetailsResponse;
    this.uploadMerchantCount = campaignDetailsResponse?.merchantIdentities?.length ?? null;
    
    this.campaignDetailsForm.patchValue({
      campaignId: this.campaignDetails.campaignId ?? '',
      status: this.campaignDetails.status ?? true,
      campaignDetailsRequest: {
        campaignAppliedCategory: campaignDetailsResponse?.campaignAppliedCategory ?? '',
        merchantCount: campaignDetailsResponse?.merchantCount ?? '',
        campaignAppliedIdentifier: campaignDetailsResponse?.campaignAppliedIdentifier ?? '',
        merchantIdentities: campaignDetailsResponse?.merchantIdentities ?? [],
        merchantWalletID: campaignDetailsResponse?.merchantIdentities?.[0]?.userIdentity ?? '',
        campaignName: campaignDetailsResponse?.campaignName ?? '',
        campaignDescription: campaignDetailsResponse?.campaignDescription ?? '',
        campaignCategory: campaignDetailsResponse?.campaignCategory ?? '',
        offerAppliedAsType: campaignDetailsResponse?.offerAppliedAsType ?? '',
        offerAppliedAsValue: campaignDetailsResponse?.offerAppliedAsValue ?? ''
      }
    });

    const selectedValue = this.campaignDetailsForm.get('campaignDetailsRequest.campaignAppliedCategory')?.value;
    this.onCampaignTypeChange(selectedValue);
  }

  getDropDowns(): Promise<any> {
    return new Promise((resolve, reject) => {
      forkJoin({
        categoryTypeResponse: this.campaignService.getCategoryList().pipe(catchError(error => of(error)))
      }).subscribe({
        next: (res: any) => {
          this.campaignAppliedTypes = res?.categoryTypeResponse.data
          this.campaignAppliedTypesDict = this.transformToDictionary(this.campaignAppliedTypes);
          resolve(true);
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
          this.router.navigateByUrl("/admin/campaign");
        }
      });
    });

  }

  updateCountdown(event: any) {
    let currentLength = event.target.value.length;
    this.remainingChars = this.maxLength - currentLength;

    if (currentLength > this.maxLength) {
      this.isLimitExceeded = true;
    }
    else {
      this.isLimitExceeded = false;
    }
  }

  onFiledSourceChange(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      this.csvFile = file;
      const formData = new FormData();
      formData.append("file", this.csvFile);
      this.campaignService.public(formData).subscribe({
        next: (res: any) => {
          if(res?.body?.responseCode == 'S100000'){
            this.campaignDetailsForm.get('campaignDetailsRequest.merchantIdentities').setValue(res.body.data?.users);
            this.uploadMerchantCount = res.body.data?.totalNumberOfUser;
            this.alertService.showCommonAlertMessage(res?.body?.responseMessage, res?.body?.responseCode);
          }
          else{
            this.alertService.showCommonAlertMessage(res?.body?.responseMessage, res?.body?.responseCode);
          }
        },
        error: (err: any) => {
          // this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }
  }

  submit() {
    const merchantId = this.campaignDetailsForm.value.campaignDetailsRequest.merchantCount;
    if (merchantId === 1) {
      this.campaignDetailsForm.value.campaignDetailsRequest.merchantIdentities.splice(0);
      this.campaignDetailsForm.value.campaignDetailsRequest.merchantIdentities.push({
        userType: 2,
        userIdentity: this.campaignDetailsForm.value.campaignDetailsRequest.merchantWalletID
      })
    }

    this.removeUnnecessaryData();

    this.campaignService.createRequest(this.campaignDetailsForm.value)
      .subscribe({
        next: (res) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.campaignDetails = res.data;
            this.router.navigate(['/admin/campaign', 'create', 'step-2', this.campaignDetails.campaignId]);
          }
          else {
            this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
          }
        },
        error: (err) => {
          this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
        }
      });
  }

  handleMerchantSelection(selection: any) {
    if (selection && selection.key === 2) {
      this.isUpload = true;
    }
    else {
      this.isUpload = false;
    }
  }

  onCampaignTypeChange(selectedType: any) {
    const selectedCampaignApplied = this.campaignDetailsForm.get('campaignDetailsRequest.campaignAppliedIdentifier');
    const selectedMerchantIDType = this.campaignDetailsForm.get('campaignDetailsRequest.merchantCount');
    const merchantWalletNumber = this.campaignDetailsForm.get('campaignDetailsRequest.merchantWalletID');
    const merchantIdentityList = this.campaignDetailsForm.get('campaignDetailsRequest.merchantIdentities');

    this.selectedCategoryObject = this.campaignAppliedTypesDict[selectedType];

    if (this.selectedCategoryObject?.has_option) {
      selectedCampaignApplied?.setValidators([Validators.required]);
    }
    else if(!this.selectedCategoryObject?.has_option){
      this.campaignDetailsForm.get('campaignDetailsRequest.campaignAppliedIdentifier').setValue(null);
      selectedCampaignApplied?.clearValidators();
    }

    if(this.selectedCategoryObject?.is_merchant_based) {
      selectedMerchantIDType?.setValidators([Validators.required]);
      this.campaignDetailsForm.get('campaignDetailsRequest.merchantIdentities').setValue([]);
    }
    else if(!this.selectedCategoryObject?.is_merchant_based){
      this.campaignDetailsForm.get('campaignDetailsRequest.merchantCount').setValue(null);
      this.campaignDetailsForm.get('campaignDetailsRequest.merchantWalletID').setValue(null);
      this.campaignDetailsForm.get('campaignDetailsRequest.merchantIdentities').setValue(null);
      selectedMerchantIDType?.clearValidators();
      merchantWalletNumber?.clearValidators();
      merchantIdentityList?.clearValidators();
    }

    selectedCampaignApplied.updateValueAndValidity();
    selectedMerchantIDType.updateValueAndValidity();
    merchantWalletNumber.updateValueAndValidity();
    merchantIdentityList.updateValueAndValidity();
  }

  selectMerchantIDType(data: any) {
    const merchantWalletNumber = this.campaignDetailsForm.get('campaignDetailsRequest.merchantWalletID');
    const merchantIdentityList = this.campaignDetailsForm.get('campaignDetailsRequest.merchantIdentities');

    if (data == 1) {
      merchantWalletNumber?.setValidators([Validators.required, Validators.pattern(this.walletNumberPattern)]);
      merchantIdentityList?.clearValidators();
    }
    else {
      merchantIdentityList?.setValidators([Validators.required]);
      merchantWalletNumber?.clearValidators();
    }
    merchantWalletNumber.updateValueAndValidity();
    merchantIdentityList.updateValueAndValidity();
  }

  private transformToDictionary(data: any[]): { [key: string]: any } {
    const dictionary: { [key: string]: any } = {};
    data.forEach(category => {
      dictionary[category.campaign_category_code] = category;
    });
    return dictionary;
  }

  removeUnnecessaryData() {
    if (this.selectedCategoryObject?.has_option) {
      this.campaignDetailsForm.get('campaignDetailsRequest.merchantCount').setValue(null);
      this.campaignDetailsForm.get('campaignDetailsRequest.merchantWalletID').setValue(null);
      this.campaignDetailsForm.get('campaignDetailsRequest.merchantIdentities').setValue(null);
    }
    else {
      this.campaignDetailsForm.get('campaignDetailsRequest.campaignAppliedIdentifier').setValue(null);
    }
  }

  decimalFilter(event: any) {
    const reg = /^\d*(\.\d{0,2})?$/;

    let input = event.target.value + String.fromCharCode(event.charCode);
    if (!reg.test(input)) {
      event.preventDefault();
    }
  }
}
