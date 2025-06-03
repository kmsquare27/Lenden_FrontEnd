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
import * as saveAs from 'file-saver';
import moment from 'moment';
import { DialogModule } from 'primeng/dialog';
import { FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import { lastValueFrom, merge, Subscription } from 'rxjs';
import {
  filter,
  take,
  tap,
  debounceTime,
  distinctUntilChanged,
} from 'rxjs/operators';
import { FileService } from 'src/app/core/services/file.service';
import {
  removeNullAndUndefined,
  UserType,
} from 'src/app/shared/common/common.constant';
import { AddressServiceService } from 'src/app/shared/services/address-service.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DropDownServiceService } from 'src/app/shared/services/drop-down-service.service';
import { NidlengthvalidationService } from 'src/app/shared/services/nidlengthvalidation.service';
import { AgeValidatorService } from 'src/app/shared/validators/age.validator';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { MerchantDetailsService } from '../../merchant/merchant-details/merchant-details.service';
import { PraService } from '../pra.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

interface DropdownOption {
  label: string;
  value: string;
  key?: string;
}

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.component.html',
  styleUrls: ['./onboarding.component.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgIf,
    NgClass,
    NgFor,
    UIComponentModule,
    FileUploadModule,
    ImageModule,
    DialogModule,
  ],
})
export class OnboardingComponent implements OnInit, OnDestroy {
  basicInfoForm!: FormGroup;
  businessInfoForm!: FormGroup;
  bankInfoForm!: FormGroup;
  nomineeInfoForm!: FormGroup;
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
    // SOURCE_OF_INCOME: [],
    BusinessServiceChannel: [],
    BUSINESS_TYPE: [],
  };
  defaultCalendarDate = moment().subtract(18, 'years').toDate();
  bankList: { label: string; value: string }[] = [];
  branchList: { label: string; value: string }[] = [];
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
  merchantId: string | null = null;
  originalData: any = null;
  hasChanges: boolean = false;
  formChangesSubscription: Subscription | null = null;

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

  // ngOnInit(): void {
  //   // this.basicInfoForm = this.fb.group({
  //   //   userType: UserType.RETAIL_MERCHANT,
  //   //   phone: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
  //   //   walletNo: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
  //   //   fullName: ['', Validators.required],
  //   //   occupation: ['', Validators.required],
  //   //   gender: ['', Validators.required],
  //   //   nid: [
  //   //     '',
  //   //     [
  //   //       Validators.required,
  //   //       Validators.pattern('^[0-9]+$'),
  //   //       this.nidlengthValidator.nidLengthValidator(), // Put it inside the validators array
  //   //     ],
  //   //   ],
  //   //   email: ['', [Validators.email]],
  //   //   dob: ['', [Validators.required, AgeValidatorService.validate()]],
  //   //   presentaddress: ['', Validators.required],
  //   //   presentPostalcode: ['', Validators.required],
  //   //   presentDistrict: ['', Validators.required],
  //   //   presentThana: ['', Validators.required],
  //   //   permanentaddress: ['', Validators.required],
  //   //   permanentPostalcode: ['', Validators.required],
  //   //   permanentDistrict: ['', Validators.required],
  //   //   permanentThana: ['', Validators.required],
  //   // });

  //   // this.businessInfoForm = this.fb.group({
  //   //   businessName: ['', Validators.required],
  //   //   businessType: ['', Validators.required],
  //   //   businessAddress: ['', Validators.required],
  //   //   businessDivision: ['', Validators.required],
  //   //   businessDistrict: ['', Validators.required],
  //   //   businessThana: ['', Validators.required],
  //   // });

  //   // this.bankInfoForm = this.fb.group({
  //   //   accountNumber: [''],
  //   //   accountName: [''],
  //   //   bankName: [''],
  //   //   branchName: [''],
  //   //   routingNumber: [''],
  //   // });
  //   // this.introducerInfoForm = this.fb.group({
  //   //   introducerWallet: ['', Validators.required],
  //   //   introducerName: ['', Validators.required],
  //   //   introducerNID: [
  //   //     '',
  //   //     [
  //   //       Validators.required,
  //   //       Validators.pattern('^[0-9]+$'),
  //   //       this.nidlengthvalidation.nidLengthValidator(),
  //   //     ],
  //   //   ],
  //   //   introducerPhone: [
  //   //     '',
  //   //     [Validators.required, Validators.pattern('^[0-9]{11}$')],
  //   //   ],
  //   //   introducerRelation: ['', Validators.required],
  //   // });

  //   // this.licenseInfoForm = this.fb.group({
  //   //   tradeLicenseNumber: [''],
  //   //   tradeLicenseAuthority: [''],
  //   //   taxIdNumber: [''],
  //   //   tradeLicenseExpiryDate: [null],
  //   // });
  //   // this.attachmentInfoForm = this.fb.group({
  //   //   nidFront: [null, Validators.required],
  //   //   nidBack: [null, Validators.required],
  //   //   tradeLicense: [null],
  //   //   picture: [null, Validators.required],
  //   // });

  //   // this.registrationForm = this.fb.group({
  //   //   basicInfo: this.basicInfoForm,
  //   //   businessInfo: this.businessInfoForm,
  //   //   bankInfo: this.bankInfoForm,
  //   //   introducerInfo: this.introducerInfoForm,
  //   //   licenseInfo: this.licenseInfoForm,
  //   //   attachmentInfo: this.attachmentInfoForm,
  //   // });
  //   this.initializeForms()
  //   this.loadInitialData();
  //   this.loadDistricts();
  //   this.loadDivisions();
  //   this.fetchDropdownOptions('GENDER');
  //   this.fetchDropdownOptions('OCCUPATION');
  //   this.fetchDropdownOptions('SOURCE_OF_INCOME');
  //   this.fetchDropdownOptions('BusinessServiceChannel');
  //   this.fetchDropdownOptions('BUSINESS_TYPE');
  //   this.loadBankList();

  //   // Add form change tracking
  //   this.trackFormChanges();

  //   // Check for edit mode
  //   const mobile = this.activatedRoute.snapshot.params['mobile'];
  //   if (mobile) {
  //     this.isEditMode = true;
  //     this.loadMerchantData(mobile);
  //     this.trackFormChanges();
  //   }
  //   if (this.isEditMode) {
  //     this.setAttachmentValidators(false);
  //   }
  // }

  ngOnInit(): void {
    this.initializeForms();
    this.loadInitialData();

    const mobile = this.activatedRoute.snapshot.params['mobile'];
    if (mobile) {
      this.isEditMode = true;
      this.loadMerchantData(mobile);
      this.trackFormChanges();
    }
    if (this.isEditMode) {
      this.setAttachmentValidators(false);
    }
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
      introducerWallet: ['', Validators.required],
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
    const phoneValue = this.basicInfoForm.get('phone')?.value;
    this.walletNo = phoneValue;
    this.basicInfoForm.patchValue({
      walletNo: phoneValue,
    });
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
    this.dropdownservice.getBranches(bank).subscribe({
      next: (response: any) => {
        if (
          response.responseCode === 'S100000' &&
          Array.isArray(response.data)
        ) {
          this.branchList = response.data;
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
          this.dropdownOptions[dropdownType] = response.data;
        }
      },
      (error) => {
        console.error(`Error fetching options for ${dropdownType}:`, error);
      }
    );
  }
  prepareRequestPayload(): any {
    const formValue = this.registrationForm.value;

    try {
      const basicInformation = {
        occupation: formValue.basicInfo.occupation || null,
      };

      const licenseExpiryDate = formValue.licenseInfo.tradeLicenseExpiryDate;
      const formattedExpiryDate = licenseExpiryDate
        ? moment(licenseExpiryDate).format('YYYY-MM-DD')
        : null;

      const userDetails = {
        organizationName: formValue.businessInfo.businessName || null,
        businessName: formValue.businessInfo.businessName || null,
        typeOfBusiness: formValue.businessInfo.businessType || null,
        businessDivision:
          formValue.businessInfo.businessDivision?.value || null,
        businessDistrict:
          formValue.businessInfo.businessDistrict?.value || null,
        businessThana: formValue.businessInfo.businessThana?.value || null,
        businessArea: formValue.businessInfo.businessArea || null,
        businessAddress: formValue.businessInfo.businessAddress || null,
        tradeLicenseNumber: formValue.licenseInfo.tradeLicenseNumber || null,
        tradeLicenseAuthority:
          formValue.licenseInfo.tradeLicenseAuthority || null,
        tradeLicenseAttachment: formValue.attachmentInfo.tradeLicense || null,
        taxIdNumber: formValue.licenseInfo.taxIdNumber || null,
        TINNumber: formValue.licenseInfo.TINNumber || null,
        BINNumber: formValue.licenseInfo.BINNumber || null,
        tradeLicenseExpiryDate: formattedExpiryDate || null,
        distributorWalletNo: formValue.basicInfo.phone,
        businessEmail: formValue.businessInfo.businessEmail || null,
        proposedBusinessArea:
          formValue.businessInfo.proposedBusinessArea || null,
        proposedBusinessRegion:
          formValue.businessInfo.proposedBusinessRegion || null,
        proposedBusinessTerritory:
          formValue.businessInfo.proposedBusinessTerritory || null,
        dsrWalletNo: formValue.businessInfo.dsrWalletNo || null,
      };

      const ekycData = {
        fullName: formValue.basicInfo.fullName || null,
        dob: moment(formValue.basicInfo.dob).format('YYYY-MM-DD'),
        nid: formValue.basicInfo.nid || null,
        bloodGroup: formValue.basicInfo.bloodGroup || null,
        presentAddress: formValue.basicInfo.presentaddress || null,
        permanentAddress: formValue.basicInfo.permanentaddress || null,

        presentDistrict: formValue.basicInfo.presentDistrict.label || null,
        presentThana: formValue.basicInfo.presentThana || null,
        presentPostalCode: formValue.basicInfo.presentPostalcode.value || null,

        permanentDistrict: formValue.basicInfo.permanentDistrict.label || null,
        permanentThana: formValue.basicInfo.permanentThana || null,
        permanentPostalCode:
          formValue.basicInfo.permanentPostalcode.value || null,
        gender: formValue.basicInfo.gender || null,
        nidFrontImageData: formValue.attachmentInfo.nidFront || null,
        nidBackImageData: formValue.attachmentInfo.nidBack || null,

        liveSelfieImageData: formValue.attachmentInfo.picture || null,
        fatherName: formValue.basicInfo.fatherName || null,
        motherName: formValue.basicInfo.motherName || null,
        presentDivision: formValue.basicInfo.presentDivision?.value || null,
        permanentDivision: formValue.basicInfo.permanentDivision?.value || null,
        signatureImageData: formValue.attachmentInfo.signature || null,
      };

      const bankInformation = {
        bankAccountNo: formValue.bankInfo.accountNumber || null,
        bankAccountName: formValue.bankInfo.accountName || null,
        bankName: formValue.bankInfo.bankName || null,
        bankBranchName: formValue.bankInfo.branchName.branchName || null,
        routingNumber: formValue.bankInfo.routingNumber || null,
      };

      if (this.cleanObject(bankInformation)) {
        return {
          userType: UserType.RETAIL_MERCHANT,
          phoneNo: formValue.basicInfo.phone,
          basicInformation: this.cleanObject(basicInformation),
          userDetails: this.cleanObject({
            ...userDetails,
            introducerWallet: formValue.introducerInfo.introducerWallet || null,
            introducerName: formValue.introducerInfo.introducerName || null,
            introducerId: formValue.introducerInfo.introducerNID || null,
            introducerPhone: formValue.introducerInfo.introducerPhone || null,
            introducerRelation:
              formValue.introducerInfo.introducerRelation || null,
          }),
          ekycData: this.cleanObject(ekycData),
          bankInformation: this.cleanObject(bankInformation),
        };
      } else {
        return {
          userType: UserType.RETAIL_MERCHANT,
          phoneNo: formValue.basicInfo.phone,
          basicInformation: this.cleanObject(basicInformation),
          userDetails: this.cleanObject({
            ...userDetails,
            introducerWallet: formValue.introducerInfo.introducerWallet || null,
            introducerName: formValue.introducerInfo.introducerName || null,
            introducerId: formValue.introducerInfo.introducerNID || null,
            introducerPhone: formValue.introducerInfo.introducerPhone || null,
            introducerRelation:
              formValue.introducerInfo.introducerRelation || null,
          }),
          ekycData: this.cleanObject(ekycData),
        };
      }
    } catch (error) {
      console.error('Error in prepareRequestPayload:', error);
      return null;
    }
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
          // Update form control and preview
          this.attachmentInfoForm.get(fieldName)?.setValue(res.body.data);
          this.attachmentInfoForm.get(fieldName)?.markAsTouched();
          this.imagePreview[fieldName] = this.getImageUrl(res.body.data);
          this.attachmentInfoForm.markAsDirty();

          // Clear the file input
          const fileUpload = this.getFileUploadComponent(fieldName);
          if (fileUpload) {
            fileUpload.clear();
          }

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

  // onSubmit(): void {
  //   if (!this.registrationForm.valid) {
  //     return;
  //   }

  //   const requestPayload = this.prepareRequestPayload();
  //   if (!requestPayload) {
  //     this.alertService.showCommonAlertMessage(
  //       'Error preparing request data',
  //       'ERROR'
  //     );
  //     return;
  //   }

  //   if (this.isEditMode) {
  //     // Handle update
  //     // this.registrationService
  //     //   .updateMerchant(this.merchantId, requestPayload)
  //     //   .subscribe({
  //     //     next: (res: any) => this.handleSubmitResponse(res),
  //     //     error: (err: any) => {
  //     //       console.error('Error:', err);
  //     //       this.alertService.showCommonAlertMessage(
  //     //         err.error.responseMessage,
  //     //         err.error.responseCode
  //     //       );
  //     //     },
  //     //   });
  //     console.log('edit mode for pra');
  //   } else {
  //     // Handle create
  //     this.registrationService.onSubmit(requestPayload).subscribe({
  //       next: (res: any) => this.handleSubmitResponse(res),
  //       error: (err: any) => {
  //         console.error('Error:', err);
  //         this.alertService.showCommonAlertMessage(
  //           err.error.responseMessage,
  //           err.error.responseCode
  //         );
  //       },
  //     });
  //   }
  // }
   onSubmit(): void {
    if (!this.registrationForm.valid) return;

    const formData = this.prepareRequestPayload();

    if (this.isEditMode) {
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
            this.handleSubmitResponse(res);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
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
    if (res.responseCode.startsWith('S')) {
      this.alertService.showCommonAlertMessage(
        res.responseMessage,
        res.responseCode
      );
      this.router.navigate(['/admin/merchant/all']);
    } else {
      this.alertService.showCommonAlertMessage(
        res.responseMessage,
        res.responseCode
      );
    }
  }

  // Add ngOnDestroy to clean up subscription
  ngOnDestroy(): void {
    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
    }
  }

  onBranchChange(event: any): void {
    if (event.value) {
      const selectedBranch = event.value;
      this.bankInfoForm.patchValue({
        routingNumber: selectedBranch.routingNumber,
      });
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
  // private async loadMerchantData(mobile: string): Promise<void> {
  //   try {
  //     const res = await lastValueFrom(
  //       this.merchantDetailsService.getMerchantDetails(mobile)
  //     );

  //     if (res.body.responseCode === 'S100000') {
  //       this.originalData = removeNullAndUndefined(res.body.data);
  //       await this.populateFormWithMerchantData(this.originalData);
  //       await this.getMerchantBankList(mobile);
  //     }

  //     const attachments = res.body.data.attachments;
  //     this.imagePreview = {
  //       nidFront: attachments.nidFrontUrl,
  //       nidBack: attachments.nidBackUrl,
  //       tradeLicense: attachments.tradeLicenseUrl,
  //       picture: attachments.pictureUrl,
  //       signature: attachments.signatureUrl,
  //     };
  //   } catch (err: any) {
  //     this.alertService.showCommonAlertMessage(
  //       err.error.responseMessage,
  //       err.error.responseCode
  //     );
  //   }
  // }
  private loadMerchantData(mobile: string): void {
    this.merchantDetailsService.getMerchantDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === 'S100000') {
          this.originalData = removeNullAndUndefined(res.body.data);
          this.populateFormWithMerchantData(this.originalData);
          this.getMerchantBankList(mobile);
        }
        const attachments = res.body.data.attachments;
        this.imagePreview = {
          nidFront: attachments.nidFrontUrl,
          nidBack: attachments.nidBackUrl,
          tradeLicense: attachments.tradeLicenseUrl,
          picture: attachments.pictureUrl,
          signature: attachments.signatureUrl,
        };
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  private async populateFormWithMerchantData(merchantData: any): Promise<void> {
    try {
      const genderOption = this.dropdownOptions.GENDER.find(
        (opt: DropdownOption) => opt.value === merchantData.ekycData?.gender
      );
      const occupationOption = this.dropdownOptions.OCCUPATION.find(
        (opt: DropdownOption) =>
          opt.value === merchantData.basicInformation?.occupation
      );
      const businessTypeOption = this.dropdownOptions.BUSINESS_TYPE.find(
        (opt: DropdownOption) =>
          opt.value === merchantData.userDetails?.typeOfBusiness
      );

      // Basic Info
      this.basicInfoForm.patchValue({
        userType: UserType.RETAIL_MERCHANT,
        phone: merchantData.phoneNo,
        walletNo: merchantData.phoneNo,
        fullName: merchantData.ekycData?.fullName || '',
        occupation: occupationOption ? occupationOption.key : '',
        gender: genderOption ? genderOption.key : '',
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
                option.value === merchantData.ekycData.presentPostalCode?.value
            );
            this.basicInfoForm.patchValue({
              presentPostalcode: matchingPostalOption
                ? matchingPostalOption
                : merchantData.ekycData.presentPostalCode,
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
                option.value ===
                merchantData.ekycData.permanentPostalCode?.value
            );
            this.basicInfoForm.patchValue({
              permanentPostalcode: matchingPostalOption
                ? matchingPostalOption
                : merchantData.ekycData.permanentPostalCode,
            });
          }
        }
      }

      // Business Info
      this.businessInfoForm.patchValue({
        businessName: merchantData.userDetails?.businessName || '',
        businessType: businessTypeOption ? businessTypeOption.key : '',
        businessAddress: merchantData.userDetails?.businessAddress || '',
      });

      // Business Address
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

          if (merchantData.userDetails?.businessThana) {
            this.businessInfoForm.patchValue({
              businessThana: merchantData.userDetails.businessThana,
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
        signature: merchantData.ekycData?.signatureImageData || null,
      });

      // Set image previews
      if (merchantData.ekycData?.nidFrontImageData) {
        this.imagePreview['nidFront'] = this.getImageUrl(
          merchantData.ekycData.nidFrontImageData
        );
      }
      if (merchantData.ekycData?.nidBackImageData) {
        this.imagePreview['nidBack'] = this.getImageUrl(
          merchantData.ekycData.nidBackImageData
        );
      }
      if (merchantData.userDetails?.tradeLicenseAttachment) {
        this.imagePreview['tradeLicense'] = this.getImageUrl(
          merchantData.userDetails.tradeLicenseAttachment
        );
      }
      if (merchantData.ekycData?.liveSelfieImageData) {
        this.imagePreview['picture'] = this.getImageUrl(
          merchantData.ekycData.liveSelfieImageData
        );
      }
      if (merchantData.ekycData?.signatureImageData) {
        this.imagePreview['signature'] = this.getImageUrl(
          merchantData.ekycData.signatureImageData
        );
      }
    } catch (error) {
      console.error('Error populating form:', error);
      this.alertService.showCommonAlertMessage(
        'Error loading merchant data',
        'ERROR'
      );
    }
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

  // private async getMerchantBankList(mobile: string): Promise<void> {
  //   try {
  //     const res = await lastValueFrom(
  //       this.merchantDetailsService.getMerchantBankList(mobile)
  //     );

  //     if (res.body.responseCode === 'S100000') {
  //       this.bankInfo = res?.body?.data?.data[0];

  //       if (this.bankInfo) {
  //         this.bankInfoForm.patchValue({
  //           accountNumber: this.bankInfo.bankAccountNumber,
  //           accountName: this.bankInfo.bankAccountName,
  //           routingNumber: this.bankInfo.routingNumber,
  //         });

  //         const bankName = this.bankList.find(
  //           (bank) => bank.label === this.bankInfo.bankName
  //         );

  //         if (bankName) {
  //           this.bankInfoForm.patchValue({
  //             bankName: bankName.value,
  //           });

  //           const branchResponse = await lastValueFrom(
  //             this.dropdownservice.getBranches(bankName.value)
  //           );

  //           if (
  //             branchResponse.responseCode === 'S100000' &&
  //             Array.isArray(branchResponse.data)
  //           ) {
  //             this.branchList = branchResponse.data;

  //             const branch = this.branchList.find(
  //               (b) => b.label === this.bankInfo.bankBranchName
  //             );

  //             if (branch) {
  //               this.bankInfoForm.patchValue({
  //                 branchName: branch.value,
  //                 routingNumber: this.bankInfo.routingNumber || branch.value,
  //               });
  //             } else {
  //               this.bankInfoForm.patchValue({
  //                 routingNumber: this.bankInfo.routingNumber,
  //               });
  //             }
  //           }
  //         } else {
  //           this.bankInfoForm.patchValue({
  //             routingNumber: this.bankInfo.routingNumber,
  //           });
  //         }
  //       }
  //     } else {
  //       this.alertService.showAlertMessage(
  //         res.responseCode,
  //         res.responseMessage
  //       );
  //     }
  //   } catch (err: any) {
  //     this.alertService.showErrorMessage(
  //       err.error.responseMessage,
  //       err.error.responseCode
  //     );
  //   }
  // }
  //
  getMerchantBankList(mobile: any) {
    this.merchantDetailsService.getMerchantBankList(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.bankInfo = res?.body?.data?.data[0];
          console.log('bankInfo', this.bankInfo);
          console.log('bankList', this.bankList);

          if (this.bankInfo) {
            console.log('Patching bank info form with:', {
              accountNumber: this.bankInfo.bankAccountNumber,
              accountName: this.bankInfo.bankAccountName,
              routingNumber: this.bankInfo.routingNumber,
            });
            this.bankInfoForm.patchValue({
              accountNumber: this.bankInfo.bankAccountNumber,
              accountName: this.bankInfo.bankAccountName,
              routingNumber: this.bankInfo.routingNumber,
            });

            const bankName = this.bankList.find(
              (bank) => bank.label === this.bankInfo.bankName
            );
            console.log('Found bank:', bankName);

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
                    this.branchList = branchResponse.data;

                    const branch = this.branchList.find(
                      (b) => b.label === this.bankInfo.bankBranchName
                    );

                    if (branch) {
                      this.bankInfoForm.patchValue({
                        branchName: branch.value,
                        routingNumber:
                          this.bankInfo.routingNumber || branch.value,
                      });
                    } else {
                      // If branch not found, still set the routing number from bankInfo
                      this.bankInfoForm.patchValue({
                        routingNumber: this.bankInfo.routingNumber,
                      });
                    }
                  }
                },
                error: (error) => {
                  console.error('Error loading bank branches:', error);
                  // Even if branch load fails, set the routing number from bankInfo
                  this.bankInfoForm.patchValue({
                    routingNumber: this.bankInfo.routingNumber,
                  });
                },
              });
            } else {
              // If bank not found, still set the other values
              this.bankInfoForm.patchValue({
                routingNumber: this.bankInfo.routingNumber,
              });
            }
          }
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  // Add these new methods
  private trackFormChanges(): void {
    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
    }

    this.formChangesSubscription = merge(
      this.basicInfoForm.valueChanges,
      this.businessInfoForm.valueChanges,
      this.bankInfoForm.valueChanges,
      this.introducerInfoForm.valueChanges,
      this.nomineeInfoForm.valueChanges,
      this.licenseInfoForm.valueChanges,
      this.attachmentInfoForm.valueChanges
    )
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => {
        this.checkForChanges();
      });
  }

  private checkForChanges(): void {
    if (this.isEditMode && this.originalData) {
      const currentData = this.prepareRequestPayload();
      const changedFields = this.getChangedFields(
        this.originalData,
        currentData
      );
      this.hasChanges = Object.keys(changedFields).length > 0;
    }
  }

  private getChangedFields(originalData: any, currentData: any): any {
    const changes: any = {};

    // Compare basic information
    if (
      this.compareObjects(
        originalData.basicInformation,
        currentData.basicInformation
      )
    ) {
      changes.basicInformation = this.compareObjects(
        originalData.basicInformation,
        currentData.basicInformation
      );
    }

    // Compare user details
    if (
      this.compareObjects(originalData.userDetails, currentData.userDetails)
    ) {
      changes.userDetails = this.compareObjects(
        originalData.userDetails,
        currentData.userDetails
      );
    }

    // Compare ekyc data
    if (this.compareObjects(originalData.ekycData, currentData.ekycData)) {
      changes.ekycData = this.compareObjects(
        originalData.ekycData,
        currentData.ekycData
      );
    }

    // Compare bank information
    if (
      this.compareObjects(
        originalData.bankInformation,
        currentData.bankInformation
      )
    ) {
      changes.bankInformation = this.compareObjects(
        originalData.bankInformation,
        currentData.bankInformation
      );
    }

    return changes;
  }

  private compareObjects(original: any, current: any): any {
    if (!original || !current) return null;

    const changes: any = {};
    Object.keys(current).forEach((key) => {
      if (JSON.stringify(original[key]) !== JSON.stringify(current[key])) {
        changes[key] = current[key];
      }
    });

    return Object.keys(changes).length > 0 ? changes : null;
  }

  private loadInitialData(): void {
    this.loadDistricts();
    this.loadDivisions();
    Object.keys(this.dropdownOptions).forEach((type) =>
      this.fetchDropdownOptions(type)
    );
    this.loadBankList();
  }
  public isFormValid(form: FormGroup): boolean {
    if (this.isEditMode) {
      const mainFormValid =
        this.basicInfoForm.valid &&
        this.businessInfoForm.valid &&
        this.bankInfoForm.valid &&
        this.introducerInfoForm.valid &&
        this.nomineeInfoForm.valid &&
        this.licenseInfoForm.valid;
      return mainFormValid;
    }
    return form.valid;
  }

}
