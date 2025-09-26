import { NgClass, NgFor, NgIf } from '@angular/common';
import {
  Component,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChildren,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import saveAs from 'file-saver';
import moment from 'moment';
import { DialogModule } from 'primeng/dialog';
import { FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import { lastValueFrom, merge, Subject, Subscription } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  filter,
  take,
  takeUntil,
  tap,
} from 'rxjs/operators';
import { FileService } from 'src/app/core/services/file.service';
import {
  removeNullAndUndefined,
  UserType,
} from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AddressServiceService } from 'src/app/shared/services/address-service.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DropDownServiceService } from 'src/app/shared/services/drop-down-service.service';
import { NidlengthvalidationService } from 'src/app/shared/services/nidlengthvalidation.service';
import { AgeValidatorService } from 'src/app/shared/validators/age.validator';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { MerchantDetailsService } from '../../merchant/merchant-details/merchant-details.service';
import { PraService } from '../pra.service';

interface DropdownOption {
  label: string;
  value: string;
  key?: string;
}

interface PraRegistrationPayload {
  userType: UserType;
  phoneNo: string | null;
  basicInformation: any;
  userDetails: any;
  ekycData: any;
  bankInformation?: any;
}

@Component({
    selector: 'app-onboarding',
    templateUrl: './onboarding.component.html',
    styleUrls: ['./onboarding.component.scss'],
    imports: [
        ReactiveFormsModule,
        NgIf,
        NgClass,
        NgFor,
        UIComponentModule,
        FileUploadModule,
        ImageModule,
        DialogModule,
    ]
})
export class OnboardingComponent implements OnInit, OnDestroy {
  basicInfoForm!: FormGroup;
  businessInfoForm!: FormGroup;
  bankInfoForm!: FormGroup;
  introducerInfoForm!: FormGroup;
  licenseInfoForm!: FormGroup;
  attachmentInfoForm!: FormGroup;

  registrationForm!: FormGroup;
  currentStep = 0;
  steps = [
    'Basic Information',
    'Business Information',
    'Bank Information',
    'Introducer Information',
    'License Information',
    'Attachment',
  ];
  walletNo: string = '';
  divisionOptions: { label: string; value: string }[] = [];
  districtOptions: { label: string; value: string }[] = [];
  presentThanaOptions: { label: string; value: string }[] = [];
  permanentThanaOptions: { label: string; value: string }[] = [];
  presentPostOfficeOptions: { label: string; value: string }[] = [];
  permanentPostOfficeOptions: { label: string; value: string }[] = [];
  businessThanaOptions: { label: string; value: string }[] = [];
  dropdownOptions: any = {
    GENDER: [],
    OCCUPATION: [],
    BusinessServiceChannel: [],
    BUSINESS_TYPE: [],
  };
  defaultCalendarDate = moment().subtract(18, 'years').toDate();
  bankList: { label: string; value: string }[] = [];
  branchList: { label: string; value: string; routingNumber?: string }[] = [];
  markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  imagePreview: { [key: string]: string } = {
    nidFront: '',
    nidBack: '',
    picture: '',
    tradeLicense: '',
  };
  BusinessDistrict: { label: string; value: string }[] = [];

  // Add ViewChildren to get references to p-fileUpload components
  @ViewChildren('nidFront, nidBack, picture, tradeLicense')
  fileUploads!: QueryList<any>;
  showBulkUploadResult = false;
  bulkUploadResult: any = null;

  // Add missing property to fix linter error
  bankInfo: any = null;

  // Add these new properties
  isEditMode = false;
  isReverted = false;
  merchantId: string | null = null;
  originalData: any = null;
  hasChanges: boolean = false;
  formChangesSubscription: Subscription | null = null;
  private initialFormValues: any = null;
  private previousBankInfo: any = null;

  $unsubscribe = new Subject<boolean>();

  constructor(
    private fb: FormBuilder,
    private addressService: AddressServiceService,
    private alertService: AlertService,
    private fileService: FileService,
    private nidlengthValidator: NidlengthvalidationService,
    private dropdownservice: DropDownServiceService,
    private router: Router,
    private commonService: CommonService,
    private registrationService: PraService,
    private nidlengthvalidation: NidlengthvalidationService,
    private merchantDetailsService: MerchantDetailsService,
    private activatedRoute: ActivatedRoute
  ) {}
  async ngOnInit(): Promise<void> {
    this.initializeForms();
    await this.loadInitialData(); // Make loadInitialData return a Promise
    const mobile = this.activatedRoute.snapshot.params['mobile'];
    if (mobile) {
      this.isEditMode = true;
      this.setAttachmentValidators(false);
      await this.loadMerchantData(mobile);
    } else {
      this.setAttachmentValidators(true);
    }
  }
  private async loadInitialData(): Promise<void> {
    await Promise.all([
      this.loadDistricts(),
      this.loadDivisions(),
      Promise.all(
        Object.keys(this.dropdownOptions).map((type) =>
          this.fetchDropdownOptions(type)
        )
      ),
      this.loadBankList(),
    ]);
  }

