import { NgClass, NgFor, NgIf } from '@angular/common';
import {
  Component,
  OnInit,
  OnDestroy,
  QueryList,
  ViewChildren,
} from '@angular/core';
import * as saveAs from 'file-saver';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { FileService } from 'src/app/core/services/file.service';
import { AddressServiceService } from 'src/app/shared/services/address-service.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DropDownServiceService } from 'src/app/shared/services/drop-down-service.service';
import { NidlengthvalidationService } from 'src/app/shared/services/nidlengthvalidation.service';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { MerchantService } from '../merchant.service';
import { Router } from '@angular/router';
import {
  take,
  filter,
  tap,
  debounceTime,
  distinctUntilChanged,
} from 'rxjs/operators';
import { UserType } from 'src/app/shared/common/common.constant';
import { FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import { CommonService } from 'src/app/shared/services/common.service';
import { AgeValidatorService } from 'src/app/shared/validators/age.validator';
import moment from 'moment';
import { DialogModule } from 'primeng/dialog';
import { MerchantDetailsService } from '../merchant-details/merchant-details.service';
import { removeNullAndUndefined } from 'src/app/shared/common/common.constant';
import { ActivatedRoute } from '@angular/router';
import { merge } from 'rxjs';
import { lastValueFrom } from 'rxjs';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

interface DropdownOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-merchant-registration',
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
  templateUrl: './merchant-registration.component.html',
  styleUrls: ['./merchant-registration.component.scss'],
})
export class MerchantRegistrationComponent implements OnInit, OnDestroy {
  basicInfoForm!: FormGroup;
  businessInfoForm!: FormGroup;
  bankInfoForm!: FormGroup;
  nomineeInfoForm!: FormGroup;
  introducerInfoForm!: FormGroup;
  licenseInfoForm!: FormGroup;
  attachmentInfoForm!: FormGroup;

  registrationForm!: FormGroup;

