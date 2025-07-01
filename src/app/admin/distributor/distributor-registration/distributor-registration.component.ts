import { NgClass, NgFor, NgIf } from '@angular/common';
import {
  Component,
  OnInit,
  OnDestroy,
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
import {
  filter,
  map,
  take,
  tap,
  debounceTime,
  distinctUntilChanged,
} from 'rxjs/operators';
import { FileService } from 'src/app/core/services/file.service';
import { UserType } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { NidlengthvalidationService } from 'src/app/shared/services/nidlengthvalidation.service';
import { AgeValidatorService } from 'src/app/shared/validators/age.validator';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AddressService } from '../address.service';
import { DistributorRegistrationService } from '../distributor-registration.service';
import { DistributorDetailsService } from '../distributor-details/distributor-details.service';
import { lastValueFrom, Subscription, merge } from 'rxjs';
import { removeNullAndUndefined } from 'src/app/shared/common/common.constant'; // Assuming this utility exists

interface Branch {
  branchName: string;
  routingNumber: string | null;
  label: string;
  value: string;
}

interface DropdownOption {
  label: string;
  value: string;
  key?: string;
}

@Component({
  selector: 'app-distributor-registration',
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
  templateUrl: './distributor-registration.component.html',
  styleUrls: ['./distributor-registration.component.scss'],
})
export class DistributorRegistrationComponent implements OnInit, OnDestroy {
  basicInfoForm!: FormGroup;
  businessInfoForm!: FormGroup;
  bankInfoForm!: FormGroup;
  introducerInfoForm!: FormGroup;
  nomineeInfoForm!: FormGroup;
  licenseInfoForm!: FormGroup;
  attachmentInfoForm!: FormGroup;

  registrationForm!: FormGroup;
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
  defaultCalendarDate = moment().subtract(18, 'years').toDate();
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
  BusinessDistrict: { label: string; value: string }[] = [];
  bankList: { label: string; value: string }[] = [];
  branchList: Branch[] = [];

  originalBankInfo: any = null;

  imagePreview: { [key: string]: string } = {
    nidFront: '',
    nidBack: '',
    picture: '',
    tradeLicense: '',
    signature: '',
  };

  @ViewChildren('nidFront, nidBack, picture, tradeLicense, signature')
  fileUploads!: QueryList<any>;

  showBulkUploadResult = false;
  bulkUploadResult: any = null;
  isEditMode = false;
  private formChangesSubscription: Subscription = new Subscription();
  hasChanges: boolean = false;
  private originalData: any = null;
  private initialFormValues: any = null;

  constructor(
    private fb: FormBuilder,
    private addressService: AddressService,
    private alertService: AlertService,
    private distributorRegistration: DistributorRegistrationService,
    private fileService: FileService,
    private nidlengthvalidation: NidlengthvalidationService,
    private router: Router,
    private commonService: CommonService,
    private activatedRoute: ActivatedRoute,
    private distributorDetailsService: DistributorDetailsService
  ) {}