  private setAttachmentValidators(required: boolean): void {
    const attachmentControls = this.attachmentInfoForm.controls;
    Object.keys(attachmentControls).forEach((controlName) => {
      const control = attachmentControls[controlName];
      if (required) {
        control.setValidators(Validators.required);
      } else {
        control.clearValidators();
      }
      control.updateValueAndValidity();
    });
  }
  private initializeForms(): void {
    this.basicInfoForm = this.fb.group({
      userType: UserType.RETAIL_MERCHANT,
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      walletNo: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      fullName: ['', Validators.required],
      occupation: ['', Validators.required],
      gender: ['', Validators.required],
      nid: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]+$'),
          this.nidlengthValidator.nidLengthValidator(), // Put it inside the validators array
        ],
      ],
      email: ['', [Validators.email]],
      dob: ['', [Validators.required, AgeValidatorService.validate()]],
      presentaddress: ['', Validators.required],
      presentPostalcode: ['', Validators.required],
      presentDistrict: ['', Validators.required],
      presentThana: ['', Validators.required],
      permanentaddress: ['', Validators.required],
      permanentPostalcode: ['', Validators.required],
      permanentDistrict: ['', Validators.required],
      permanentThana: ['', Validators.required],
    });

    this.businessInfoForm = this.fb.group({
      businessName: ['', Validators.required],
      businessType: ['', Validators.required],
      businessAddress: ['', Validators.required],
      businessDivision: ['', Validators.required],
      businessDistrict: ['', Validators.required],
      businessThana: ['', Validators.required],
    });

    this.bankInfoForm = this.fb.group({
      accountNumber: [''],
      accountName: [''],
      bankName: [''],
      branchName: [''],
      routingNumber: [''],
    });
    this.introducerInfoForm = this.fb.group({
      introducerWallet: [
        '',
        [Validators.required, Validators.pattern('^[0-9]{11}$')],
      ],
      introducerName: ['', Validators.required],
      introducerNID: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]+$'),
          this.nidlengthvalidation.nidLengthValidator(),
        ],
      ],
      introducerPhone: [
        '',
        [Validators.required, Validators.pattern('^[0-9]{11}$')],
      ],
      introducerRelation: ['', Validators.required],
    });

    this.licenseInfoForm = this.fb.group({
      tradeLicenseNumber: [''],
      tradeLicenseAuthority: [''],
      taxIdNumber: [''],
      tradeLicenseExpiryDate: [null],
    });
    this.attachmentInfoForm = this.fb.group({
      nidFront: [null, Validators.required],
      nidBack: [null, Validators.required],
      tradeLicense: [null],
      picture: [null, Validators.required],
    });

    this.registrationForm = this.fb.group({
      basicInfo: this.basicInfoForm,
      businessInfo: this.businessInfoForm,
      bankInfo: this.bankInfoForm,
      introducerInfo: this.introducerInfoForm,
      licenseInfo: this.licenseInfoForm,
      attachmentInfo: this.attachmentInfoForm,
    });
  }

  private loadMerchantData(mobile: string): void {
    this.merchantDetailsService.getMerchantDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.originalData = removeNullAndUndefined(res.body.data);
          this.populateFormWithMerchantData(this.originalData).then(() => {
            // Make fields read-only in edit mode
            this.makeFieldsReadOnlyInEditMode();
            this.getMerchantBankList(mobile);
            this.trackFormChanges();
          });
          const attachments = res.body.data.attachments;
          this.imagePreview = {
            nidFront: attachments.nidFrontUrl,
            nidBack: attachments.nidBackUrl,
            tradeLicense: attachments.tradeLicenseUrl,
            picture: attachments.pictureUrl,
          };
        } else {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  private mapGenderValue(genderValue: string): string {
    if (!genderValue) return '';

    // Ensure dropdown options are loaded
    if (!this.dropdownOptions.GENDER.length) {
      console.warn('Gender dropdown options not loaded');
      return '';
    }

    // Try exact match first (label or value)
    const exactMatch = this.dropdownOptions.GENDER.find(
      (opt: DropdownOption) =>
        opt.label?.toLowerCase() === genderValue?.toLowerCase() ||
        opt.value?.toLowerCase() === genderValue?.toLowerCase()
    );
    if (exactMatch) {
      console.log('Exact match found:', exactMatch.value);
      return exactMatch.value;
    }

    // Try partial match
    const partialMatch = this.dropdownOptions.GENDER.find(
      (opt: DropdownOption) =>
        opt.label?.toLowerCase().includes(genderValue?.toLowerCase()) ||
        opt.value?.toLowerCase().includes(genderValue?.toLowerCase())
    );
    if (partialMatch) {
      console.log('Partial match found:', partialMatch.value);
      return partialMatch.value;
    }

    // Handle common variations
    const genderLower = genderValue?.toLowerCase();
    if (genderLower === 'male' || genderLower === 'm') {
      const maleOption = this.dropdownOptions.GENDER.find(
        (opt: DropdownOption) =>
          opt.label?.toLowerCase().includes('male') ||
          opt.value?.toLowerCase().includes('male')
      );
      if (maleOption) return maleOption.value;
    } else if (genderLower === 'female' || genderLower === 'f') {
      const femaleOption = this.dropdownOptions.GENDER.find(
        (opt: DropdownOption) =>
          opt.label?.toLowerCase().includes('female') ||
          opt.value?.toLowerCase().includes('female')
      );
      if (femaleOption) return femaleOption.value;
    } else if (genderLower === 'other' || genderLower === 'o') {
      const otherOption = this.dropdownOptions.GENDER.find(
        (opt: DropdownOption) =>
          opt.label?.toLowerCase().includes('other') ||
          opt.value?.toLowerCase().includes('other')
      );
      if (otherOption) return otherOption.value;
    }

    console.warn('No gender match found for:', genderValue);
    return '';
  }

  private mapBusinessTypeValue(businessTypeValue: string): string {
    if (!businessTypeValue) return '';

    // Ensure dropdown options are loaded
    if (!this.dropdownOptions.BUSINESS_TYPE.length) {
      console.warn('Business type dropdown options not loaded');
      return '';
    }

    // Try exact match first (label or value)
    const exactMatch = this.dropdownOptions.BUSINESS_TYPE.find(
      (opt: DropdownOption) =>
        opt.label?.toLowerCase() === businessTypeValue?.toLowerCase() ||
        opt.value?.toLowerCase() === businessTypeValue?.toLowerCase()
    );
    if (exactMatch) {
      console.log('Exact business type match found:', exactMatch.value);
      return exactMatch.value;
    }

    // Try partial match
    const partialMatch = this.dropdownOptions.BUSINESS_TYPE.find(
      (opt: DropdownOption) =>
        opt.label?.toLowerCase().includes(businessTypeValue?.toLowerCase()) ||
        opt.value?.toLowerCase().includes(businessTypeValue?.toLowerCase())
    );
    if (partialMatch) {
      console.log('Partial business type match found:', partialMatch.value);
      return partialMatch.value;
    }

    // Handle common variations
    const businessTypeLower = businessTypeValue?.toLowerCase();
    if (businessTypeLower === 'physical' || businessTypeLower === 'p') {
      const physicalOption = this.dropdownOptions.BUSINESS_TYPE.find(
        (opt: DropdownOption) =>
          opt.label?.toLowerCase().includes('physical') ||
          opt.value?.toLowerCase().includes('physical')
      );
      if (physicalOption) return physicalOption.value;
    } else if (businessTypeLower === 'digital' || businessTypeLower === 'd') {
      const digitalOption = this.dropdownOptions.BUSINESS_TYPE.find(
        (opt: DropdownOption) =>
          opt.label?.toLowerCase().includes('digital') ||
          opt.value?.toLowerCase().includes('digital')
      );
      if (digitalOption) return digitalOption.value;
    } else if (businessTypeLower === 'hybrid' || businessTypeLower === 'h') {
      const hybridOption = this.dropdownOptions.BUSINESS_TYPE.find(
        (opt: DropdownOption) =>
          opt.label?.toLowerCase().includes('hybrid') ||
          opt.value?.toLowerCase().includes('hybrid')
      );
      if (hybridOption) return hybridOption.value;
    }

    console.warn('No business type match found for:', businessTypeValue);
    return '';
  }

  private makeFieldsReadOnlyInEditMode(): void {
    if (this.isEditMode) {
      // Disable phone, NID, and DOB fields in edit mode if not reverted
      if (!this.isReverted) {
        this.basicInfoForm.get('phone')?.disable();
        this.basicInfoForm.get('nid')?.disable();
        this.basicInfoForm.get('dob')?.disable();
      }
      else {
        this.basicInfoForm.get('phone')?.enable({emitEvent: false});
        this.basicInfoForm.get('nid')?.enable({emitEvent: false});
        this.basicInfoForm.get('dob')?.enable({emitEvent: false});
        this.basicInfoForm
          .get('phone')
          ?.valueChanges
          .pipe(takeUntil(this.$unsubscribe))
          .subscribe((phoneValue) => {
            if (phoneValue) {
              this.walletNo = phoneValue;
              this.basicInfoForm.patchValue(
                {
                  walletNo: phoneValue,
                },
                { emitEvent: false }
              );
            }
          });
      }

    }
  }

  private async populateFormWithMerchantData(merchantData: any): Promise<void> {
    try {
      // Set isReverted based on userLevel
      this.isReverted = merchantData.ekycData?.userLevel === 5;

      // Ensure dropdown options are loaded
      if (
        !this.dropdownOptions.GENDER.length ||
        !this.dropdownOptions.OCCUPATION.length ||
        !this.dropdownOptions.BUSINESS_TYPE.length
      ) {
        console.warn('Dropdown options not loaded yet, waiting...');
        // Wait for dropdown options to be loaded
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Check again after waiting
        if (!this.dropdownOptions.BUSINESS_TYPE.length) {
          console.warn(
            'Business type dropdown options still not loaded after waiting'
          );
        }
      }

      const genderOption = this.mapGenderValue(merchantData.ekycData?.gender);
      console.log(
        'Gender mapping:',
        merchantData.ekycData?.gender,
        '→',
        genderOption
      );

      const occupationOption = this.dropdownOptions.OCCUPATION.find(
        (opt: DropdownOption) =>
          opt.label === merchantData.basicInformation?.occupation ||
          opt.value === merchantData.basicInformation?.occupation
      );
      console.log(
        'Occupation mapping:',
        merchantData.basicInformation?.occupation,
        '→',
        occupationOption
      );

      const businessTypeOption = this.mapBusinessTypeValue(
        merchantData.userDetails?.typeOfBusiness
      );
      console.log(
        'Business type mapping:',
        merchantData.userDetails?.typeOfBusiness,
        '→',
        businessTypeOption
      );
      console.log(
        'Available business type options:',
        this.dropdownOptions.BUSINESS_TYPE
      );
      console.log('Business type dropdown structure:', {
        originalValue: merchantData.userDetails?.typeOfBusiness,
        mappedValue: businessTypeOption,
        dropdownOptions: this.dropdownOptions.BUSINESS_TYPE,
      });

      // Basic Info
      this.basicInfoForm.patchValue({
        userType: UserType.RETAIL_MERCHANT,
        phone: merchantData.phoneNo || '',
        walletNo: merchantData.phoneNo || '',
        fullName: merchantData.ekycData?.fullName || '',
        occupation: occupationOption?.value || null,
        gender: genderOption || null,
        nid: merchantData.ekycData?.nid || '',
        email: merchantData.basicInformation?.email || '',
        dob: merchantData.ekycData?.dob
          ? new Date(merchantData.ekycData.dob)
          : null,
        presentaddress: merchantData.ekycData?.presentAddress || '',
        permanentaddress: merchantData.ekycData?.permanentAddress || '',
      });

      // Present Address
      if (merchantData.ekycData?.presentDistrict) {
        const presentDistrictValue = {
          label: merchantData.ekycData.presentDistrict,
          value: merchantData.ekycData.presentDistrict,
        };
        this.basicInfoForm.patchValue({
          presentDistrict: presentDistrictValue,
        });
        await this.loadThanas('present', presentDistrictValue.value);
        if (merchantData.ekycData?.presentThana) {
          this.basicInfoForm.patchValue({
            presentThana: merchantData.ekycData.presentThana,
          });
          await this.loadPostOffices(
            'present',
            merchantData.ekycData.presentThana
          );
          if (merchantData.ekycData?.presentPostalCode) {
            const matchingPostalOption = this.presentPostOfficeOptions.find(
              (option) =>
                option.value === merchantData.ekycData.presentPostalCode
            );
            this.basicInfoForm.patchValue({
              presentPostalcode: matchingPostalOption || {
                value: merchantData.ekycData.presentPostalCode,
              },
            });
          }
        }
      }

      // Permanent Address
      if (merchantData.ekycData?.permanentDistrict) {
        const permanentDistrictValue = {
          label: merchantData.ekycData.permanentDistrict,
          value: merchantData.ekycData.permanentDistrict,
        };
        this.basicInfoForm.patchValue({
          permanentDistrict: permanentDistrictValue,
        });
        await this.loadThanas('permanent', permanentDistrictValue.value);
        if (merchantData.ekycData?.permanentThana) {
          this.basicInfoForm.patchValue({
            permanentThana: merchantData.ekycData.permanentThana,
          });
          await this.loadPostOffices(
            'permanent',
            merchantData.ekycData.permanentThana
          );
          if (merchantData.ekycData?.permanentPostalCode) {
            const matchingPostalOption = this.permanentPostOfficeOptions.find(
              (option) =>
                option.value === merchantData.ekycData.permanentPostalCode
            );
            this.basicInfoForm.patchValue({
              permanentPostalcode: matchingPostalOption || {
                value: merchantData.ekycData.permanentPostalCode,
              },
            });
          }
        }
      }

      this.businessInfoForm.patchValue({
        businessName: merchantData.userDetails?.businessName || '',
        businessType:
          businessTypeOption ||
          merchantData.userDetails?.typeOfBusiness ||
          null,
        businessAddress: merchantData.userDetails?.businessAddress || '',
      });

      if (merchantData.userDetails?.businessDivision) {
        const businessDivisionValue = {
          label: merchantData.userDetails.businessDivision,
          value: merchantData.userDetails.businessDivision,
        };
        this.businessInfoForm.patchValue({
          businessDivision: businessDivisionValue,
        });
        await this.loadBusinessDistricts(businessDivisionValue.value);
        if (merchantData.userDetails?.businessDistrict) {
          const businessDistrictValue = {
            label: merchantData.userDetails.businessDistrict,
            value: merchantData.userDetails.businessDistrict,
          };
          this.businessInfoForm.patchValue({
            businessDistrict: businessDistrictValue,
          });
          await this.loadBusinessThanas(businessDistrictValue.value);
          console.log(
            merchantData.userDetails?.businessThana,
            'call for thana value in patching'
          );
          if (merchantData.userDetails?.businessThana) {
            const businessThanaValue = {
              label: merchantData.userDetails.businessThana,
              value: merchantData.userDetails.businessThana,
            };
            this.businessInfoForm.patchValue({
              businessThana: businessThanaValue,
            });
          }
        }
      }

      // Introducer Info
      this.introducerInfoForm.patchValue({
        introducerWallet: merchantData.userDetails?.introducerWallet || '',
        introducerName: merchantData.userDetails?.introducerName || '',
        introducerNID: merchantData.userDetails?.introducerId || '',
        introducerPhone: merchantData.userDetails?.introducerPhone || '',
        introducerRelation: merchantData.userDetails?.introducerRelation || '',
      });

      // License Info
      this.licenseInfoForm.patchValue({
        tradeLicenseNumber: merchantData.userDetails?.tradeLicenseNumber || '',
        tradeLicenseAuthority:
          merchantData.userDetails?.tradeLicenseAuthority || '',
        taxIdNumber: merchantData.userDetails?.taxIdNumber || '',
        tradeLicenseExpiryDate: merchantData.userDetails?.tradeLicenseExpiryDate
          ? new Date(merchantData.userDetails.tradeLicenseExpiryDate)
          : null,
      });

      // Attachments
      this.attachmentInfoForm.patchValue({
        nidFront: merchantData.ekycData?.nidFrontImageData || null,
        nidBack: merchantData.ekycData?.nidBackImageData || null,
        tradeLicense: merchantData.userDetails?.tradeLicenseAttachment || null,
        picture: merchantData.ekycData?.liveSelfieImageData || null,
      });

      // Set image previews
      this.imagePreview = {
        nidFront: merchantData.ekycData?.nidFrontImageData
          ? this.getImageUrl(merchantData.ekycData.nidFrontImageData)
          : '',
        nidBack: merchantData.ekycData?.nidBackImageData
          ? this.getImageUrl(merchantData.ekycData.nidBackImageData)
          : '',
        tradeLicense: merchantData.userDetails?.tradeLicenseAttachment
          ? this.getImageUrl(merchantData.userDetails.tradeLicenseAttachment)
          : '',
        picture: merchantData.ekycData?.liveSelfieImageData
          ? this.getImageUrl(merchantData.ekycData.liveSelfieImageData)
          : '',
      };

      // Store initial form values
      this.initialFormValues = {
        basicInfo: this.basicInfoForm.getRawValue(),
        businessInfo: this.businessInfoForm.getRawValue(),
        bankInfo: this.bankInfoForm.getRawValue(),
        introducerInfo: this.introducerInfoForm.getRawValue(),
        licenseInfo: this.licenseInfoForm.getRawValue(),
        attachmentInfo: this.attachmentInfoForm.getRawValue(),
      };

      // Mark form as pristine and untouched
      this.registrationForm.markAsPristine();
      this.registrationForm.markAsUntouched();
      this.basicInfoForm.markAsPristine();
      this.basicInfoForm.markAsUntouched();
      this.businessInfoForm.markAsPristine();
      this.businessInfoForm.markAsUntouched();
      this.bankInfoForm.markAsPristine();
      this.bankInfoForm.markAsUntouched();
      this.introducerInfoForm.markAsPristine();
      this.introducerInfoForm.markAsUntouched();
      this.licenseInfoForm.markAsPristine();
      this.licenseInfoForm.markAsUntouched();
      this.attachmentInfoForm.markAsPristine();
      this.attachmentInfoForm.markAsUntouched();

      console.log('=== Form Population Complete ===');
      console.log('Initial form values set:', this.initialFormValues);
      console.log('Form pristine status after population:', {
        registrationForm: this.registrationForm.pristine,
        basicInfoForm: this.basicInfoForm.pristine,
        businessInfoForm: this.businessInfoForm.pristine,
        bankInfoForm: this.bankInfoForm.pristine,
        introducerInfoForm: this.introducerInfoForm.pristine,
        licenseInfoForm: this.licenseInfoForm.pristine,
        attachmentInfoForm: this.attachmentInfoForm.pristine,
      });
      console.log('=== END Form Population ===');
    } catch (error) {
      console.error('Error populating form:', error);
      this.alertService.showCommonAlertMessage(
        'Error loading merchant data',
        'ERROR'
      );
    }
  }

  nextStep(): void {
    const currentForm = this.getCurrentStepForm();
    if (currentForm.valid) {
      this.currentStep++;
    } else {
      this.markFormGroupTouched(currentForm);
      this.logInvalidFields(currentForm);
      this.alertService.showWarningMessage(
        'Please fill the required fields',
        `Step ${this.currentStep + 1}: ${this.steps[this.currentStep]}`
      );
    }
  }

  private getCurrentStepForm(): FormGroup {
    switch (this.currentStep) {
      case 0:
        return this.basicInfoForm;
      case 1:
        return this.businessInfoForm;
      case 2:
        return this.bankInfoForm;
      case 3:
        return this.introducerInfoForm;
      case 4:
        return this.licenseInfoForm;
      case 5:
        return this.attachmentInfoForm;
      default:
        return this.basicInfoForm;
    }
  }
  private logInvalidFields(form: FormGroup): void {
    const invalidFields = Object.keys(form.controls)
      .filter((key) => form.get(key)?.invalid)
      .map((key) => {
        // Convert camelCase to readable format (e.g., fullName -> Full Name)
        const readableKey = key
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, (str) => str.toUpperCase());
        return readableKey;
      });

    if (invalidFields.length > 0) {
      const message = `Please fill in the following required fields: ${invalidFields.join(
        ', '
      )}`;
      this.alertService.showAlertMessage(message, 'ERROR');
    }
  }
  previousStep(): void {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }
  onPhoneChange(): void {
    if (!this.isEditMode) {
      const phoneValue = this.basicInfoForm.get('phone')?.value;
      this.walletNo = phoneValue;
      this.basicInfoForm.patchValue({
        walletNo: phoneValue,
      });
    }
  }
  loadDistricts() {
    this.addressService.getDistricts().subscribe(
      (response: any) => {
        const districts = response.data;
        if (Array.isArray(districts)) {
          this.districtOptions = districts.map((districtObj) => ({
            label: districtObj.district,
            value: districtObj.district,
          }));
        }
      },
      (error) => {
        console.error('Error fetching districts:', error);
      }
    );
  }

  loadDivisions(): void {
    this.addressService.getDivisions().subscribe(
      (response: any) => {
        if (
          response.responseCode === 'S100000' &&
          Array.isArray(response.data)
        ) {
          this.divisionOptions = response.data.map(
            (divisionObj: { division: string }) => ({
              label: divisionObj.division,
              value: divisionObj.division,
            })
          );
        }
      },
      (error) => {
        console.error('Error fetching divisions:', error);
      }
    );
  }

  onPresentDistrictChange() {
    const district = this.basicInfoForm.get('presentDistrict')?.value;
    if (district) {
      this.addressService.getThanas(district.label).subscribe(
        (response: any) => {
          const thanas = response?.data?.data;
          if (Array.isArray(thanas)) {
            this.presentThanaOptions = thanas.map((thanaObj: any) => ({
              label: thanaObj.thana,
              value: thanaObj.thana,
            }));
          }
        },
        (error) => {
          console.error('Error fetching thanas:', error);
        }
      );
    }
  }
  onBankChange(): void {
    const bank = this.bankInfoForm.get('bankName')?.value;
    if (!bank) return;
    this.bankInfoForm.patchValue({
      branchName: null,
      routingNumber: null,
    });

    this.branchList = [];
    this.dropdownservice.getBranches(bank).subscribe({
      next: (response: any) => {
        if (
          response.responseCode === 'S100000' &&
          Array.isArray(response.data)
        ) {
          this.branchList = response.data.map((b: any) => ({
            label: b.branchName,
            value: b.branchName,
            routingNumber: b.routingNumber,
          }));
        } else {
          this.alertService.showCommonAlertMessage(
            'Failed to load branches',
            'ERROR'
          );
        }
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          'Failed to load branches',
          'ERROR'
        );
      },
    });
  }

  onPresentThanaChange() {
    const thana = this.basicInfoForm.get('presentThana')?.value;

    if (thana) {
      this.addressService.getPostOffices(thana).subscribe(
        (response: any) => {
          const postOffices = response.data?.data;

          if (Array.isArray(postOffices)) {
            this.presentPostOfficeOptions = postOffices.map(
              (postOffice: any) => ({
                label: postOffice.postOffice,
                value: postOffice.postCode,
              })
            );
          }
        },
        (error) => {
          console.error('Error fetching post offices:', error);
        }
      );
    }
  }

  onPermanentDistrictChange() {
    const district = this.basicInfoForm.get('permanentDistrict')?.value;
    if (district) {
      this.addressService.getThanas(district.label).subscribe(
        (response: any) => {
          const thanas = response?.data?.data;

          if (Array.isArray(thanas)) {
            this.permanentThanaOptions = thanas.map((thanaObj: any) => ({
              label: thanaObj.thana,
              value: thanaObj.thana,
            }));
          }
        },
        (error) => {
          console.error('Error fetching thanas:', error);
        }
      );
    }
  }
  onPermanentThanaChange() {
    const thana = this.basicInfoForm.get('permanentThana')?.value;
    if (thana) {
      this.addressService.getPostOffices(thana).subscribe(
        (response: any) => {
          const postOffices = response.data?.data;
          if (Array.isArray(postOffices)) {
            this.permanentPostOfficeOptions = postOffices.map(
              (postOffice: any) => ({
                label: postOffice.postOffice,
                value: postOffice.postCode,
              })
            );
          }
        },
        (error) => {
          console.error('Error fetching post offices:', error);
        }
      );
    }
  }
  onBusinessDistrictChange() {
    const district = this.businessInfoForm.get('businessDistrict')?.value;

    if (district) {
      this.addressService.getThanas(district.label).subscribe(
        (response: any) => {
          const thanas = response?.data?.data;
          if (Array.isArray(thanas)) {
            this.businessThanaOptions = thanas.map((thanaObj: any) => ({
              label: thanaObj.thana,
              value: thanaObj.thana,
            }));
          }
        },
        (error) => {
          console.error('Error fetching thanas:', error);
        }
      );
    }
  }
  loadBankList(): void {
    this.dropdownservice.getBankList().subscribe({
      next: (response: any) => {
        if (response.responseCode === 'S100000') {
          this.bankList = response.data.map((bank: any) => ({
            label: bank.bankName,
            value: bank.bankName,
          }));
        } else {
          this.alertService.showCommonAlertMessage(
            'Failed to load banks',
            'ERROR'
          );
        }
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          'Failed to load banks',
          'ERROR'
        );
      },
    });
  }
  fetchDropdownOptions(dropdownType: string): void {
    this.dropdownservice.getDropdownData(dropdownType).subscribe(
      (response: any) => {
        if (response?.data) {
          this.dropdownOptions[dropdownType] = response.data.map(
            (item: any) => ({
              label: item.value,
              value: item.key,
            })
          );
        }
      },
      (error) => {
        console.error(`Error fetching options for ${dropdownType}:`, error);
      }
    );
  }
  prepareRequestPayload(): any {
    const formValue = this.registrationForm.value;

    const basicInformation = {
      occupation: formValue.basicInfo?.occupation || null,
      email: formValue.basicInfo?.email || null,
    };

    const licenseExpiryDate = formValue.licenseInfo?.tradeLicenseExpiryDate;
    const formattedExpiryDate = licenseExpiryDate
      ? moment(licenseExpiryDate).format('YYYY-MM-DD')
      : null;

    const userDetails = {
      organizationName: formValue.businessInfo?.businessName || null,
      businessName: formValue.businessInfo?.businessName || null,
      typeOfBusiness: formValue.businessInfo?.businessType || null,
      businessDivision: formValue.businessInfo?.businessDivision?.value || null,
      businessDistrict: formValue.businessInfo?.businessDistrict?.value || null,
      businessThana: formValue.businessInfo?.businessThana?.value || null,
      businessAddress: formValue.businessInfo?.businessAddress || null,
      introducerWallet: formValue.introducerInfo?.introducerWallet || null,
      introducerName: formValue.introducerInfo?.introducerName || null,
      introducerId: formValue.introducerInfo?.introducerNID || null,
      introducerPhone: formValue.introducerInfo?.introducerPhone || null,
      introducerRelation: formValue.introducerInfo?.introducerRelation || null,
      tradeLicenseNumber: formValue.licenseInfo?.tradeLicenseNumber || null,
      tradeLicenseAuthority:
        formValue.licenseInfo?.tradeLicenseAuthority || null,
      tradeLicenseAttachment: formValue.attachmentInfo?.tradeLicense || null,
      taxIdNumber: formValue.licenseInfo?.taxIdNumber || null,
      tradeLicenseExpiryDate: formattedExpiryDate || null,
      distributorWalletNo: formValue.basicInfo?.phone || null,
    };
    console.log(userDetails, 'before clean');

    const ekycData = {
      fullName: formValue.basicInfo?.fullName || null,
      dob: formValue.basicInfo?.dob
        ? moment(formValue.basicInfo.dob).format('YYYY-MM-DD')
        : null,
      nid: formValue.basicInfo?.nid || null,
      presentAddress: formValue.basicInfo?.presentaddress || null,
      permanentAddress: formValue.basicInfo?.permanentaddress || null,
      presentDistrict: formValue.basicInfo?.presentDistrict?.value || null,
      presentThana: formValue.basicInfo?.presentThana || null,
      presentPostalCode: formValue.basicInfo?.presentPostalcode?.value || null,
      permanentDistrict: formValue.basicInfo?.permanentDistrict?.value || null,
      permanentThana: formValue.basicInfo?.permanentThana || null,
      permanentPostalCode:
        formValue.basicInfo?.permanentPostalcode?.value || null,
      gender: formValue.basicInfo?.gender || null,
      nidFrontImageData: formValue.attachmentInfo?.nidFront || null,
      nidBackImageData: formValue.attachmentInfo?.nidBack || null,
      liveSelfieImageData: formValue.attachmentInfo?.picture || null,
    };

    const bankInformation = {
      bankAccountNo: formValue.bankInfo?.accountNumber || null,
      bankAccountName: formValue.bankInfo?.accountName || null,
      bankName: formValue.bankInfo?.bankName || null,
      bankBranchName: formValue.bankInfo?.branchName || null,
      routingNumber: formValue.bankInfo?.routingNumber || null,
    };
    console.log(bankInformation, 'bankinfo before cean');

    return {
      userType: UserType.RETAIL_MERCHANT,
      phoneNo: formValue.basicInfo?.phone,
      basicInformation: this.cleanObject(basicInformation),
      userDetails: this.cleanObject(userDetails),
      ekycData: this.cleanObject(ekycData),
      bankInformation: this.cleanObject(bankInformation),
    };
  }

  cleanObject(obj: any): any {
    return Object.fromEntries(
      Object.entries(obj).filter(
        ([_, value]) => value !== undefined && value !== null
      )
    );
  }
  onAttachmentFileChange(event: any, fieldName: string): void {
    const file = event?.files?.[0];
    if (!file) return;

    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png'];

    if (file.size > maxSize || !allowedTypes.includes(file.type)) {
      this.alertService.showCommonAlertMessage(
        'Invalid file type or size',
        'ERROR'
      );
      return;
    }
    this.imagePreview[fieldName] = '';
    this.attachmentInfoForm.get(fieldName)?.setValue(null);

    const formData = new FormData();
    formData.append('file', file);

    this.fileService.public(formData).subscribe({
      next: (res: any) => {
        if (res.body?.data) {
          // Extract file id robustly (supports both string and object responses)
          let fileId = res.body.data;
          if (typeof fileId === 'object' && fileId.id) {
            fileId = fileId.id;
          }

          // Update form control and preview
          this.attachmentInfoForm.get(fieldName)?.setValue(fileId);
          this.attachmentInfoForm.get(fieldName)?.markAsTouched();
          this.imagePreview[fieldName] = this.getImageUrl(fileId);
          this.attachmentInfoForm.markAsDirty();
          this.registrationForm.markAsDirty();

          console.log(`Attachment changed - ${fieldName}:`, fileId);
          console.log('Form dirty status after attachment change:', {
            attachmentInfoForm: this.attachmentInfoForm.dirty,
            registrationForm: this.registrationForm.dirty,
          });

          // Clear the file input
          const fileUpload = this.getFileUploadComponent(fieldName);
          if (fileUpload) {
            fileUpload.clear();
          }

          // Trigger change detection after successful upload
          this.triggerChangeDetection();

          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }
  hasError(controlName: string, errorName: string): boolean {
    const control = this.registrationForm.get(controlName);
    return (control?.touched && control?.hasError(errorName)) || false;
  }

  onSubmit(): void {
    if (!this.registrationForm.valid) return;

    // Force change detection check before submission
    this.checkForChanges();

    const formData = this.prepareRequestPayload();

    if (this.isEditMode) {
      console.log('=== EDIT MODE SUBMISSION DEBUG ===');
      console.log('Has changes:', this.hasChanges);
      console.log('Form dirty status:', {
        basicInfoForm: this.basicInfoForm.dirty,
        businessInfoForm: this.businessInfoForm.dirty,
        bankInfoForm: this.bankInfoForm.dirty,
        introducerInfoForm: this.introducerInfoForm.dirty,
        licenseInfoForm: this.licenseInfoForm.dirty,
        attachmentInfoForm: this.attachmentInfoForm.dirty,
        registrationForm: this.registrationForm.dirty,
      });
      console.log(
        'Current attachment values:',
        this.attachmentInfoForm.getRawValue()
      );
      console.log(
        'Initial attachment values:',
        this.initialFormValues?.attachmentInfo
      );

      if (!this.hasChanges) {
        this.alertService.showAlertMessage('No changes detected', 'WARNING');
        return;
      }

      // Only send changed fields in edit mode
      const changedFields = removeNullAndUndefined(
        this.getChangedFields(this.originalData, formData)
      );

      this.registrationService
        .updatePra(changedFields, this.originalData)
        .subscribe({
          next: (res: any) => {
            this.alertService.showSuccessMessage(res.responseMessage);
            this.router.navigate(['/admin/pra/all']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error?.responseMessage || 'An error occurred',
              err.error?.responseCode || 'ERROR'
            );
          },
        });
    } else {
      this.registrationService.onSubmit(formData).subscribe({
        next: (res: any) => {
          this.handleSubmitResponse(res);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    }
  }

  private handleSubmitResponse(res: any): void {
    if (res.responseCode === 'S100000') {
      this.alertService.showSuccessMessage(
        res.responseMessage,
        res.responseCode
      );
      this.router.navigate(['/admin/pra/all']);
    } else {
      this.alertService.showCommonAlertMessage(
        res.responseMessage || 'Operation failed',
        res.responseCode || 'ERROR'
      );
    }
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next(true);
    this.$unsubscribe.complete();
    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
    }
  }

  onBranchChange(event: any): void {
    const selectedBranchValue = event.value;
    if (selectedBranchValue) {
      const selectedBranch = this.branchList.find(
        (b) => b.value === selectedBranchValue
      );

      if (selectedBranch) {
        this.bankInfoForm.patchValue(
          {
            branchName: selectedBranch.value,
            routingNumber: selectedBranch.routingNumber || '',
          },
          { emitEvent: false }
        ); // Prevent infinite loops
      }
    }
  }
  copyPresentToPermanent(event: any) {
    if (event.checked) {
      this.basicInfoForm.patchValue({
        permanentaddress: this.basicInfoForm.get('presentaddress')?.value,
        permanentDistrict: this.basicInfoForm.get('presentDistrict')?.value,
      });
      this.onPermanentDistrictChange();

      // Subscribe to thana options changes
      this.addressService
        .getThanas(this.basicInfoForm.get('permanentDistrict')?.value?.label)
        .pipe(
          take(1),
          filter((response: any) => !!response?.data?.data)
        )
        .subscribe(() => {
          // Once thanas are loaded, set the thana value
          this.basicInfoForm.patchValue({
            permanentThana: this.basicInfoForm.get('presentThana')?.value,
          });

          // Trigger thana change manually
          this.onPermanentThanaChange();

          // Subscribe to post office options changes
          this.addressService
            .getPostOffices(this.basicInfoForm.get('permanentThana')?.value)
            .pipe(
              take(1),
              filter((response: any) => !!response?.data?.data)
            )
            .subscribe(() => {
              // Once post offices are loaded, set the postal code
              this.basicInfoForm.patchValue({
                permanentPostalcode:
                  this.basicInfoForm.get('presentPostalcode')?.value,
              });
            });
        });
    } else {
      // Clear all permanent address fields
      this.basicInfoForm.patchValue({
        permanentaddress: '',
        permanentDistrict: '',
        permanentThana: '',
        permanentPostalcode: '',
      });

      // Clear options
      this.permanentThanaOptions = [];
      this.permanentPostOfficeOptions = [];
    }
  }

  isPresentAddressComplete(): boolean {
    const presentControls = [
      'presentaddress',
      'presentDistrict',
      'presentThana',
      'presentPostalcode',
    ];

    return presentControls.every((controlName) => {
      const control = this.basicInfoForm.get(controlName);
      return control?.value && !control.errors;
    });
  }
  getImageUrl(imageData: string): string {
    return this.commonService.getImageUrl(imageData);
  }
  private triggerChangeDetection(): void {
    console.log('Manually triggering change detection...');
    this.checkForChanges();
  }

  public resetFormToOriginalState(): void {
    if (this.initialFormValues) {
      console.log('Resetting form to original state...');
      this.basicInfoForm.patchValue(this.initialFormValues.basicInfo);
      this.businessInfoForm.patchValue(this.initialFormValues.businessInfo);
      this.bankInfoForm.patchValue(this.initialFormValues.bankInfo);
      this.introducerInfoForm.patchValue(this.initialFormValues.introducerInfo);
      this.licenseInfoForm.patchValue(this.initialFormValues.licenseInfo);
      this.attachmentInfoForm.patchValue(this.initialFormValues.attachmentInfo);

      // Reset form states
      this.registrationForm.markAsPristine();
      this.registrationForm.markAsUntouched();
      this.basicInfoForm.markAsPristine();
      this.basicInfoForm.markAsUntouched();
      this.businessInfoForm.markAsPristine();
      this.businessInfoForm.markAsUntouched();
      this.bankInfoForm.markAsPristine();
      this.bankInfoForm.markAsUntouched();
      this.introducerInfoForm.markAsPristine();
      this.introducerInfoForm.markAsUntouched();
      this.licenseInfoForm.markAsPristine();
      this.licenseInfoForm.markAsUntouched();
      this.attachmentInfoForm.markAsPristine();
      this.attachmentInfoForm.markAsUntouched();

      this.hasChanges = false;
      console.log('Form reset to original state');
    }
  }

  private getFileUploadComponent(fieldName: string): any {
    const components = this.fileUploads.toArray();
    switch (fieldName) {
      case 'nidFront':
        return components[0];
      case 'nidBack':
        return components[1];
      case 'picture':
        return components[2];
      case 'tradeLicense':
        return components[3];
      default:
        return null;
    }
  }

  // Method to handle date selection
  onTradeLicenseExpiryDateSelect(event: any): void {
    const date = event;
    this.licenseInfoForm.patchValue({
      tradeLicenseExpiryDate: date,
    });
  }

  onBusinessDivisionChange(selectedDivision: string) {
    if (selectedDivision) {
      this.addressService
        .getDistrictListunderDivision(selectedDivision)
        .subscribe(
          (response: any) => {
            if (response?.data) {
              this.BusinessDistrict = response.data.map((item: any) => ({
                label: item.district,
                value: item.district,
              }));
            } else {
              this.BusinessDistrict = [];
            }
          },
          (error) => {
            console.error('Error fetching districts:', error);
          }
        );
    } else {
      this.BusinessDistrict = [];
    }
  }

  exportPRAOnboardingTemplate() {
    this.registrationService.exportPRAOnboardingTemplate().subscribe({
      next: (res: any) => {
        this.downloadFile(res);
        if (res.body.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }
  downloadFile(res: any) {
    const fileName = 'PRA-Onboarding-template';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
  downloadBulk(res: any) {
    const fileName = 'PRA-Onboarding-Bulk-Upload-Result';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }

  onBulkUpload(event: any): void {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      this.alertService.showWarningMessage(
        'Please upload only Excel files (.xlsx or .xls)',
        'ERROR'
      );
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    this.registrationService.bulkPRAOnboarding(formData).subscribe({
      next: (res: any) => {
        this.bulkUploadResult = res;
        this.showBulkUploadResult = true;
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  closeBulkUploadResultDialog() {
    this.showBulkUploadResult = false;
    this.bulkUploadResult = null;
  }
  downloadBulkUploadFile(url: string): void {
    if (!url) return;
    // You may need to adjust IMAGE_BASE_URL import if needed
    const token = sessionStorage.getItem('authtoken');
    if (!token) {
      this.alertService.showCommonAlertMessage('No token found', 'ERROR');
      return;
    }
    this.registrationService.downloadBulkResult(url, token).subscribe({
      next: (res: any) => {
        this.downloadBulk(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }
  private async loadThanas(prefix: string, district: string): Promise<void> {
    return lastValueFrom(
      this.addressService.getThanas(district).pipe(
        tap((response: any) => {
          const thanas = response?.data?.data || [];
          const options = thanas.map((t: any) => ({
            label: t.thana,
            value: t.thana,
          }));

          if (prefix === 'present') {
            this.presentThanaOptions = options;
          } else {
            this.permanentThanaOptions = options;
          }
        })
      )
    );
  }

  private async loadPostOffices(prefix: string, thana: string): Promise<void> {
    return lastValueFrom(
      this.addressService.getPostOffices(thana).pipe(
        tap((response: any) => {
          const postOffices = response?.data?.data || [];
          const options = postOffices.map((p: any) => ({
            label: p.postOffice,
            value: p.postCode,
          }));

          if (prefix === 'present') {
            this.presentPostOfficeOptions = options;
          } else {
            this.permanentPostOfficeOptions = options;
          }
        })
      )
    );
  }

  private async loadBusinessDistricts(division: string): Promise<void> {
    return lastValueFrom(
      this.addressService.getDistrictListunderDivision(division).pipe(
        tap((response: any) => {
          const districts = response?.data || [];
          this.BusinessDistrict = districts.map((d: any) => ({
            label: d.district,
            value: d.district,
          }));
        })
      )
    );
  }

  private async loadBusinessThanas(district: string): Promise<void> {
    return lastValueFrom(
      this.addressService.getThanas(district).pipe(
        tap((response: any) => {
          const thanas = response?.data?.data || [];
          this.businessThanaOptions = thanas.map((t: any) => ({
            label: t.thana,
            value: t.thana,
          }));
        })
      )
    );
  }

  getMerchantBankList(mobile: any): Promise<void> {
    return new Promise((resolve, reject) => {
      this.merchantDetailsService.getMerchantBankList(mobile).subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.bankInfo = res?.body?.data?.data[0];

            if (this.bankInfo) {
              // Store previous bank information
              this.previousBankInfo = {
                bankAccountNumber: this.bankInfo.bankAccountNumber || '',
                bankAccountName: this.bankInfo.bankAccountName || '',
                bankName: this.bankInfo.bankName || '',
                bankBranchName: this.bankInfo.bankBranchName || '',
                routingNumber: this.bankInfo.routingNumber || '',
              };

              // Patch the form with current values
              this.bankInfoForm.patchValue({
                accountNumber: this.bankInfo.bankAccountNumber,
                accountName: this.bankInfo.bankAccountName,
                routingNumber: this.bankInfo.routingNumber,
              });

              const bankName = this.bankList.find(
                (bank) => bank.label === this.bankInfo.bankName
              );

              if (bankName) {
                this.bankInfoForm.patchValue({
                  bankName: bankName.value,
                });

                this.dropdownservice.getBranches(bankName.value).subscribe({
                  next: (branchResponse: any) => {
                    if (
                      branchResponse.responseCode === 'S100000' &&
                      Array.isArray(branchResponse.data)
                    ) {
                      this.branchList = branchResponse.data.map((b: any) => ({
                        label: b.branchName,
                        value: b.branchName,
                        routingNumber: b.routingNumber,
                      }));

                      const branch = this.branchList.find(
                        (b) => b.label === this.bankInfo.bankBranchName
                      );

                      if (branch) {
                        this.bankInfoForm.patchValue({
                          branchName: branch.value,
                          routingNumber:
                            this.bankInfo.routingNumber || branch.routingNumber,
                        });
                      } else {
                        this.bankInfoForm.patchValue({
                          routingNumber: this.bankInfo.routingNumber,
                        });
                      }

                      this.initialFormValues.bankInfo =
                        this.bankInfoForm.getRawValue();
                      this.bankInfoForm.markAsPristine();
                      resolve();
                    }
                  },
                  error: (error) => {
                    this.bankInfoForm.patchValue({
                      routingNumber: this.bankInfo.routingNumber,
                    });

                    this.initialFormValues.bankInfo =
                      this.bankInfoForm.getRawValue();
                    this.bankInfoForm.markAsPristine();
                    resolve();
                  },
                });
              } else {
                this.bankInfoForm.patchValue({
                  routingNumber: this.bankInfo.routingNumber,
                });

                this.initialFormValues.bankInfo =
                  this.bankInfoForm.getRawValue();
                this.bankInfoForm.markAsPristine();
                resolve();
              }
            } else {
              this.initialFormValues.bankInfo = this.bankInfoForm.getRawValue();
              this.bankInfoForm.markAsPristine();
              resolve();
            }
          } else {
            this.alertService.showAlertMessage(
              res.responseCode,
              res.responseMessage
            );
            resolve();
          }
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
          reject(err);
        },
      });
    });
  }
  private trackFormChanges(): void {
    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
    }

    if (this.initialFormValues) {
      console.log('Starting form change tracking...');
      this.formChangesSubscription = merge(
        this.basicInfoForm.valueChanges,
        this.businessInfoForm.valueChanges,
        this.bankInfoForm.valueChanges,
        this.introducerInfoForm.valueChanges,
        this.licenseInfoForm.valueChanges,
        this.attachmentInfoForm.valueChanges
      )
        .pipe(debounceTime(300), distinctUntilChanged())
        .subscribe(() => {
          console.log('Form change detected, checking for changes...');
          this.checkForChanges();
        });
    } else {
      console.log(
        'Form change tracking not started: initialFormValues not set'
      );
    }
  }

  private checkForChanges(): void {
    if (!this.isEditMode || !this.originalData || !this.initialFormValues) {
      this.hasChanges = true;
      console.log(
        'Change detection skipped: missing isEditMode, originalData, or initialFormValues'
      );
      return;
    }

    const currentData = this.prepareRequestPayload();
    const changedProperties = this.getChangedFields(
      this.originalData,
      currentData
    );
    this.hasChanges = Object.keys(changedProperties).length > 0;

    // Debug logging for change detection
    console.log('=== CHANGE DETECTION DEBUG ===');
    console.log('Has changes:', this.hasChanges);
    console.log('Changed properties:', changedProperties);
    console.log('Form dirty status:', {
      basicInfoForm: this.basicInfoForm.dirty,
      businessInfoForm: this.businessInfoForm.dirty,
      bankInfoForm: this.bankInfoForm.dirty,
      introducerInfoForm: this.introducerInfoForm.dirty,
      licenseInfoForm: this.licenseInfoForm.dirty,
      attachmentInfoForm: this.attachmentInfoForm.dirty,
      registrationForm: this.registrationForm.dirty,
    });
    console.log(
      'Current attachment values:',
      this.attachmentInfoForm.getRawValue()
    );
    console.log(
      'Initial attachment values:',
      this.initialFormValues?.attachmentInfo
    );
    console.log('Original data structure:', {
      ekycData: this.originalData.ekycData,
      userDetails: this.originalData.userDetails,
    });
    console.log('Current data structure:', {
      ekycData: currentData.ekycData,
      userDetails: currentData.userDetails,
    });
    console.log('=== END CHANGE DETECTION DEBUG ===');
  }
  private getChangedFields(originalData: any, currentData: any): any {
    const changes: any = {};

    if (!this.initialFormValues || !this.previousBankInfo) {
      console.warn('Initial form values or original bank info not set');
      return changes;
    }

    const currentFormValues = {
      basicInfo: this.basicInfoForm.getRawValue(),
      businessInfo: this.businessInfoForm.getRawValue(),
      bankInfo: this.bankInfoForm.getRawValue(),
      introducerInfo: this.introducerInfoForm.getRawValue(),
      licenseInfo: this.licenseInfoForm.getRawValue(),
      attachmentInfo: this.attachmentInfoForm.getRawValue(),
    };

    function normalizeValue(value: any): any {
      if (value === null || value === undefined || value === '') {
        return '';
      }
      if (typeof value === 'string') {
        return value.trim();
      }
      if (typeof value === 'object' && value !== null) {
        // Handle dropdown objects with label/value
        if (value.label !== undefined) {
          return value.label;
        }
        if (value.value !== undefined) {
          return value.value;
        }
        // Fallback for unexpected objects
        return String(value);
      }
      return value;
    }

    function normalizeDate(value: any): string {
      if (!value) return '';
      const date = new Date(value);
      return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
    }

    const formChanges: any = {
      basicInfo: {},
      businessInfo: {},
      bankInfo: {},
      introducerInfo: {},
      licenseInfo: {},
      attachmentInfo: {},
    };

    // Check Basic Info (exclude read-only fields in edit mode)
    for (const key of Object.keys(currentFormValues.basicInfo)) {
      // Skip read-only fields in edit mode
      if (this.isEditMode && !this.isReverted && ['phone', 'nid', 'dob'].includes(key)) {
        continue;
      }

      const initialValue = normalizeValue(
        this.initialFormValues.basicInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.basicInfo[key]);
      if (key === 'dob') {
        if (normalizeDate(initialValue) !== normalizeDate(currentValue)) {
          formChanges.basicInfo[key] = currentValue;
        }
      } else if (initialValue !== currentValue) {
        formChanges.basicInfo[key] = currentValue;
      }
    }

    // Check Business Info
    for (const key of Object.keys(currentFormValues.businessInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.businessInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.businessInfo[key]);
      if (initialValue !== currentValue) {
        formChanges.businessInfo[key] = currentValue;
      }
    }

    // Check Bank Info
    for (const key of Object.keys(currentFormValues.bankInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.bankInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.bankInfo[key]);
      if (initialValue !== currentValue) {
        formChanges.bankInfo[key] = currentValue;
      }
    }

    // Introducer Info Changes
    for (const key of Object.keys(currentFormValues.introducerInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.introducerInfo?.[key]
      );
      const currentValue = normalizeValue(
        currentFormValues.introducerInfo[key]
      );
      if (initialValue !== currentValue) {
        formChanges.introducerInfo[key] = currentValue;
      }
    }

    // Check License Info
    for (const key of Object.keys(currentFormValues.licenseInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.licenseInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.licenseInfo[key]);
      if (key === 'tradeLicenseExpiryDate') {
        if (normalizeDate(initialValue) !== normalizeDate(currentValue)) {
          formChanges.licenseInfo[key] = {
            change: currentValue
              ? `${currentValue} (Previous: ${initialValue})`
              : `${currentValue}`,
          };
        }
      } else if (initialValue !== currentValue) {
        formChanges.licenseInfo[key] = currentValue;
      }
    }

    // Check Attachment Info
    for (const key of Object.keys(currentFormValues.attachmentInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.attachmentInfo?.[key]
      );
      const currentValue = normalizeValue(
        currentFormValues.attachmentInfo[key]
      );
      if (initialValue !== currentValue) {
        formChanges.attachmentInfo[key] = currentValue;
      }
    }

    // Map form changes to API payload structure
    if (
      Object.keys(formChanges.basicInfo).length > 0 ||
      Object.keys(formChanges.businessInfo).length > 0 ||
      Object.keys(formChanges.bankInfo).length > 0 ||
      Object.keys(formChanges.introducerInfo).length > 0 ||
      Object.keys(formChanges.licenseInfo).length > 0 ||
      Object.keys(formChanges.attachmentInfo).length > 0
    ) {
      const basicInfoChanges: any = {};
      const userDetailsChanges: any = {};
      const ekycDataChanges: any = {};
      const bankInfoChanges: any = {};

      // Basic Info Changes
      if (formChanges.basicInfo.phone) {
        changes.phoneNo = currentData.phoneNo;
      }
      if (formChanges.basicInfo.fullName) {
        ekycDataChanges.fullName = currentData.ekycData.fullName;
      }
      if (formChanges.basicInfo.dob) {
        ekycDataChanges.dob = currentData.ekycData.dob;
      }
      if (formChanges.basicInfo.nid) {
        ekycDataChanges.nid = currentData.ekycData.nid;
      }
      if (formChanges.basicInfo.email) {
        basicInfoChanges.email = currentData.basicInformation.email;
      }
      if (formChanges.basicInfo.gender) {
        const genderValue = normalizeValue(currentFormValues.basicInfo.gender);
        ekycDataChanges.gender = genderValue;
      }
      if (formChanges.basicInfo.occupation) {
        basicInfoChanges.occupation = currentData.basicInformation.occupation;
      }
      if (formChanges.basicInfo.presentaddress) {
        ekycDataChanges.presentAddress = currentData.ekycData.presentAddress;
      }
      if (formChanges.basicInfo.presentDistrict) {
        ekycDataChanges.presentDistrict = currentData.ekycData.presentDistrict;
      }
      if (formChanges.basicInfo.presentThana) {
        ekycDataChanges.presentThana = currentData.ekycData.presentThana;
      }
      if (formChanges.basicInfo.presentPostalcode) {
        ekycDataChanges.presentPostalCode =
          currentData.ekycData.presentPostalCode;
      }
      if (formChanges.basicInfo.permanentaddress) {
        ekycDataChanges.permanentAddress =
          currentData.ekycData.permanentAddress;
      }
      if (formChanges.basicInfo.permanentDistrict) {
        ekycDataChanges.permanentDistrict =
          currentData.ekycData.permanentDistrict;
      }
      if (formChanges.basicInfo.permanentThana) {
        ekycDataChanges.permanentThana = currentData.ekycData.permanentThana;
      }
      if (formChanges.basicInfo.permanentPostalcode) {
        ekycDataChanges.permanentPostalCode =
          currentData.ekycData.permanentPostalCode;
      }

      // Business Info Changes
      if (formChanges.businessInfo.businessName) {
        userDetailsChanges.businessName = currentData.userDetails.businessName;
        userDetailsChanges.organizationName =
          currentData.userDetails.businessName;
      }
      if (formChanges.businessInfo.businessType) {
        userDetailsChanges.typeOfBusiness =
          currentData.userDetails.typeOfBusiness;
      }
      if (formChanges.businessInfo.businessAddress) {
        userDetailsChanges.businessAddress =
          currentData.userDetails.businessAddress;
      }
      if (formChanges.businessInfo.businessDivision) {
        userDetailsChanges.businessDivision =
          currentData.userDetails.businessDivision;
      }
      if (formChanges.businessInfo.businessDistrict) {
        userDetailsChanges.businessDistrict =
          currentData.userDetails.businessDistrict;
      }
      if (formChanges.businessInfo.businessThana) {
        userDetailsChanges.businessThana =
          currentData.userDetails.businessThana;
      }

      // Bank Info Changes
      if (formChanges.bankInfo.accountNumber) {
        bankInfoChanges.bankAccountNo =
          currentData.bankInformation.bankAccountNo;
      }
      if (formChanges.bankInfo.accountName) {
        bankInfoChanges.bankAccountName =
          currentData.bankInformation.bankAccountName;
      }
      if (formChanges.bankInfo.bankName) {
        bankInfoChanges.bankName = currentData.bankInformation.bankName;
      }
      if (formChanges.bankInfo.branchName) {
        bankInfoChanges.bankBranchName =
          currentData.bankInformation.bankBranchName;
      }
      if (formChanges.bankInfo.routingNumber) {
        bankInfoChanges.routingNumber =
          currentData.bankInformation.routingNumber;
      }

      // Introducer Info Changes
      if (formChanges.introducerInfo.introducerWallet) {
        userDetailsChanges.introducerWallet =
          currentData.userDetails.introducerWallet;
      }
      if (formChanges.introducerInfo.introducerName) {
        userDetailsChanges.introducerName =
          currentData.userDetails.introducerName;
      }
      if (formChanges.introducerInfo.introducerNID) {
        userDetailsChanges.introducerId = currentData.userDetails.introducerId;
      }
      if (formChanges.introducerInfo.introducerPhone) {
        userDetailsChanges.introducerPhone =
          currentData.userDetails.introducerPhone;
      }
      if (formChanges.introducerInfo.introducerRelation) {
        userDetailsChanges.introducerRelation =
          currentData.userDetails.introducerRelation;
      }

      // License Info Changes
      if (formChanges.licenseInfo.tradeLicenseNumber) {
        userDetailsChanges.tradeLicenseNumber =
          currentData.userDetails.tradeLicenseNumber;
      }
      if (formChanges.licenseInfo.tradeLicenseAuthority) {
        userDetailsChanges.tradeLicenseAuthority =
          currentData.userDetails.tradeLicenseAuthority;
      }
      if (formChanges.licenseInfo.taxIdNumber) {
        userDetailsChanges.taxIdNumber = currentData.userDetails.taxIdNumber;
      }
      if (formChanges.licenseInfo.tradeLicenseExpiryDate) {
        userDetailsChanges.tradeLicenseExpiryDate =
          currentData.userDetails.tradeLicenseExpiryDate;
      }

      // Attachment Changes
      const attachmentChanges: any = {};
      ['nidFront', 'nidBack', 'picture', 'tradeLicense'].forEach((field) => {
        const formField =
          field === 'picture'
            ? 'liveSelfieImageData'
            : field === 'tradeLicense'
            ? 'tradeLicenseAttachment'
            : `${field}ImageData`;

        const originalValue = normalizeValue(
          originalData.ekycData?.[formField] ||
            originalData.userDetails?.[formField]
        );
        const currentValue = normalizeValue(
          currentData.ekycData?.[formField] ||
            currentData.userDetails?.[formField]
        );

        console.log(`Attachment comparison for ${field}:`, {
          originalValue,
          currentValue,
          formField,
          hasChanged: originalValue !== currentValue,
        });

        if (originalValue !== currentValue) {
          if (field === 'tradeLicense') {
            attachmentChanges[formField] = currentData.userDetails[formField];
          } else {
            attachmentChanges[formField] = currentData.ekycData[formField];
          }
          console.log(
            `Attachment change detected for ${field}: ${attachmentChanges[formField]}`
          );
        }
      });

      // Separate attachment changes by their target location
      const ekycAttachmentChanges: any = {};
      const userDetailsAttachmentChanges: any = {};

      Object.keys(attachmentChanges).forEach((key) => {
        if (key === 'tradeLicenseAttachment') {
          userDetailsAttachmentChanges[key] = attachmentChanges[key];
        } else {
          ekycAttachmentChanges[key] = attachmentChanges[key];
        }
      });

      // Combine changes
      if (Object.keys(basicInfoChanges).length > 0) {
        changes.basicInformation = basicInfoChanges;
      }
      if (
        Object.keys(userDetailsChanges).length > 0 ||
        Object.keys(userDetailsAttachmentChanges).length > 0
      ) {
        changes.userDetails = {
          ...userDetailsChanges,
          ...userDetailsAttachmentChanges,
        };
      }
      if (
        Object.keys(ekycDataChanges).length > 0 ||
        Object.keys(ekycAttachmentChanges).length > 0
      ) {
        changes.ekycData = { ...ekycDataChanges, ...ekycAttachmentChanges };
      }
      if (Object.keys(bankInfoChanges).length > 0) {
        changes.bankInformation = bankInfoChanges;
      }
    }

    // console.log('Changed fields with change format:', changes);
    return changes;
  }

  public isFormValid(form: FormGroup): boolean {
    if (this.isEditMode) {
      // In edit mode, we need to check if the form is valid considering disabled controls
      const disabledControls: { [key: string]: boolean } = {};

      // Store which controls were disabled
      Object.keys(this.basicInfoForm.controls).forEach((key) => {
        const control = this.basicInfoForm.get(key);
        if (control?.disabled) {
          disabledControls[key] = true;
          control.enable();
        }
      });

      const isValid =
        this.basicInfoForm.valid &&
        this.businessInfoForm.valid &&
        this.introducerInfoForm.valid;

      // Re-disable the controls that were disabled
      Object.keys(disabledControls).forEach((key) => {
        this.basicInfoForm.get(key)?.disable();
      });

      return isValid;
    }
    return form.valid;
  }
}