  isEditMode = false;
  merchantId: string | null = null;
  originalData: any = null;
  currentStep = 0;
  steps = [
    'Basic Information',
    'Business Information',
    'Bank Information',
    'Introducer Information',
    'Nominee Information',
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
    BUSINESS_TYPE: [],
  };
  defaultCalendarDate = moment().subtract(18, 'years').toDate();
  bankList: { label: string; value: string }[] = [];
  branchList: { label: string; value: string; routingNumber?: string }[] = [];
  bankInfo: any = null;
  previousBankInfo: any = null;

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
    signature: '',
  };
  BusinessDistrict: { label: string; value: string }[] = [];

  @ViewChildren('nidFront, nidBack, picture, tradeLicense, signature')
  fileUploads!: QueryList<any>;

  showBulkUploadResult = false;
  bulkUploadResult: any = null;
  hasChanges: boolean = false;
  formChangesSubscription: any;
  private initialFormValues: any = null;

  constructor(
    private fb: FormBuilder,
    private addressService: AddressServiceService,
    private alertService: AlertService,
    private fileService: FileService,
    private nidlengthValidator: NidlengthvalidationService,
    private dropdownservice: DropDownServiceService,
    private merchantService: MerchantService,
    private router: Router,
    private commonService: CommonService,
    private activatedRoute: ActivatedRoute,
    private merchantDetailsService: MerchantDetailsService
  ) {}

  async ngOnInit(): Promise<void> {
    this.initializeForms();
    await this.loadInitialData();

    const mobile = this.activatedRoute.snapshot.params['mobile'];
    if (mobile) {
      this.isEditMode = true;
      await this.loadMerchantData(mobile);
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
      userType: ['Merchant'],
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
          this.nidlengthValidator.nidLengthValidator(),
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
      accountNumber: ['', Validators.required],
      accountName: ['', Validators.required],
      bankName: ['', Validators.required],
      branchName: ['', Validators.required],
      routingNumber: ['', Validators.required],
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
          this.nidlengthValidator.nidLengthValidator(),
        ],
      ],
      introducerPhone: [
        '',
        [Validators.required, Validators.pattern('^[0-9]{11}$')],
      ],
      introducerRelation: ['', Validators.required],
    });

    this.nomineeInfoForm = this.fb.group({
      nomineeName: ['', Validators.required],
      nomineeNID: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]+$'),
          this.nidlengthValidator.nidLengthValidator(),
        ],
      ],
      nomineePhone: [
        '',
        [Validators.required, Validators.pattern('^[0-9]{11}$')],
      ],
      nomineeRelation: ['', Validators.required],
    });

    this.licenseInfoForm = this.fb.group({
      tradeLicenseNumber: ['', Validators.required],
      tradeLicenseAuthority: ['', Validators.required],
      taxIdNumber: ['', Validators.required],
      tradeLicenseExpiryDate: [null, Validators.required],
    });

    this.attachmentInfoForm = this.fb.group({
      nidFront: [null, Validators.required],
      nidBack: [null, Validators.required],
      tradeLicense: [null, Validators.required],
      picture: [null, Validators.required],
      signature: [null, Validators.required],
    });

    this.registrationForm = this.fb.group({
      basicInfo: this.basicInfoForm,
      businessInfo: this.businessInfoForm,
      bankInfo: this.bankInfoForm,
      introducerInfo: this.introducerInfoForm,
      nomineeInfo: this.nomineeInfoForm,
      licenseInfo: this.licenseInfoForm,
      attachmentInfo: this.attachmentInfoForm,
    });
  }

  private async loadInitialData(): Promise<void> {
    try {
      const districtPromise = this.loadDistricts();
      const divisionPromise = this.loadDivisions();
      const bankListPromise = this.loadBankList();
      const dropdownTypes = Object.keys(this.dropdownOptions);
      const dropdownPromises = dropdownTypes.map((type) =>
        this.fetchDropdownOptions(type)
      );

      await Promise.all([
        districtPromise,
        divisionPromise,
        bankListPromise,
        ...dropdownPromises,
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
      this.alertService.showErrorMessage('Failed to load initial data');
    }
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
        this.alertService.showErrorMessage('Failed to load Dropdown data');
      }
    );
  }

  private loadMerchantData(mobile: string): void {
    this.merchantDetailsService.getMerchantDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.originalData = removeNullAndUndefined(res.body.data);
          this.populateFormWithMerchantData(this.originalData).then(() => {
            this.getMerchantBankList(mobile);
            this.trackFormChanges();
          });
          const attachments = res.body.data.attachments;
          this.imagePreview = {
            nidFront: attachments.nidFrontUrl,
            nidBack: attachments.nidBackUrl,
            tradeLicense: attachments.tradeLicenseUrl,
            picture: attachments.pictureUrl,
            signature: attachments.signatureUrl,
          };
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

  private async populateFormWithMerchantData(merchantData: any): Promise<void> {
    const genderOption = this.dropdownOptions.GENDER.find(
      (opt: DropdownOption) => opt.label === merchantData.ekycData?.gender
    );
    console.log(genderOption, 'from populate merchant data');
    const occupationOption = this.dropdownOptions.OCCUPATION.find(
      (opt: DropdownOption) =>
        opt.label === merchantData.basicInformation?.occupation
    );
    console.log(occupationOption, 'from populate merchant data');
    const businessTypeOption = this.dropdownOptions.BUSINESS_TYPE.find(
      (opt: DropdownOption) =>
        opt.label === merchantData.userDetails?.typeOfBusiness
    );

    this.basicInfoForm.patchValue({
      userType: UserType.MERCHANT,
      phone: merchantData.phoneNo,
      walletNo: merchantData.phoneNo,
      fullName: merchantData.ekycData?.fullName || '',
      occupation: occupationOption.value || null,
      gender: genderOption.value || null,
      nid: merchantData.ekycData?.nid || '',
      email: merchantData.basicInformation?.email || '',
      dob: merchantData.ekycData?.dob
        ? new Date(merchantData.ekycData.dob)
        : null,
      presentaddress: merchantData.ekycData?.presentAddress || '',
      permanentaddress: merchantData.ekycData?.permanentAddress || '',
    });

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
            (option) => option.value === merchantData.ekycData.presentPostalCode
          );
          this.basicInfoForm.patchValue({
            presentPostalcode: matchingPostalOption || {
              value: merchantData.ekycData.presentPostalCode,
            },
          });
        }
      }
    }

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
      businessType: businessTypeOption.value || null,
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

    this.introducerInfoForm.patchValue({
      introducerWallet: merchantData.userDetails?.introducerWallet || '',
      introducerName: merchantData.userDetails?.introducerName || '',
      introducerNID: merchantData.userDetails?.introducerId || '',
      introducerPhone: merchantData.userDetails?.introducerPhone || '',
      introducerRelation: merchantData.userDetails?.introducerRelation || '',
    });

    this.nomineeInfoForm.patchValue({
      nomineeName: merchantData.basicInformation?.nomineeName || '',
      nomineeNID: merchantData.basicInformation?.nomineeNidNumber || '',
      nomineePhone: merchantData.basicInformation?.nomineePhoneNo || '',
      nomineeRelation: merchantData.basicInformation?.nomineeRelation || '',
    });

    this.licenseInfoForm.patchValue({
      tradeLicenseNumber: merchantData.userDetails?.tradeLicenseNumber || '',
      tradeLicenseAuthority:
        merchantData.userDetails?.tradeLicenseAuthority || '',
      taxIdNumber: merchantData.userDetails?.taxIdNumber || '',
      tradeLicenseExpiryDate: merchantData.userDetails?.tradeLicenseExpiryDate
        ? new Date(merchantData.userDetails.tradeLicenseExpiryDate)
        : null,
    });

    this.attachmentInfoForm.patchValue({
      nidFront: merchantData.ekycData?.nidFrontImageData || null,
      nidBack: merchantData.ekycData?.nidBackImageData || null,
      tradeLicense: merchantData.userDetails?.tradeLicenseAttachment || null,
      picture: merchantData.ekycData?.liveSelfieImageData || null,
      signature: merchantData.ekycData?.signatureImageData || null,
    });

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

    this.initialFormValues = {
      basicInfo: this.basicInfoForm.getRawValue(),
      businessInfo: this.businessInfoForm.getRawValue(),
      bankInfo: this.bankInfoForm.getRawValue(),
      introducerInfo: this.introducerInfoForm.getRawValue(),
      nomineeInfo: this.nomineeInfoForm.getRawValue(),
      licenseInfo: this.licenseInfoForm.getRawValue(),
      attachmentInfo: this.attachmentInfoForm.getRawValue(),
    };

    this.registrationForm.markAsPristine();
    this.registrationForm.markAsUntouched();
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

  getMerchantBankList(mobile: any) {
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
                  }
                },
                error: (error) => {
                  this.bankInfoForm.patchValue({
                    routingNumber: this.bankInfo.routingNumber,
                  });

                  this.initialFormValues.bankInfo =
                    this.bankInfoForm.getRawValue();
                  this.bankInfoForm.markAsPristine();
                },
              });
            } else {
              this.bankInfoForm.patchValue({
                routingNumber: this.bankInfo.routingNumber,
              });

              this.initialFormValues.bankInfo = this.bankInfoForm.getRawValue();
              this.bankInfoForm.markAsPristine();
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
        return this.nomineeInfoForm;
      case 5:
        return this.licenseInfoForm;
      case 6:
        return this.attachmentInfoForm;
      default:
        return this.basicInfoForm;
    }
  }

  private logInvalidFields(form: FormGroup): void {
    const invalidFields = Object.keys(form.controls)
      .filter((key) => form.get(key)?.invalid)
      .map((key) =>
        key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())
      );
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
        } else {
          this.alertService.showAlertMessage('Districts not loaded', 'ERROR');
        }
      },
      (error) => {
        this.alertService.showAlertMessage('Error fetching districts', 'ERROR');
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
      this.addressService.getThanas(district.value).subscribe(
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
      this.addressService.getThanas(district.value).subscribe(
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
      this.addressService.getThanas(district.value).subscribe(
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
    console.log(
      'Has changes:',
      this.hasChanges,
      'Changed properties:',
      changedProperties
    );
  }
  private getChangedFields(originalData: any, currentData: any): any {
    const changes: any = {};

    function normalizeValue(value: any): any {
      if (value === null || value === undefined || value === '') {
        return '';
      }
      if (typeof value === 'string') {
        return value.trim();
      }
      if (typeof value === 'object' && value?.value) {
        return value.value; // Handle dropdown values (e.g., bankName, branchName)
      }
      if (typeof value === 'object' && value?.label) {
        return value.label; // Handle cases where label is needed
      }
      return value;
    }

    function normalizeDate(value: any): string {
      if (!value) return '';
      const date = new Date(value);
      return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
    }

    // Compare basic information
    if (
      normalizeValue(originalData.phoneNo) !==
      normalizeValue(currentData.phoneNo)
    ) {
      changes.phoneNo = {
        current: normalizeValue(currentData.phoneNo),
        previous: normalizeValue(originalData.phoneNo),
      };
    }

    // Compare basicInformation
    const basicInfoChanges: any = {};
    const originalBasicInfo = originalData.basicInformation || {};
    const currentBasicInfo = currentData.basicInformation || {};

    if (
      normalizeValue(originalBasicInfo.occupation) !==
      normalizeValue(currentBasicInfo.occupation)
    ) {
      basicInfoChanges.occupation = {
        current: normalizeValue(currentBasicInfo.occupation),
        previous: normalizeValue(originalBasicInfo.occupation),
      };
    }
    if (
      normalizeValue(originalBasicInfo.email) !==
      normalizeValue(currentBasicInfo.email)
    ) {
      basicInfoChanges.email = {
        current: normalizeValue(currentBasicInfo.email),
        previous: normalizeValue(originalBasicInfo.email),
      };
    }
    if (
      normalizeValue(originalBasicInfo.nomineeName) !==
      normalizeValue(currentBasicInfo.nomineeName)
    ) {
      basicInfoChanges.nomineeName = {
        current: normalizeValue(currentBasicInfo.nomineeName),
        previous: normalizeValue(originalBasicInfo.nomineeName),
      };
    }
    if (
      normalizeValue(originalBasicInfo.nomineeNidNumber) !==
      normalizeValue(currentBasicInfo.nomineeNidNumber)
    ) {
      basicInfoChanges.nomineeNidNumber = {
        current: normalizeValue(currentBasicInfo.nomineeNidNumber),
        previous: normalizeValue(originalBasicInfo.nomineeNidNumber),
      };
    }
    if (
      normalizeValue(originalBasicInfo.nomineePhoneNo) !==
      normalizeValue(currentBasicInfo.nomineePhoneNo)
    ) {
      basicInfoChanges.nomineePhoneNo = {
        current: normalizeValue(currentBasicInfo.nomineePhoneNo),
        previous: normalizeValue(originalBasicInfo.nomineePhoneNo),
      };
    }
    if (
      normalizeValue(originalBasicInfo.nomineeRelation) !==
      normalizeValue(currentBasicInfo.nomineeRelation)
    ) {
      basicInfoChanges.nomineeRelation = {
        current: normalizeValue(currentBasicInfo.nomineeRelation),
        previous: normalizeValue(originalBasicInfo.nomineeRelation),
      };
    }

    if (Object.keys(basicInfoChanges).length > 0) {
      changes.basicInformation = basicInfoChanges;
    }

    // Compare userDetails
    const userDetailsChanges: any = {};
    const originalUserDetails = originalData.userDetails || {};
    const currentUserDetails = currentData.userDetails || {};

    if (
      normalizeValue(originalUserDetails.businessName) !==
      normalizeValue(currentUserDetails.businessName)
    ) {
      userDetailsChanges.businessName = {
        current: normalizeValue(currentUserDetails.businessName),
        previous: normalizeValue(originalUserDetails.businessName),
      };
      userDetailsChanges.organizationName = {
        current: normalizeValue(currentUserDetails.businessName),
        previous: normalizeValue(originalUserDetails.businessName),
      };
    }
    if (
      normalizeValue(originalUserDetails.typeOfBusiness) !==
      normalizeValue(currentUserDetails.typeOfBusiness)
    ) {
      userDetailsChanges.typeOfBusiness = {
        current: normalizeValue(currentUserDetails.typeOfBusiness),
        previous: normalizeValue(originalUserDetails.typeOfBusiness),
      };
    }
    if (
      normalizeValue(originalUserDetails.businessAddress) !==
      normalizeValue(currentUserDetails.businessAddress)
    ) {
      userDetailsChanges.businessAddress = {
        current: normalizeValue(currentUserDetails.businessAddress),
        previous: normalizeValue(originalUserDetails.businessAddress),
      };
    }
    if (
      normalizeValue(originalUserDetails.businessDivision) !==
      normalizeValue(currentUserDetails.businessDivision)
    ) {
      userDetailsChanges.businessDivision = {
        current: normalizeValue(currentUserDetails.businessDivision),
        previous: normalizeValue(originalUserDetails.businessDivision),
      };
    }
    if (
      normalizeValue(originalUserDetails.businessDistrict) !==
      normalizeValue(currentUserDetails.businessDistrict)
    ) {
      userDetailsChanges.businessDistrict = {
        current: normalizeValue(currentUserDetails.businessDistrict),
        previous: normalizeValue(originalUserDetails.businessDistrict),
      };
    }
    if (
      normalizeValue(originalUserDetails.businessThana) !==
      normalizeValue(currentUserDetails.businessThana)
    ) {
      userDetailsChanges.businessThana = {
        current: normalizeValue(currentUserDetails.businessThana),
        previous: normalizeValue(originalUserDetails.businessThana),
      };
    }
    if (
      normalizeValue(originalUserDetails.introducerWallet) !==
      normalizeValue(currentUserDetails.introducerWallet)
    ) {
      userDetailsChanges.introducerWallet = {
        current: normalizeValue(currentUserDetails.introducerWallet),
        previous: normalizeValue(originalUserDetails.introducerWallet),
      };
    }
    if (
      normalizeValue(originalUserDetails.introducerName) !==
      normalizeValue(currentUserDetails.introducerName)
    ) {
      userDetailsChanges.introducerName = {
        current: normalizeValue(currentUserDetails.introducerName),
        previous: normalizeValue(originalUserDetails.introducerName),
      };
    }
    if (
      normalizeValue(originalUserDetails.introducerId) !==
      normalizeValue(currentUserDetails.introducerId)
    ) {
      userDetailsChanges.introducerId = {
        current: normalizeValue(currentUserDetails.introducerId),
        previous: normalizeValue(originalUserDetails.introducerId),
      };
    }
    if (
      normalizeValue(originalUserDetails.introducerPhone) !==
      normalizeValue(currentUserDetails.introducerPhone)
    ) {
      userDetailsChanges.introducerPhone = {
        current: normalizeValue(currentUserDetails.introducerPhone),
        previous: normalizeValue(originalUserDetails.introducerPhone),
      };
    }
    if (
      normalizeValue(originalUserDetails.introducerRelation) !==
      normalizeValue(currentUserDetails.introducerRelation)
    ) {
      userDetailsChanges.introducerRelation = {
        current: normalizeValue(currentUserDetails.introducerRelation),
        previous: normalizeValue(originalUserDetails.introducerRelation),
      };
    }
    if (
      normalizeValue(originalUserDetails.tradeLicenseNumber) !==
      normalizeValue(currentUserDetails.tradeLicenseNumber)
    ) {
      userDetailsChanges.tradeLicenseNumber = {
        current: normalizeValue(currentUserDetails.tradeLicenseNumber),
        previous: normalizeValue(originalUserDetails.tradeLicenseNumber),
      };
    }
    if (
      normalizeValue(originalUserDetails.tradeLicenseAuthority) !==
      normalizeValue(currentUserDetails.tradeLicenseAuthority)
    ) {
      userDetailsChanges.tradeLicenseAuthority = {
        current: normalizeValue(currentUserDetails.tradeLicenseAuthority),
        previous: normalizeValue(originalUserDetails.tradeLicenseAuthority),
      };
    }
    if (
      normalizeValue(originalUserDetails.taxIdNumber) !==
      normalizeValue(currentUserDetails.taxIdNumber)
    ) {
      userDetailsChanges.taxIdNumber = {
        current: normalizeValue(currentUserDetails.taxIdNumber),
        previous: normalizeValue(originalUserDetails.taxIdNumber),
      };
    }
    if (
      normalizeDate(originalUserDetails.tradeLicenseExpiryDate) !==
      normalizeDate(currentUserDetails.tradeLicenseExpiryDate)
    ) {
      userDetailsChanges.tradeLicenseExpiryDate = {
        current: normalizeDate(currentUserDetails.tradeLicenseExpiryDate),
        previous: normalizeDate(originalUserDetails.tradeLicenseExpiryDate),
      };
    }

    if (Object.keys(userDetailsChanges).length > 0) {
      changes.userDetails = userDetailsChanges;
    }

    // Compare ekycData
    const ekycDataChanges: any = {};
    const originalEkycData = originalData.ekycData || {};
    const currentEkycData = currentData.ekycData || {};

    if (
      normalizeValue(originalEkycData.fullName) !==
      normalizeValue(currentEkycData.fullName)
    ) {
      ekycDataChanges.fullName = {
        current: normalizeValue(currentEkycData.fullName),
        previous: normalizeValue(originalEkycData.fullName),
      };
    }
    if (
      normalizeDate(originalEkycData.dob) !== normalizeDate(currentEkycData.dob)
    ) {
      ekycDataChanges.dob = {
        current: normalizeDate(currentEkycData.dob),
        previous: normalizeDate(originalEkycData.dob),
      };
    }
    if (
      normalizeValue(originalEkycData.nid) !==
      normalizeValue(currentEkycData.nid)
    ) {
      ekycDataChanges.nid = {
        current: normalizeValue(currentEkycData.nid),
        previous: normalizeValue(originalEkycData.nid),
      };
    }
    if (
      normalizeValue(originalEkycData.presentAddress) !==
      normalizeValue(currentEkycData.presentAddress)
    ) {
      ekycDataChanges.presentAddress = {
        current: normalizeValue(currentEkycData.presentAddress),
        previous: normalizeValue(originalEkycData.presentAddress),
      };
    }
    if (
      normalizeValue(originalEkycData.permanentAddress) !==
      normalizeValue(currentEkycData.permanentAddress)
    ) {
      ekycDataChanges.permanentAddress = {
        current: normalizeValue(currentEkycData.permanentAddress),
        previous: normalizeValue(originalEkycData.permanentAddress),
      };
    }
    if (
      normalizeValue(originalEkycData.presentDistrict) !==
      normalizeValue(currentEkycData.presentDistrict)
    ) {
      ekycDataChanges.presentDistrict = {
        current: normalizeValue(currentEkycData.presentDistrict),
        previous: normalizeValue(originalEkycData.presentDistrict),
      };
    }
    if (
      normalizeValue(originalEkycData.presentThana) !==
      normalizeValue(currentEkycData.presentThana)
    ) {
      ekycDataChanges.presentThana = {
        current: normalizeValue(currentEkycData.presentThana),
        previous: normalizeValue(originalEkycData.presentThana),
      };
    }
    if (
      normalizeValue(originalEkycData.presentPostalCode) !==
      normalizeValue(currentEkycData.presentPostalCode)
    ) {
      ekycDataChanges.presentPostalCode = {
        current: normalizeValue(currentEkycData.presentPostalCode),
        previous: normalizeValue(originalEkycData.presentPostalCode),
      };
    }
    if (
      normalizeValue(originalEkycData.permanentDistrict) !==
      normalizeValue(currentEkycData.permanentDistrict)
    ) {
      ekycDataChanges.permanentDistrict = {
        current: normalizeValue(currentEkycData.permanentDistrict),
        previous: normalizeValue(originalEkycData.permanentDistrict),
      };
    }
    if (
      normalizeValue(originalEkycData.permanentThana) !==
      normalizeValue(currentEkycData.permanentThana)
    ) {
      ekycDataChanges.permanentThana = {
        current: normalizeValue(currentEkycData.permanentThana),
        previous: normalizeValue(originalEkycData.permanentThana),
      };
    }
    if (
      normalizeValue(originalEkycData.permanentPostalCode) !==
      normalizeValue(currentEkycData.permanentPostalCode)
    ) {
      ekycDataChanges.permanentPostalCode = {
        current: normalizeValue(currentEkycData.permanentPostalCode),
        previous: normalizeValue(originalEkycData.permanentPostalCode),
      };
    }
    if (
      normalizeValue(originalEkycData.gender) !==
      normalizeValue(currentEkycData.gender)
    ) {
      ekycDataChanges.gender = {
        current: normalizeValue(currentEkycData.gender),
        previous: normalizeValue(originalEkycData.gender),
      };
    }

    // Compare attachments
    const attachmentFields = [
      {
        field: 'nidFrontImageData',
        original: originalEkycData.nidFrontImageData,
        current: currentEkycData.nidFrontImageData,
      },
      {
        field: 'nidBackImageData',
        original: originalEkycData.nidBackImageData,
        current: currentEkycData.nidBackImageData,
      },
      {
        field: 'liveSelfieImageData',
        original: originalEkycData.liveSelfieImageData,
        current: currentEkycData.liveSelfieImageData,
      },
      {
        field: 'signatureImageData',
        original: originalEkycData.signatureImageData,
        current: currentEkycData.signatureImageData,
      },
      {
        field: 'tradeLicenseAttachment',
        original: originalUserDetails.tradeLicenseAttachment,
        current: currentUserDetails.tradeLicenseAttachment,
      },
    ];

    attachmentFields.forEach(({ field, original, current }) => {
      if (normalizeValue(original) !== normalizeValue(current)) {
        if (field === 'tradeLicenseAttachment') {
          userDetailsChanges[field] = {
            current: normalizeValue(current),
            previous: normalizeValue(original),
          };
        } else {
          ekycDataChanges[field] = {
            current: normalizeValue(current),
            previous: normalizeValue(original),
          };
        }
      }
    });

    if (Object.keys(ekycDataChanges).length > 0) {
      changes.ekycData = ekycDataChanges;
    }

    // Compare bankInformation
    const bankInfoChanges: any = {};
    const originalBankInfo =
      this.isEditMode && this.previousBankInfo
        ? this.previousBankInfo
        : originalData.bankInformation || {};
    const currentBankInfo = currentData.bankInformation || {};

    if (
      normalizeValue(originalBankInfo.bankAccountNumber) !==
      normalizeValue(currentBankInfo.bankAccountNumber)
    ) {
      bankInfoChanges.bankAccountNumber = {
        current: normalizeValue(currentBankInfo.bankAccountNumber),
        previous: normalizeValue(originalBankInfo.bankAccountNumber),
      };
    }
    if (
      normalizeValue(originalBankInfo.bankAccountName) !==
      normalizeValue(currentBankInfo.bankAccountName)
    ) {
      bankInfoChanges.bankAccountName = {
        current: normalizeValue(currentBankInfo.bankAccountName),
        previous: normalizeValue(originalBankInfo.bankAccountName),
      };
    }
    if (
      normalizeValue(originalBankInfo.bankName) !==
      normalizeValue(currentBankInfo.bankName)
    ) {
      bankInfoChanges.bankName = {
        current: normalizeValue(currentBankInfo.bankName),
        previous: normalizeValue(originalBankInfo.bankName),
      };
    }
    if (
      normalizeValue(originalBankInfo.bankBranchName) !==
      normalizeValue(currentBankInfo.bankBranchName)
    ) {
      bankInfoChanges.bankBranchName = {
        current: normalizeValue(currentBankInfo.bankBranchName),
        previous: normalizeValue(originalBankInfo.bankBranchName),
      };
    }
    if (
      normalizeValue(originalBankInfo.routingNumber) !==
      normalizeValue(currentBankInfo.routingNumber)
    ) {
      bankInfoChanges.routingNumber = {
        current: normalizeValue(currentBankInfo.routingNumber),
        previous: normalizeValue(originalBankInfo.routingNumber),
      };
    }

    if (Object.keys(bankInfoChanges).length > 0) {
      changes.bankInformation = bankInfoChanges;
    }

    console.log('Changed fields:', changes);
    return changes;
  }
  prepareRequestPayload(): any {
    const formValue = this.registrationForm.value;

    const basicInformation = {
      occupation: formValue.basicInfo.occupation || null,
      nomineeName: formValue.nomineeInfo.nomineeName || null,
      nomineeNidNumber: formValue.nomineeInfo.nomineeNID || null,
      nomineePhoneNo: formValue.nomineeInfo.nomineePhone || null,
      nomineeRelation: formValue.nomineeInfo.nomineeRelation || null,
      email: formValue.basicInfo.email || null,
      walletNo: formValue.basicInfo.walletNo || null,
    };
    const licenseExpiryDate = formValue.licenseInfo.tradeLicenseExpiryDate;
    const formattedExpiryDate = licenseExpiryDate
      ? moment(licenseExpiryDate).format('YYYY-MM-DD')
      : null;

    const userDetails = {
      organizationName: formValue.businessInfo.businessName || null,
      businessName: formValue.businessInfo.businessName || null,
      typeOfBusiness: formValue.businessInfo.businessType || null,
      businessDivision: formValue.businessInfo.businessDivision?.value || null,
      businessDistrict: formValue.businessInfo.businessDistrict?.value || null,
      businessThana: formValue.businessInfo.businessThana?.value || null,
      businessAddress: formValue.businessInfo.businessAddress || null,
      introducerWallet: formValue.introducerInfo.introducerWallet || null,
      introducerName: formValue.introducerInfo.introducerName || null,
      introducerId: formValue.introducerInfo.introducerNID || null,
      introducerPhone: formValue.introducerInfo.introducerPhone || null,
      introducerRelation: formValue.introducerInfo.introducerRelation || null,
      tradeLicenseNumber: formValue.licenseInfo.tradeLicenseNumber || null,
      tradeLicenseAuthority:
        formValue.licenseInfo.tradeLicenseAuthority || null,
      tradeLicenseAttachment: formValue.attachmentInfo.tradeLicense || null,
      taxIdNumber: formValue.licenseInfo.taxIdNumber || null,
      tradeLicenseExpiryDate: formattedExpiryDate || null,
      distributorWalletNo: formValue.basicInfo.phone,
    };

    const ekycData = {
      fullName: formValue.basicInfo.fullName || null,
      dob: formValue.basicInfo.dob
        ? moment(formValue.basicInfo.dob).format('YYYY-MM-DD')
        : null,
      nid: formValue.basicInfo.nid || null,
      presentAddress: formValue.basicInfo.presentaddress || null,
      permanentAddress: formValue.basicInfo.permanentaddress || null,
      presentDistrict: formValue.basicInfo.presentDistrict?.value || null,
      presentThana: formValue.basicInfo.presentThana || null,
      presentPostalCode: formValue.basicInfo.presentPostalcode?.value || null,
      permanentDistrict: formValue.basicInfo.permanentDistrict?.value || null,
      permanentThana: formValue.basicInfo.permanentThana || null,
      permanentPostalCode:
        formValue.basicInfo.permanentPostalcode?.value || null,
      gender: formValue.basicInfo.gender || null,
      nidFrontImageData: formValue.attachmentInfo.nidFront || null,
      nidBackImageData: formValue.attachmentInfo.nidBack || null,
      liveSelfieImageData: formValue.attachmentInfo.picture || null,
      signatureImageData: formValue.attachmentInfo.signature || null,
    };

    const bankInformation = {
      bankAccountNo: formValue.bankInfo.accountNumber || null,
      bankAccountName: formValue.bankInfo.accountName || null,
      bankName: formValue.bankInfo.bankName || null,
      bankBranchName: formValue.bankInfo.branchName || null,
      routingNumber: formValue.bankInfo.routingNumber || null,
    };
    console.log('ekycData before cleanObject:', ekycData);

    return {
      userType: UserType.MERCHANT,
      phoneNo: formValue.basicInfo.phone,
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
          this.attachmentInfoForm.get(fieldName)?.setValue(res.body.data);
          this.attachmentInfoForm.get(fieldName)?.markAsTouched();
          this.imagePreview[fieldName] = this.getImageUrl(res.body.data);
          this.attachmentInfoForm.markAsDirty();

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
    // Check in all form groups for the control
    const forms = [
      this.basicInfoForm,
      this.businessInfoForm,
      this.bankInfoForm,
      this.introducerInfoForm,
      this.nomineeInfoForm,
      this.licenseInfoForm,
      this.attachmentInfoForm,
    ];

    for (const form of forms) {
      const control = form.get(controlName);
      if (control && control.touched && control.hasError(errorName)) {
        return true;
      }
    }
    return false;
  }

  onSubmit(): void {
    if (!this.isFormValid(this.registrationForm)) {
      this.markFormGroupTouched(this.registrationForm);
      this.logInvalidFields(this.registrationForm);
      this.alertService.showWarningMessage(
        'Please fill all required fields',
        'ERROR'
      );
      return;
    }

    const formData = this.prepareRequestPayload();

    if (this.isEditMode) {
      if (!this.hasChanges) {
        this.alertService.showAlertMessage('No changes detected', 'WARNING');
        return;
      }

      const changedFields = removeNullAndUndefined(
        this.getChangedFields(this.originalData, formData)
      );
      console.log('Submitting changed fields:', changedFields);

      this.merchantService
        .updateMerchant(changedFields, this.originalData)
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
      this.merchantService.onSubmit(formData).subscribe({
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
    const responseBody = res.body ? res.body : res;
    if (responseBody.responseCode.startsWith('S')) {
      this.alertService.showCommonAlertMessage(
        responseBody.responseMessage,
        responseBody.responseCode
      );
      this.router.navigate(['/admin/merchant/all']);
    } else {
      this.alertService.showCommonAlertMessage(
        responseBody.responseMessage,
        responseBody.responseCode
      );
    }
  }

  public isFormValid(form: FormGroup): boolean {
    if (this.isEditMode) {
      return (
        this.basicInfoForm.valid &&
        this.businessInfoForm.valid &&
        this.bankInfoForm.valid &&
        this.introducerInfoForm.valid &&
        this.nomineeInfoForm.valid &&
        this.licenseInfoForm.valid
      );
    }
    return form.valid;
  }

  onBranchChange(event: any): void {
    if (event.value) {
      const selectedBranch = this.branchList.find(
        (b) => b.value === event.value
      );
      console.log(selectedBranch);
      if (selectedBranch) {
        this.bankInfoForm.patchValue({
          routingNumber: selectedBranch.routingNumber,
        });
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

      this.addressService
        .getThanas(this.basicInfoForm.get('permanentDistrict')?.value?.value)
        .pipe(
          take(1),
          filter((response: any) => !!response?.data?.data)
        )
        .subscribe(() => {
          this.basicInfoForm.patchValue({
            permanentThana: this.basicInfoForm.get('presentThana')?.value,
          });
          this.onPermanentThanaChange();

          this.addressService
            .getPostOffices(this.basicInfoForm.get('permanentThana')?.value)
            .pipe(
              take(1),
              filter((response: any) => !!response?.data?.data)
            )
            .subscribe(() => {
              this.basicInfoForm.patchValue({
                permanentPostalcode:
                  this.basicInfoForm.get('presentPostalcode')?.value,
              });
            });
        });
    } else {
      this.basicInfoForm.patchValue({
        permanentaddress: '',
        permanentDistrict: '',
        permanentThana: '',
        permanentPostalcode: '',
      });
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
      case 'signature':
        return components[4];
      default:
        return null;
    }
  }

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

  exportMerchantOnboardingTemplate() {
    this.merchantService.exportMerchantOnboardingTemplate().subscribe({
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
    const fileName = 'Merchant-Onboarding-Template';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }

  downloadBulk(res: any) {
    const fileName = 'Merchant-Onboarding-Bulk-Upload-Result';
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
    this.merchantService.bulkMerchantOnboarding(formData).subscribe({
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
    const token = sessionStorage.getItem('authtoken');
    if (!token) {
      this.alertService.showCommonAlertMessage('No token found', 'ERROR');
      return;
    }
    this.merchantService.downloadBulkResult(url, token).subscribe({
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

  ngOnDestroy(): void {
    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
    }
  }
}