  async ngOnInit(): Promise<void> {
    // Check for edit mode first
    this.activatedRoute.queryParams.pipe(take(1)).subscribe(async (params) => {
      if (params['mobile'] && params['mode'] === 'edit') {
        this.isEditMode = true;
      }

      this.initializeForms();

      await this.loadInitialData();

      if (this.isEditMode && params['mobile']) {
        await this.loadDistributorData(params['mobile']);
      }
    });
  }
  private initializeForms(): void {
    // Initialize all form groups
    this.basicInfoForm = this.fb.group({
      userType: ['Distributor'],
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
          this.nidlengthvalidation.nidLengthValidator(),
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
          this.nidlengthvalidation.nidLengthValidator(),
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
          this.nidlengthvalidation.nidLengthValidator(),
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
      nidFront: [null],
      nidBack: [null],
      tradeLicense: [null],
      picture: [null],
      signature: [null],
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

    // Set attachment validators based on edit mode
    this.setAttachmentValidators(!this.isEditMode);

    // In edit mode, ensure attachmentInfoForm is marked as valid initially
    if (this.isEditMode) {
      this.attachmentInfoForm.markAsPristine();
      this.attachmentInfoForm.markAsUntouched();
      this.attachmentInfoForm.updateValueAndValidity();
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
    // Ensure the form group itself is updated
    this.attachmentInfoForm.updateValueAndValidity();
  }

  private async loadInitialData(): Promise<void> {
    await Promise.all([
      this.loadDistricts(),
      this.loadDivisions(),
      this.loadBankList(),
      this.fetchDropdownOptions('GENDER'),
      this.fetchDropdownOptions('OCCUPATION'),
      this.fetchDropdownOptions('BUSINESS_TYPE'),
    ]);
  }

  private async loadDistributorData(mobile: string): Promise<void> {
    try {
      const response = await lastValueFrom(
        this.distributorDetailsService.getDistributorDetails(mobile)
      );
      if (response?.body?.responseCode === 'S100000' && response?.body?.data) {
        this.originalData = removeNullAndUndefined(response.body.data);
        await this.populateFormWithDistributorData(this.originalData);
        await this.loadDistributorBankInfo(mobile);
        this.trackFormChanges();
      }
    } catch (error) {
      this.alertService.showErrorMessage('Failed to load distributor data');
    }
  }

  private async populateFormWithDistributorData(
    distributorData: any
  ): Promise<void> {
    // Find matching dropdown options
    const genderOption = this.dropdownOptions.GENDER.find(
      (opt: DropdownOption) => opt.value === distributorData.ekycData?.gender
    );
    const occupationOption = this.dropdownOptions.OCCUPATION.find(
      (opt: DropdownOption) =>
        opt.key === distributorData.basicInformation?.occupation ||
        opt.value === distributorData.basicInformation?.occupation
    );
    const businessTypeOption = this.dropdownOptions.BUSINESS_TYPE.find(
      (opt: DropdownOption) =>
        opt.value === distributorData.userDetails?.typeOfBusiness
    );

    // Basic Info
    this.basicInfoForm.patchValue({
      userType: UserType.DISTRIBUTOR,
      phone: distributorData.phoneNo,
      walletNo: distributorData.phoneNo,
      fullName: distributorData.ekycData?.fullName || '',
      occupation: occupationOption ? occupationOption.key : '',
      gender: genderOption ? genderOption.key : '',
      nid: distributorData.ekycData?.nid || '',
      email: distributorData.basicInformation?.email || '',
      dob: distributorData.ekycData?.dob
        ? new Date(distributorData.ekycData.dob)
        : null,
      presentaddress: distributorData.ekycData?.presentAddress || '',
      permanentaddress: distributorData.ekycData?.permanentAddress || '',
    });

    // Present Address
    if (distributorData.ekycData?.presentDistrict) {
      const presentDistrictValue = {
        label: distributorData.ekycData.presentDistrict,
        value: distributorData.ekycData.presentDistrict,
      };
      this.basicInfoForm.patchValue({
        presentDistrict: presentDistrictValue,
      });
      await this.loadThanas('present', presentDistrictValue.value);
      if (distributorData.ekycData?.presentThana) {
        this.basicInfoForm.patchValue({
          presentThana: distributorData.ekycData.presentThana,
        });
        await this.loadPostOffices(
          'present',
          distributorData.ekycData.presentThana
        );
        if (distributorData.ekycData?.presentPostalCode) {
          const matchingPostalOption = this.presentPostOfficeOptions.find(
            (option) =>
              option.value === distributorData.ekycData.presentPostalCode
          );
          this.basicInfoForm.patchValue({
            presentPostalcode: matchingPostalOption || {
              value: distributorData.ekycData.presentPostalCode,
            },
          });
        }
      }
    }

    // Permanent Address
    if (distributorData.ekycData?.permanentDistrict) {
      const permanentDistrictValue = {
        label: distributorData.ekycData.permanentDistrict,
        value: distributorData.ekycData.permanentDistrict,
      };
      this.basicInfoForm.patchValue({
        permanentDistrict: permanentDistrictValue,
      });
      await this.loadThanas('permanent', permanentDistrictValue.value);
      if (distributorData.ekycData?.permanentThana) {
        this.basicInfoForm.patchValue({
          permanentThana: distributorData.ekycData.permanentThana,
        });
        await this.loadPostOffices(
          'permanent',
          distributorData.ekycData.permanentThana
        );
        if (distributorData.ekycData?.permanentPostalCode) {
          const matchingPostalOption = this.permanentPostOfficeOptions.find(
            (option) =>
              option.value === distributorData.ekycData.permanentPostalCode
          );
          this.basicInfoForm.patchValue({
            permanentPostalcode: matchingPostalOption || {
              value: distributorData.ekycData.permanentPostalCode,
            },
          });
        }
      }
    }

    // Business Info
    this.businessInfoForm.patchValue({
      businessName: distributorData.userDetails?.businessName || '',
      businessType: businessTypeOption ? businessTypeOption.key : '',
      businessAddress: distributorData.userDetails?.businessAddress || '',
    });

    // Business Address
    if (distributorData.userDetails?.businessDivision) {
      const businessDivisionValue = {
        label: distributorData.userDetails.businessDivision,
        value: distributorData.userDetails.businessDivision,
      };
      this.businessInfoForm.patchValue({
        businessDivision: businessDivisionValue,
      });
      await this.loadBusinessDistricts(businessDivisionValue.value);
      if (distributorData.userDetails?.businessDistrict) {
        const businessDistrictValue = {
          label: distributorData.userDetails.businessDistrict,
          value: distributorData.userDetails.businessDistrict,
        };
        this.businessInfoForm.patchValue({
          businessDistrict: businessDistrictValue,
        });
        await this.loadBusinessThanas(businessDistrictValue.value);

        if (distributorData.userDetails?.businessThana) {
          this.setBusinessThanaWithRetry(
            distributorData.userDetails.businessThana
          );
        }
      }
    }

    // Introducer Info
    this.introducerInfoForm.patchValue({
      introducerWallet: distributorData.userDetails?.introducerWallet || '',
      introducerName: distributorData.userDetails?.introducerName || '',
      introducerNID: distributorData.userDetails?.introducerId || '',
      introducerPhone: distributorData.userDetails?.introducerPhone || '',
      introducerRelation: distributorData.userDetails?.introducerRelation || '',
    });

    // Nominee Info
    this.nomineeInfoForm.patchValue({
      nomineeName: distributorData.basicInformation?.nomineeName || '',
      nomineeNID: distributorData.basicInformation?.nomineeNidNumber || '',
      nomineePhone: distributorData.basicInformation?.nomineePhoneNo || '',
      nomineeRelation: distributorData.basicInformation?.nomineeRelation || '',
    });

    // License Info
    this.licenseInfoForm.patchValue({
      tradeLicenseNumber: distributorData.userDetails?.tradeLicenseNumber || '',
      tradeLicenseAuthority:
        distributorData.userDetails?.tradeLicenseAuthority || '',
      taxIdNumber: distributorData.userDetails?.taxIdNumber || '',
      tradeLicenseExpiryDate: distributorData.userDetails
        ?.tradeLicenseExpiryDate
        ? new Date(distributorData.userDetails.tradeLicenseExpiryDate)
        : null,
    });

    // Attachments
    this.attachmentInfoForm.patchValue({
      nidFront: distributorData.ekycData?.nidFrontImageData || null,
      nidBack: distributorData.ekycData?.nidBackImageData || null,
      tradeLicense: distributorData.userDetails?.tradeLicenseAttachment || null,
      picture: distributorData.ekycData?.liveSelfieImageData || null,
      signature: distributorData.ekycData?.signatureImageData || null,
    });

    // Set image previews
    if (distributorData.ekycData?.nidFrontImageData) {
      this.imagePreview['nidFront'] = this.getImageUrl(
        distributorData.ekycData.nidFrontImageData
      );
    }
    if (distributorData.ekycData?.nidBackImageData) {
      this.imagePreview['nidBack'] = this.getImageUrl(
        distributorData.ekycData.nidBackImageData
      );
    }
    if (distributorData.userDetails?.tradeLicenseAttachment) {
      this.imagePreview['tradeLicense'] = this.getImageUrl(
        distributorData.userDetails.tradeLicenseAttachment
      );
    }
    if (distributorData.ekycData?.liveSelfieImageData) {
      this.imagePreview['picture'] = this.getImageUrl(
        distributorData.ekycData.liveSelfieImageData
      );
    }
    if (distributorData.ekycData?.signatureImageData) {
      this.imagePreview['signature'] = this.getImageUrl(
        distributorData.ekycData.signatureImageData
      );
    }

    // Store initial form values
    this.initialFormValues = {
      basicInfo: this.basicInfoForm.getRawValue(),
      businessInfo: this.businessInfoForm.getRawValue(),
      bankInfo: this.bankInfoForm.getRawValue(),
      introducerInfo: this.introducerInfoForm.getRawValue(),
      nomineeInfo: this.nomineeInfoForm.getRawValue(),
      licenseInfo: this.licenseInfoForm.getRawValue(),
      attachmentInfo: this.attachmentInfoForm.getRawValue(),
    };

    // Mark forms as pristine to avoid false dirty state
    this.registrationForm.markAsPristine();
    this.registrationForm.markAsUntouched();
  }
  private setBusinessThanaWithRetry(
    thanaValue: string,
    maxRetries = 3,
    retryInterval = 100
  ): void {
    const attemptSetThana = (retries: number) => {
      const matchingThana = this.businessThanaOptions.find(
        (option) => option.value === thanaValue
      );

      if (matchingThana) {
        this.businessInfoForm.patchValue({
          businessThana: matchingThana.value,
        });
        this.businessInfoForm.get('businessThana')?.updateValueAndValidity();
      } else if (retries > 0) {
        setTimeout(() => attemptSetThana(retries - 1), retryInterval);
      } else {
        this.businessInfoForm.patchValue({
          businessThana: thanaValue,
        });
      }
    };

    attemptSetThana(maxRetries);
  }

  private async loadDistributorBankInfo(mobile: string): Promise<void> {
    try {
      const response = await lastValueFrom(
        this.distributorDetailsService.getDistributorBankList(mobile)
      );

      if (
        response?.body?.responseCode === 'S100000' &&
        response?.body?.data?.data
      ) {
        const bankInfo = response.body.data.data[0];

        // Store original bank information
        this.originalBankInfo = { ...bankInfo };

        if (bankInfo) {
          this.bankInfoForm.patchValue({
            accountNumber: bankInfo.bankAccountNumber,
            accountName: bankInfo.bankAccountName,
            routingNumber: bankInfo.routingNumber,
          });

          const bankName = this.bankList.find(
            (bank) => bank.label === bankInfo.bankName
          );

          if (bankName) {
            this.bankInfoForm.patchValue({
              bankName: bankName.value,
            });

            try {
              await this.loadBranches(bankName.value);

              const branch = this.branchList.find(
                (b) => b.label === bankInfo.bankBranchName
              );

              if (branch) {
                this.bankInfoForm.patchValue({
                  branchName: branch.value,
                  routingNumber: bankInfo.routingNumber || branch.routingNumber,
                });
              } else {
                this.bankInfoForm.patchValue({
                  branchName: bankInfo.bankBranchName,
                  routingNumber: bankInfo.routingNumber,
                });
              }
            } catch (error) {
              this.alertService.showCommonAlertMessage(
                'Failed to load branches',
                'ERROR'
              );
            }
          } else {
            this.bankInfoForm.patchValue({
              routingNumber: bankInfo.routingNumber,
            });
          }

          // Update initial bank info values
          this.initialFormValues.bankInfo = this.bankInfoForm.getRawValue();
          this.bankInfoForm.markAsPristine();
        }
      } else {
        this.alertService.showCommonAlertMessage(
          response?.body?.responseMessage || 'Failed to load bank information',
          'ERROR'
        );
      }
    } catch (error) {
      this.alertService.showCommonAlertMessage(
        'Failed to load bank information',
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
          // Trigger form update to set businessThana if already patched
          const currentThana =
            this.businessInfoForm.get('businessThana')?.value;
          if (currentThana && typeof currentThana === 'string') {
            this.setBusinessThanaWithRetry(currentThana);
          }
        })
      )
    );
  }
  private async loadBranches(bankName: string): Promise<void> {
    return lastValueFrom(
      this.distributorRegistration.getBranches(bankName).pipe(
        tap((response: any) => {
          if (response?.data) {
            this.branchList = response.data.map((b: any) => ({
              label: b.branchName,
              value: b.branchName,
              routingNumber: b.routingNumber,
            }));
          } else {
            this.branchList = [];
          }
        })
      )
    );
  }

  private loadDistricts(): Promise<void> {
    return lastValueFrom(
      this.addressService.getDistricts().pipe(
        tap((response: any) => {
          const districts = response.data;
          if (Array.isArray(districts)) {
            this.districtOptions = districts.map((districtObj) => ({
              label: districtObj.district,
              value: districtObj.district,
            }));
          } else {
            this.alertService.showAlertMessage('Districts not loaded', 'ERROR');
          }
        })
      )
    ).catch((error) => {
      this.alertService.showAlertMessage('Error fetching districts', 'ERROR');
    });
  }

  private loadDivisions(): Promise<void> {
    return lastValueFrom(
      this.addressService.getDivisions().pipe(
        tap((response: any) => {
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
        })
      )
    ).catch((error) => {
      this.alertService.showCommonAlertMessage(
        'Failed to load Divisions',
        'ERROR'
      );
    });
  }

  private loadBankList(): Promise<void> {
    return lastValueFrom(
      this.distributorRegistration.getBankList().pipe(
        tap((response: any) => {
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
        })
      )
    ).catch((error) => {
      this.alertService.showCommonAlertMessage('Failed to load banks', 'ERROR');
    });
  }

  private fetchDropdownOptions(dropdownType: string): Promise<void> {
    return lastValueFrom(
      this.distributorRegistration.getDropdownData(dropdownType).pipe(
        tap((response: any) => {
          if (response?.data) {
            this.dropdownOptions[dropdownType] = response.data;
          }
        })
      )
    ).catch((error) => {
      this.alertService.showCommonAlertMessage(
        'Failed to load dropdown options',
        'ERROR'
      );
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

      return;
    }

    const currentData = this.prepareRequestPayload();
    const changedProperties = this.getChangedFields(
      this.originalData,
      currentData
    );
    this.hasChanges = Object.keys(changedProperties).length > 0;
  }

  private getChangedFields(originalData: any, currentData: any): any {
    const changes: any = {};

    if (!this.initialFormValues || !this.originalBankInfo) {
      console.warn('Initial form values or original bank info not set');
      return changes;
    }

    const currentFormValues = {
      basicInfo: this.basicInfoForm.getRawValue(),
      businessInfo: this.businessInfoForm.getRawValue(),
      bankInfo: this.bankInfoForm.getRawValue(),
      introducerInfo: this.introducerInfoForm.getRawValue(),
      nomineeInfo: this.nomineeInfoForm.getRawValue(),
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
      nomineeInfo: {},
      licenseInfo: {},
      attachmentInfo: {},
    };

    // Check Basic Info
    for (const key of Object.keys(currentFormValues.basicInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.basicInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.basicInfo[key]);
      if (key === 'dob') {
        if (normalizeDate(initialValue) !== normalizeDate(currentValue)) {
          formChanges.basicInfo[key] = {
            change: currentValue
              ? `${currentValue} (Previous: ${initialValue})`
              : `${currentValue}`,
          };
        }
      } else if (initialValue !== currentValue) {
        formChanges.basicInfo[key] = {
          change: currentValue
            ? `${currentValue} (Previous: ${initialValue})`
            : `${currentValue}`,
        };
      }
    }

    // Check Business Info
    for (const key of Object.keys(currentFormValues.businessInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.businessInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.businessInfo[key]);
      if (initialValue !== currentValue) {
        formChanges.businessInfo[key] = {
          change: currentValue
            ? `${currentValue} (Previous: ${initialValue})`
            : `${currentValue}`,
        };
      }
    }

    // Check Bank Info
    for (const key of Object.keys(currentFormValues.bankInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.bankInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.bankInfo[key]);
      if (initialValue !== currentValue) {
        formChanges.bankInfo[key] = {
          change: currentValue
            ? `${currentValue} (Previous: ${initialValue})`
            : `${currentValue}`,
        };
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
        formChanges.introducerInfo[key] = {
          change: currentValue
            ? `${currentValue} (Previous: ${initialValue})`
            : `${currentValue}`,
        };
      }
    }

    // Check Nominee Info
    for (const key of Object.keys(currentFormValues.nomineeInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.nomineeInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.nomineeInfo[key]);
      if (initialValue !== currentValue) {
        formChanges.nomineeInfo[key] = {
          change: currentValue
            ? `${currentValue} (Previous: ${initialValue})`
            : `${currentValue}`,
        };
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
        formChanges.licenseInfo[key] = {
          change: currentValue
            ? `${currentValue} (Previous: ${initialValue})`
            : `${currentValue}`,
        };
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
        formChanges.attachmentInfo[key] = {
          change: currentValue
            ? `${currentValue} (Previous: ${initialValue})`
            : `${currentValue}`,
        };
      }
    }

    // Map form changes to API payload structure
    if (
      Object.keys(formChanges.basicInfo).length > 0 ||
      Object.keys(formChanges.businessInfo).length > 0 ||
      Object.keys(formChanges.bankInfo).length > 0 ||
      Object.keys(formChanges.introducerInfo).length > 0 ||
      Object.keys(formChanges.nomineeInfo).length > 0 ||
      Object.keys(formChanges.licenseInfo).length > 0 ||
      Object.keys(formChanges.attachmentInfo).length > 0
    ) {
      const basicInfoChanges: any = {};
      const userDetailsChanges: any = {};
      const ekycDataChanges: any = {};
      const bankInfoChanges: any = {};

      // Basic Info Changes
      if (formChanges.basicInfo.phone) {
        changes.phoneNo = {
          change: currentData.phoneNo
            ? `${currentData.phoneNo} (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.phone
              )})`
            : `${currentData.phoneNo}`,
        };
      }
      if (formChanges.basicInfo.fullName) {
        ekycDataChanges.fullName = {
          change: currentData.ekycData.fullName
            ? `${currentData.ekycData.fullName} (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.fullName
              )})`
            : `${currentData.ekycData.fullName}`,
        };
      }
      if (formChanges.basicInfo.dob) {
        ekycDataChanges.dob = {
          change: currentData.ekycData.dob
            ? `${currentData.ekycData.dob} (Previous: ${normalizeDate(
                this.initialFormValues.basicInfo.dob
              )})`
            : `${currentData.ekycData.dob}`,
        };
      }
      if (formChanges.basicInfo.nid) {
        ekycDataChanges.nid = {
          change: currentData.ekycData.nid
            ? `${currentData.ekycData.nid} (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.nid
              )})`
            : `${currentData.ekycData.nid}`,
        };
      }
      if (formChanges.basicInfo.email) {
        basicInfoChanges.email = {
          change: currentData.basicInformation.email
            ? `${
                currentData.basicInformation.email
              } (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.email
              )})`
            : `${currentData.basicInformation.email}`,
        };
      }
      if (formChanges.basicInfo.gender) {
        const genderValue = normalizeValue(currentFormValues.basicInfo.gender);
        ekycDataChanges.gender = {
          change: genderValue
            ? `${genderValue} (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.gender
              )})`
            : genderValue,
        };
      }
      if (formChanges.basicInfo.occupation) {
        basicInfoChanges.occupation = {
          change: currentData.basicInformation.occupation
            ? `${
                currentData.basicInformation.occupation
              } (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.occupation
              )})`
            : `${currentData.basicInformation.occupation}`,
        };
      }
      if (formChanges.basicInfo.presentaddress) {
        ekycDataChanges.presentAddress = {
          change: currentData.ekycData.presentAddress
            ? `${
                currentData.ekycData.presentAddress
              } (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.presentaddress
              )})`
            : `${currentData.ekycData.presentAddress}`,
        };
      }
      if (formChanges.basicInfo.presentDistrict) {
        ekycDataChanges.presentDistrict = {
          change: currentData.ekycData.presentDistrict
            ? `${
                currentData.ekycData.presentDistrict
              } (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.presentDistrict
              )})`
            : `${currentData.ekycData.presentDistrict}`,
        };
      }
      if (formChanges.basicInfo.presentThana) {
        ekycDataChanges.presentThana = {
          change: currentData.ekycData.presentThana
            ? `${currentData.ekycData.presentThana} (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.presentThana
              )})`
            : `${currentData.ekycData.presentThana}`,
        };
      }
      if (formChanges.basicInfo.presentPostalcode) {
        ekycDataChanges.presentPostalCode = {
          change: currentData.ekycData.presentPostalCode
            ? `${
                currentData.ekycData.presentPostalCode
              } (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.presentPostalcode
              )})`
            : `${currentData.ekycData.presentPostalCode}`,
        };
      }
      if (formChanges.basicInfo.permanentaddress) {
        ekycDataChanges.permanentAddress = {
          change: currentData.ekycData.permanentAddress
            ? `${
                currentData.ekycData.permanentAddress
              } (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.permanentaddress
              )})`
            : `${currentData.ekycData.permanentAddress}`,
        };
      }
      if (formChanges.basicInfo.permanentDistrict) {
        ekycDataChanges.permanentDistrict = {
          change: currentData.ekycData.permanentDistrict
            ? `${
                currentData.ekycData.permanentDistrict
              } (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.permanentDistrict
              )})`
            : `${currentData.ekycData.permanentDistrict}`,
        };
      }
      if (formChanges.basicInfo.permanentThana) {
        ekycDataChanges.permanentThana = {
          change: currentData.ekycData.permanentThana
            ? `${
                currentData.ekycData.permanentThana
              } (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.permanentThana
              )})`
            : `${currentData.ekycData.permanentThana}`,
        };
      }
      if (formChanges.basicInfo.permanentPostalcode) {
        ekycDataChanges.permanentPostalCode = {
          change: currentData.ekycData.permanentPostalCode
            ? `${
                currentData.ekycData.permanentPostalCode
              } (Previous: ${normalizeValue(
                this.initialFormValues.basicInfo.permanentPostalcode
              )})`
            : `${currentData.ekycData.permanentPostalCode}`,
        };
      }

      // Business Info Changes
      if (formChanges.businessInfo.businessName) {
        userDetailsChanges.businessName = {
          change: currentData.userDetails.businessName
            ? `${
                currentData.userDetails.businessName
              } (Previous: ${normalizeValue(
                this.initialFormValues.businessInfo.businessName
              )})`
            : `${currentData.userDetails.businessName}`,
        };
        userDetailsChanges.organizationName = {
          change: currentData.userDetails.businessName
            ? `${
                currentData.userDetails.businessName
              } (Previous: ${normalizeValue(
                this.initialFormValues.businessInfo.businessName
              )})`
            : `${currentData.userDetails.businessName}`,
        };
      }
      if (formChanges.businessInfo.businessType) {
        userDetailsChanges.typeOfBusiness = {
          change: currentData.userDetails.typeOfBusiness
            ? `${
                currentData.userDetails.typeOfBusiness
              } (Previous: ${normalizeValue(
                this.initialFormValues.businessInfo.businessType
              )})`
            : `${currentData.userDetails.typeOfBusiness}`,
        };
      }
      if (formChanges.businessInfo.businessAddress) {
        userDetailsChanges.businessAddress = {
          change: currentData.userDetails.businessAddress
            ? `${
                currentData.userDetails.businessAddress
              } (Previous: ${normalizeValue(
                this.initialFormValues.businessInfo.businessAddress
              )})`
            : `${currentData.userDetails.businessAddress}`,
        };
      }
      if (formChanges.businessInfo.businessDivision) {
        userDetailsChanges.businessDivision = {
          change: currentData.userDetails.businessDivision
            ? `${
                currentData.userDetails.businessDivision
              } (Previous: ${normalizeValue(
                this.initialFormValues.businessInfo.businessDivision
              )})`
            : `${currentData.userDetails.businessDivision}`,
        };
      }
      if (formChanges.businessInfo.businessDistrict) {
        userDetailsChanges.businessDistrict = {
          change: currentData.userDetails.businessDistrict
            ? `${
                currentData.userDetails.businessDistrict
              } (Previous: ${normalizeValue(
                this.initialFormValues.businessInfo.businessDistrict
              )})`
            : `${currentData.userDetails.businessDistrict}`,
        };
      }
      if (formChanges.businessInfo.businessThana) {
        userDetailsChanges.businessThana = {
          change: currentData.userDetails.businessThana
            ? `${
                currentData.userDetails.businessThana
              } (Previous: ${normalizeValue(
                this.initialFormValues.businessInfo.businessThana
              )})`
            : `${currentData.userDetails.businessThana}`,
        };
      }

      // Bank Info Changes
      if (formChanges.bankInfo.accountNumber) {
        bankInfoChanges.bankAccountNo = {
          change: currentData.bankInformation.bankAccountNo
            ? `${
                currentData.bankInformation.bankAccountNo
              } (Previous: ${normalizeValue(
                this.originalBankInfo?.bankAccountNumber || ''
              )})`
            : `${currentData.bankInformation.bankAccountNo}`,
        };
      }
      if (formChanges.bankInfo.accountName) {
        bankInfoChanges.bankAccountName = {
          change: currentData.bankInformation.bankAccountName
            ? `${
                currentData.bankInformation.bankAccountName
              } (Previous: ${normalizeValue(
                this.originalBankInfo?.bankAccountName || ''
              )})`
            : `${currentData.bankInformation.bankAccountName}`,
        };
      }
      if (formChanges.bankInfo.bankName) {
        bankInfoChanges.bankName = {
          change: currentData.bankInformation.bankName
            ? `${
                currentData.bankInformation.bankName
              } (Previous: ${normalizeValue(
                this.originalBankInfo?.bankName || ''
              )})`
            : `${currentData.bankInformation.bankName}`,
        };
      }
      if (formChanges.bankInfo.branchName) {
        bankInfoChanges.bankBranchName = {
          change: currentData.bankInformation.bankBranchName
            ? `${
                currentData.bankInformation.bankBranchName
              } (Previous: ${normalizeValue(
                this.originalBankInfo?.bankBranchName || ''
              )})`
            : `${currentData.bankInformation.bankBranchName}`,
        };
      }
      if (formChanges.bankInfo.routingNumber) {
        bankInfoChanges.routingNumber = {
          change: currentData.bankInformation.routingNumber
            ? `${
                currentData.bankInformation.routingNumber
              } (Previous: ${normalizeValue(
                this.originalBankInfo?.routingNumber || ''
              )})`
            : `${currentData.bankInformation.routingNumber}`,
        };
      }

      // Introducer Info Changes
      if (formChanges.introducerInfo.introducerWallet) {
        userDetailsChanges.introducerWallet = {
          change: currentData.userDetails.introducerWallet
            ? `${
                currentData.userDetails.introducerWallet
              } (Previous: ${normalizeValue(
                this.initialFormValues.introducerInfo.introducerWallet
              )})`
            : `${currentData.userDetails.introducerWallet}`,
        };
      }
      if (formChanges.introducerInfo.introducerName) {
        userDetailsChanges.introducerName = {
          change: currentData.userDetails.introducerName
            ? `${
                currentData.userDetails.introducerName
              } (Previous: ${normalizeValue(
                this.initialFormValues.introducerInfo.introducerName
              )})`
            : `${currentData.userDetails.introducerName}`,
        };
      }
      if (formChanges.introducerInfo.introducerNID) {
        userDetailsChanges.introducerId = {
          change: currentData.userDetails.introducerId
            ? `${
                currentData.userDetails.introducerId
              } (Previous: ${normalizeValue(
                this.initialFormValues.introducerInfo.introducerNID
              )})`
            : `${currentData.userDetails.introducerId}`,
        };
      }
      if (formChanges.introducerInfo.introducerPhone) {
        userDetailsChanges.introducerPhone = {
          change: currentData.userDetails.introducerPhone
            ? `${
                currentData.userDetails.introducerPhone
              } (Previous: ${normalizeValue(
                this.initialFormValues.introducerInfo.introducerPhone
              )})`
            : `${currentData.userDetails.introducerPhone}`,
        };
      }
      if (formChanges.introducerInfo.introducerRelation) {
        userDetailsChanges.introducerRelation = {
          change: currentData.userDetails.introducerRelation
            ? `${
                currentData.userDetails.introducerRelation
              } (Previous: ${normalizeValue(
                this.initialFormValues.introducerInfo.introducerRelation
              )})`
            : `${currentData.userDetails.introducerRelation}`,
        };
      }

      // Nominee Info Changes
      if (formChanges.nomineeInfo.nomineeName) {
        basicInfoChanges.nomineeName = {
          change: currentData.basicInformation.nomineeName
            ? `${
                currentData.basicInformation.nomineeName
              } (Previous: ${normalizeValue(
                this.initialFormValues.nomineeInfo.nomineeName
              )})`
            : `${currentData.basicInformation.nomineeName}`,
        };
      }
      if (formChanges.nomineeInfo.nomineeNID) {
        basicInfoChanges.nomineeNidNumber = {
          change: currentData.basicInformation.nomineeNidNumber
            ? `${
                currentData.basicInformation.nomineeNidNumber
              } (Previous: ${normalizeValue(
                this.initialFormValues.nomineeInfo.nomineeNID
              )})`
            : `${currentData.basicInformation.nomineeNidNumber}`,
        };
      }
      if (formChanges.nomineeInfo.nomineePhone) {
        basicInfoChanges.nomineePhoneNo = {
          change: currentData.basicInformation.nomineePhoneNo
            ? `${
                currentData.basicInformation.nomineePhoneNo
              } (Previous: ${normalizeValue(
                this.initialFormValues.nomineeInfo.nomineePhone
              )})`
            : `${currentData.basicInformation.nomineePhoneNo}`,
        };
      }
      if (formChanges.nomineeInfo.nomineeRelation) {
        basicInfoChanges.nomineeRelation = {
          change: currentData.basicInformation.nomineeRelation
            ? `${
                currentData.basicInformation.nomineeRelation
              } (Previous: ${normalizeValue(
                this.initialFormValues.nomineeInfo.nomineeRelation
              )})`
            : `${currentData.basicInformation.nomineeRelation}`,
        };
      }

      // License Info Changes
      if (formChanges.licenseInfo.tradeLicenseNumber) {
        userDetailsChanges.tradeLicenseNumber = {
          change: currentData.userDetails.tradeLicenseNumber
            ? `${
                currentData.userDetails.tradeLicenseNumber
              } (Previous: ${normalizeValue(
                this.initialFormValues.licenseInfo.tradeLicenseNumber
              )})`
            : `${currentData.userDetails.tradeLicenseNumber}`,
        };
      }
      if (formChanges.licenseInfo.tradeLicenseAuthority) {
        userDetailsChanges.tradeLicenseAuthority = {
          change: currentData.userDetails.tradeLicenseAuthority
            ? `${
                currentData.userDetails.tradeLicenseAuthority
              } (Previous: ${normalizeValue(
                this.initialFormValues.licenseInfo.tradeLicenseAuthority
              )})`
            : `${currentData.userDetails.tradeLicenseAuthority}`,
        };
      }
      if (formChanges.licenseInfo.taxIdNumber) {
        userDetailsChanges.taxIdNumber = {
          change: currentData.userDetails.taxIdNumber
            ? `${
                currentData.userDetails.taxIdNumber
              } (Previous: ${normalizeValue(
                this.initialFormValues.licenseInfo.taxIdNumber
              )})`
            : `${currentData.userDetails.taxIdNumber}`,
        };
      }
      if (formChanges.licenseInfo.tradeLicenseExpiryDate) {
        userDetailsChanges.tradeLicenseExpiryDate = {
          change: currentData.userDetails.tradeLicenseExpiryDate
            ? `${
                currentData.userDetails.tradeLicenseExpiryDate
              } (Previous: ${normalizeDate(
                this.initialFormValues.licenseInfo.tradeLicenseExpiryDate
              )})`
            : `${currentData.userDetails.tradeLicenseExpiryDate}`,
        };
      }

      // Attachment Changes
      const attachmentChanges: any = {};
      ['nidFront', 'nidBack', 'picture', 'signature', 'tradeLicense'].forEach(
        (field) => {
          const formField =
            field === 'picture'
              ? 'liveSelfieImageData'
              : field === 'signature'
              ? 'signatureImageData'
              : field === 'tradeLicense'
              ? 'tradeLicenseAttachment'
              : `${field}ImageData`;
          if (
            normalizeValue(
              originalData.ekycData?.[formField] ||
                originalData.userDetails?.[formField]
            ) !==
            normalizeValue(
              currentData.ekycData?.[formField] ||
                currentData.userDetails?.[formField]
            )
          ) {
            if (field === 'tradeLicense') {
              attachmentChanges[formField] = {
                change: currentData.userDetails[formField]
                  ? `${
                      currentData.userDetails[formField]
                    } (Previous: ${normalizeValue(
                      originalData.userDetails?.[formField] ||
                        this.initialFormValues.attachmentInfo[field]
                    )})`
                  : `${currentData.userDetails[formField]}`,
              };
            } else {
              attachmentChanges[formField] = {
                change: currentData.ekycData[formField]
                  ? `${
                      currentData.ekycData[formField]
                    } (Previous: ${normalizeValue(
                      originalData.ekycData?.[formField] ||
                        this.initialFormValues.attachmentInfo[field]
                    )})`
                  : `${currentData.ekycData[formField]}`,
              };
            }
          }
        }
      );

      // Combine changes
      if (Object.keys(basicInfoChanges).length > 0) {
        changes.basicInformation = basicInfoChanges;
      }
      if (Object.keys(userDetailsChanges).length > 0) {
        changes.userDetails = userDetailsChanges;
      }
      if (
        Object.keys(ekycDataChanges).length > 0 ||
        Object.keys(attachmentChanges).length > 0
      ) {
        changes.ekycData = { ...ekycDataChanges, ...attachmentChanges };
      }
      if (Object.keys(bankInfoChanges).length > 0) {
        changes.bankInformation = bankInfoChanges;
      }
    }

    console.log('Changed fields with change format:', changes);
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
      typeOfBusiness:
        formValue.businessInfo.businessType?.key ||
        formValue.businessInfo.businessType ||
        null,
      businessDivision: formValue.businessInfo.businessDivision?.value || null,
      businessDistrict: formValue.businessInfo.businessDistrict?.value || null,
      businessThana: formValue.businessInfo.businessThana || null,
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
      gender:
        formValue.basicInfo.gender?.key || formValue.basicInfo.gender || null,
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

    return {
      userType: UserType.DISTRIBUTOR,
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
    const control = this.registrationForm.get(controlName);
    return (control?.touched && control?.hasError(errorName)) || false;
  }

  onSubmit(): void {
    if (!this.isFormValid(this.registrationForm)) {
      this.markFormGroupTouched(this.getCurrentStepForm());
      this.logInvalidFields(this.getCurrentStepForm());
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

      this.distributorRegistration
        .updateDistributor(changedFields, this.originalData)
        .subscribe({
          next: (res: any) => {
            this.alertService.showSuccessMessage(res.responseMessage);
            this.router.navigate(['/admin/agent/all']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error?.responseMessage || 'An error occurred',
              err.error?.responseCode || 'ERROR'
            );
          },
        });
    } else {
      this.distributorRegistration.onSubmit(formData).subscribe({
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
      this.router.navigate(['/admin/distributor/all']);
    } else {
      this.alertService.showCommonAlertMessage(
        responseBody.responseMessage,
        responseBody.responseCode
      );
    }
  }

  private isFormValid(form: FormGroup): boolean {
    if (this.isEditMode) {
      return (
        this.basicInfoForm.valid &&
        this.businessInfoForm.valid &&
        this.bankInfoForm.valid &&
        this.introducerInfoForm.valid &&
        this.nomineeInfoForm.valid &&
        this.licenseInfoForm.valid
        // attachmentInfoForm is intentionally excluded in edit mode
      );
    }
    return (
      this.basicInfoForm.valid &&
      this.businessInfoForm.valid &&
      this.bankInfoForm.valid &&
      this.introducerInfoForm.valid &&
      this.nomineeInfoForm.valid &&
      this.licenseInfoForm.valid &&
      this.attachmentInfoForm.valid
    );
  }
  onBranchChange(event: any): void {
    const branchValue = event.value || event;
    if (event.value) {
      const selectedBranch = this.branchList.find(
        (b) => b.value === event.value
      );
      if (selectedBranch) {
        this.bankInfoForm.patchValue(
          {
            routingNumber: selectedBranch.routingNumber,
          },
          { emitEvent: false }
        );
      }
    }
  }

  onPhoneChange(): void {
    const phoneValue = this.basicInfoForm.get('phone')?.value;
    this.walletNo = phoneValue;
    this.basicInfoForm.patchValue({
      walletNo: phoneValue,
    });
  }

  onPresentDistrictChange(): void {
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
          this.alertService.showCommonAlertMessage(
            'Error fetching thanas',
            'ERROR'
          );
        }
      );
    }
  }

  onPresentThanaChange(): void {
    const thana = this.basicInfoForm.get('presentThana')?.value;
    if (thana) {
      this.addressService.getPostOffices(thana).subscribe(
        (response: any) => {
          const postOffices = response?.data?.data;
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
          this.alertService.showCommonAlertMessage(
            'Error fetching post offices',
            'ERROR'
          );
        }
      );
    }
  }

  onPermanentDistrictChange(): void {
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
          this.alertService.showCommonAlertMessage(
            'Error fetching thanas',
            'ERROR'
          );
        }
      );
    }
  }

  onPermanentThanaChange(): void {
    const thana = this.basicInfoForm.get('permanentThana')?.value;
    if (thana) {
      this.addressService.getPostOffices(thana).subscribe(
        (response: any) => {
          const postOffices = response?.data?.data;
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
          this.alertService.showCommonAlertMessage(
            'Error fetching post offices',
            'ERROR'
          );
        }
      );
    }
  }

  onBusinessDistrictChange(): void {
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
          this.alertService.showCommonAlertMessage(
            'Error fetching thanas',
            'ERROR'
          );
        }
      );
    }
  }

  onBankNameChange(): void {
    const bank = this.bankInfoForm.get('bankName')?.value;
    if (bank) {
      this.bankInfoForm.patchValue({
        branchName: null,
        routingNumber: null,
      });
      this.branchList = []; // Clear existing branches
      this.distributorRegistration.getBranches(bank).subscribe({
        next: (response: any) => {
          if (response?.data) {
            this.branchList = response.data.map((b: any) => ({
              label: b.branchName,
              value: b.branchName,
              routingNumber: b.routingNumber,
            }));
          } else {
            this.branchList = [];
            this.alertService.showCommonAlertMessage(
              'No branches found for selected bank',
              'WARNING'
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
    } else {
      this.branchList = [];
      this.bankInfoForm.patchValue({
        branchName: null,
        routingNumber: null,
      });
    }
  }
  copyPresentToPermanent(event: any): void {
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

  get dobError(): string {
    return AgeValidatorService.getErrorMessage(this.basicInfoForm.get('dob'));
  }

  onTradeLicenseExpiryDateSelect(event: any): void {
    const date = event;
    this.licenseInfoForm.patchValue({
      tradeLicenseExpiryDate: date,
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

  onBusinessDivisionChange(selectedDivision: string): void {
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
            this.alertService.showCommonAlertMessage(
              'Error fetching districts',
              'ERROR'
            );
          }
        );
    } else {
      this.BusinessDistrict = [];
    }
  }

  exportDistributorOnboardingTemplate(): void {
    this.distributorRegistration
      .exportDistributorOnboardingTemplate()
      .subscribe({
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

  downloadFile(res: any): void {
    const fileName = 'Distributor-Onboarding-Template';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }

  downloadBulk(res: any): void {
    const fileName = 'Distributor-Onboarding-Bulk-Upload-Result';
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
    this.distributorRegistration.bulkDistributorOnboarding(formData).subscribe({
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

  closeBulkUploadResultDialog(): void {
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
    this.distributorRegistration.downloadBulkResult(url, token).subscribe({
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

  previousStep(): void {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  onCancel(): void {
    if (this.isEditMode) {
      this.router.navigate(['/admin/distributor/details'], {
        queryParams: { mobile: this.basicInfoForm.get('phone')?.value },
      });
    } else {
      this.router.navigate(['/admin/distributor/list']);
    }
  }

  private markFormGroupTouched(form: FormGroup): void {
    Object.keys(form.controls).forEach((key) => {
      form.get(key)?.markAsTouched();
    });
  }
}
