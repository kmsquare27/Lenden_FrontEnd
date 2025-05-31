import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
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
import { filter, map, take, tap } from 'rxjs/operators';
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
import { lastValueFrom, Subscription } from 'rxjs';
// First, define an interface for the branch structure
interface Branch {
  branchName: string;
  routingNumber: string | null;
  label: string;
  value: string;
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
export class DistributorRegistrationComponent implements OnInit {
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
    'Intoducer Information',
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
    // SOURCE_OF_INCOME: [],
    BusinessServiceChannel: [],
    BUSINESS_TYPE: [],
  };
  BusinessDistrict: { label: string; value: string }[] = [];

  bankList: { label: string; value: string }[] = [];
  branchList: Branch[] = [];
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
  // Add ViewChildren to get references to p-fileUpload components
  @ViewChildren('nidFront, nidBack, picture, tradeLicense')
  fileUploads!: QueryList<any>;

  showBulkUploadResult = false;
  bulkUploadResult: any = null;

  isEditMode = false;
  private formChangesSubscription: Subscription = new Subscription();
  private hasChanges: boolean = false;
  private originalData: any;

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
    this.initializeForms();
    await this.loadInitialData();

    // Check for edit mode
    this.activatedRoute.queryParams.subscribe((params) => {
      if (params['mobile'] && params['mode'] === 'edit') {
        this.isEditMode = true;
        this.loadDistributorData(params['mobile']);
      }
    });

    // Track form changes for edit mode
    if (this.isEditMode) {
      this.trackFormChanges();
    }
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
        this.originalData = response.body.data;
        await this.populateFormWithDistributorData(response.body.data);
        // Load bank information after populating other data
        await this.loadDistributorBankInfo(mobile);
      }
    } catch (error) {
      this.alertService.showErrorMessage('Failed to load distributor data');
      console.error('Error loading distributor data:', error);
    }
  }

  private async populateFormWithDistributorData(
    distributorData: any
  ): Promise<void> {
    // Find matching dropdown options
    const genderOption = this.dropdownOptions.GENDER.find(
      (opt: any) => opt.value === distributorData.ekycData?.gender
    );
    console.log('Gender Option:', {
      found: genderOption,
      available: this.dropdownOptions.GENDER,
      received: distributorData.ekycData?.gender,
    });

    const occupationOption = this.dropdownOptions.OCCUPATION.find(
      (opt: any) =>
        opt.key === distributorData.basicInformation?.occupation ||
        opt.value === distributorData.basicInformation?.occupation
    );
    console.log('Occupation Option:', {
      found: occupationOption,
      available: this.dropdownOptions.OCCUPATION,
      received: distributorData.basicInformation?.occupation,
    });

    const businessTypeOption = this.dropdownOptions.BUSINESS_TYPE.find(
      (opt: any) => opt.value === distributorData.userDetails?.typeOfBusiness
    );
    console.log('Business Type Option:', {
      found: businessTypeOption,
      available: this.dropdownOptions.BUSINESS_TYPE,
      received: distributorData.userDetails?.typeOfBusiness,
    });

    // Basic Info
    this.basicInfoForm.patchValue({
      userType: 'Distributor',
      phone: distributorData.phoneNo,
      walletNo: distributorData.phoneNo,
      fullName: distributorData.ekycData?.fullName || '',
      occupation: occupationOption
        ? occupationOption.key
        : distributorData.basicInformation?.occupation,
      gender: genderOption ? genderOption.key : '',
      nid: distributorData.ekycData?.nid || '',
      email: distributorData.basicInformation?.email || '',
      dob: distributorData.ekycData?.dob
        ? new Date(distributorData.ekycData.dob)
        : null,
      presentaddress: distributorData.ekycData?.presentAddress || '',
      permanentaddress: distributorData.ekycData?.permanentAddress || '',
    });

    console.log('Basic Info Form Values:', this.basicInfoForm.value);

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
            presentPostalcode: matchingPostalOption
              ? matchingPostalOption
              : distributorData.ekycData.presentPostalCode,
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
            permanentPostalcode: matchingPostalOption
              ? matchingPostalOption
              : distributorData.ekycData.permanentPostalCode,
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
          this.businessInfoForm.patchValue({
            businessThana: distributorData.userDetails.businessThana,
          });
        }
      }
    }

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
  }

  private async loadDistributorBankInfo(mobile: string): Promise<void> {
    try {
      const response = await lastValueFrom(
        this.distributorDetailsService.getDistributorBankList(mobile)
      );

      if (response?.responseCode === 'S100000') {
        const bankInfo = response?.data?.data[0];
        console.log('Bank Info:', bankInfo);
        console.log('Bank List:', this.bankList);

        if (bankInfo) {
          console.log('Patching bank info form with:', {
            accountNumber: bankInfo.bankAccountNumber,
            accountName: bankInfo.bankAccountName,
            routingNumber: bankInfo.routingNumber,
          });

          this.bankInfoForm.patchValue({
            accountNumber: bankInfo.bankAccountNumber,
            accountName: bankInfo.bankAccountName,
            routingNumber: bankInfo.routingNumber,
          });

          const bankName = this.bankList.find(
            (bank) => bank.label === bankInfo.bankName
          );
          console.log('Found bank:', bankName);

          if (bankName) {
            this.bankInfoForm.patchValue({
              bankName: bankName.value,
            });

            const branchResponse = await lastValueFrom(
              this.distributorRegistration.getBranches(bankName.value)
            );

            if (branchResponse?.data) {
              this.branchList = branchResponse.data;

              const branch = this.branchList.find(
                (b) => b.label === bankInfo.bankBranchName
              );

              if (branch) {
                this.bankInfoForm.patchValue({
                  branchName: branch.value,
                  routingNumber: bankInfo.routingNumber || branch.value,
                });
              } else {
                // If branch not found, still set the routing number from bankInfo
                this.bankInfoForm.patchValue({
                  routingNumber: bankInfo.routingNumber,
                });
              }
            }
          } else {
            // If bank not found, still set the other values
            this.bankInfoForm.patchValue({
              routingNumber: bankInfo.routingNumber,
            });
          }
        }
      } else {
        this.alertService.showCommonAlertMessage(
          response?.responseMessage || 'Failed to load bank information',
          'ERROR'
        );
      }
    } catch (error) {
      console.error('Error loading bank information:', error);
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
        })
      )
    );
  }

  private async loadBranches(bankName: string): Promise<void> {
    return lastValueFrom(
      this.distributorRegistration.getBranches(bankName).pipe(
        tap((response: any) => {
          if (response?.data) {
            this.branchList = response.data;
          }
        })
      )
    );
  }

  private initializeForms(): void {
    this.basicInfoForm = this.fb.group({
      userType: ['Distributor'],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      walletNo: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      fullName: ['', Validators.required],
      occupation: ['', Validators.required],
      gender: ['', Validators.required],
      // sourceOfIncome: ['', Validators.required],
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
      // businessServiceChannel: ['', Validators.required],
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
      // tradeLicence: ['', Validators.required],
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
      signature: ['', Validators.required],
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
    this.loadDistricts();
    this.loadDivisions();
    this.fetchDropdownOptions('GENDER');
    this.fetchDropdownOptions('OCCUPATION');
    // this.fetchDropdownOptions('SOURCE_OF_INCOME');
    this.fetchDropdownOptions('BusinessServiceChannel');
    this.fetchDropdownOptions('BUSINESS_TYPE');
    this.loadBankList();

    // Update validators based on edit mode
    if (this.isEditMode) {
      this.attachmentInfoForm.get('nidFront')?.setValidators([]);
      this.attachmentInfoForm.get('nidBack')?.setValidators([]);
      this.attachmentInfoForm.get('picture')?.setValidators([]);
      this.attachmentInfoForm.get('signature')?.setValidators([]);
      this.attachmentInfoForm.get('tradeLicense')?.setValidators([]);
    }

    // Update validity after setting validators
    if (this.isEditMode) {
      this.attachmentInfoForm.get('nidFront')?.updateValueAndValidity();
      this.attachmentInfoForm.get('nidBack')?.updateValueAndValidity();
      this.attachmentInfoForm.get('picture')?.updateValueAndValidity();
      this.attachmentInfoForm.get('signature')?.updateValueAndValidity();
      this.attachmentInfoForm.get('tradeLicense')?.updateValueAndValidity();
    }
  }

  nextStep(): void {
    switch (this.currentStep) {
      case 0:
        if (this.basicInfoForm.valid) {
          this.currentStep++;
        } else {
          this.basicInfoForm.markAllAsTouched();
          this.markFormGroupTouched(this.basicInfoForm);
        }
        break;

      case 1:
        if (this.businessInfoForm.valid) {
          this.currentStep++;
        } else {
          this.businessInfoForm.markAllAsTouched();
          this.logInvalidFields(this.businessInfoForm);
          this.markFormGroupTouched(this.businessInfoForm);
        }
        break;

      case 2:
        if (this.bankInfoForm.valid) {
          this.currentStep++;
        } else {
          this.bankInfoForm.markAllAsTouched();
          this.logInvalidFields(this.bankInfoForm);
          this.markFormGroupTouched(this.bankInfoForm);
        }
        break;

      case 3:
        if (this.introducerInfoForm.valid) {
          this.currentStep++;
        } else {
          this.introducerInfoForm.markAllAsTouched();
          this.logInvalidFields(this.introducerInfoForm);
          this.markFormGroupTouched(this.introducerInfoForm);
        }
        break;

      case 4:
        if (this.nomineeInfoForm.valid) {
          this.currentStep++;
        } else {
          this.nomineeInfoForm.markAllAsTouched();
          this.logInvalidFields(this.nomineeInfoForm);
          this.markFormGroupTouched(this.nomineeInfoForm);
        }
        break;

      case 5:
        if (this.licenseInfoForm.valid) {
          this.currentStep++;
        } else {
          this.licenseInfoForm.markAllAsTouched();
          this.logInvalidFields(this.licenseInfoForm);
          this.markFormGroupTouched(this.licenseInfoForm);
        }
        break;
      case 6:
        if (this.attachmentInfoForm.valid) {
          this.currentStep++;
        } else {
          this.attachmentInfoForm.markAllAsTouched();
          this.logInvalidFields(this.attachmentInfoForm);
          this.markFormGroupTouched(this.attachmentInfoForm);
        }
        break;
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
    this.currentStep--;
  }
  onPhoneChange(): void {
    const phoneValue = this.basicInfoForm.get('phone')?.value;
    this.walletNo = phoneValue;
    this.basicInfoForm.patchValue({
      walletNo: phoneValue,
    });
  }

  onBranchChange(event: any) {
    if (event.value) {
      const selectedBranch = event.value;
      this.bankInfoForm.patchValue({
        routingNumber: selectedBranch.routingNumber,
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
        } else {
          this.alertService.showCommonAlertMessage(
            'Districts data is not an array',
            'ERROR'
          );
        }
      },
      (error) => {
        this.alertService.showCommonAlertMessage(
          'Error fetching districts:',
          'ERROR'
        );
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
        } else {
          this.alertService.showCommonAlertMessage(
            'Invalid response data:',
            'ERROR'
          );
        }
      },
      (error) => {
        this.alertService.showCommonAlertMessage(
          'Error fetching divisions:',
          'ERROR'
        );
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
            console.log('Received thanas:', thanas);

            this.presentThanaOptions = thanas.map((thanaObj: any) => ({
              label: thanaObj.thana,
              value: thanaObj.thana,
            }));
          } else {
            this.alertService.showCommonAlertMessage(
              'Received thanas data is not an array or is empty:',
              'ERROR'
            );
          }
        },
        (error) => {
          this.alertService.showCommonAlertMessage(
            'Error fetching thanas:',
            'ERROR'
          );
        }
      );
    }
  }
  onBankNameChange() {
    const bank = this.bankInfoForm.get('bankName')?.value;
    console.log('Selected bank:', bank);

    if (bank) {
      this.distributorRegistration.getBranches(bank).subscribe(
        (response: any) => {
          if (response?.data) {
            // Directly assign the data array
            this.branchList = response.data;
          }
        },
        (error) => {
          this.alertService.showCommonAlertMessage(
            'Error fetching branches:',
            'ERROR'
          );
        }
      );
    }
  }

  onPresentThanaChange() {
    const thana = this.basicInfoForm.get('presentThana')?.value;
    console.log('Selected Thana:', thana);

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
          } else {
            this.alertService.showCommonAlertMessage(
              'Post offices data is not an array:',
              'ERROR'
            );
          }
        },
        (error) => {
          this.alertService.showCommonAlertMessage(
            'Error fetching post offices:',
            'ERROR'
          );
        }
      );
    }
  }

  onPermanentDistrictChange() {
    const district = this.basicInfoForm.get('permanentDistrict')?.value;

    if (district?.label) {
      this.addressService
        .getThanas(district.label)
        .pipe(
          take(1),
          map((response: any) => response?.data?.data || []),
          tap((thanas) => {
            if (Array.isArray(thanas)) {
              this.permanentThanaOptions = thanas.map((thanaObj: any) => ({
                label: thanaObj.thana,
                value: thanaObj.thana,
              }));
            }
          })
        )
        .subscribe();
    } else {
      this.permanentThanaOptions = [];
      this.permanentPostOfficeOptions = [];
      this.basicInfoForm.patchValue({
        permanentThana: null,
        permanentPostalcode: null,
      });
    }
  }

  onPermanentThanaChange() {
    const thana = this.basicInfoForm.get('permanentThana')?.value;

    if (thana) {
      this.addressService
        .getPostOffices(thana)
        .pipe(
          take(1),
          map((response: any) => response?.data?.data || []),
          tap((postOffices) => {
            if (Array.isArray(postOffices)) {
              this.permanentPostOfficeOptions = postOffices.map(
                (postOffice: any) => ({
                  label: postOffice.postOffice,
                  value: postOffice.postCode,
                })
              );
            }
          })
        )
        .subscribe();
    } else {
      this.permanentPostOfficeOptions = [];
      this.basicInfoForm.patchValue({
        permanentPostalcode: null,
      });
    }
  }
  onBusinessDistrictChange() {
    const district = this.businessInfoForm.get('businessDistrict')?.value;

    if (district) {
      this.addressService.getThanas(district.label).subscribe(
        (response: any) => {
          console.log('Received thanas response:', response);

          const thanas = response?.data?.data;
          if (Array.isArray(thanas)) {
            this.businessThanaOptions = thanas.map((thanaObj: any) => ({
              label: thanaObj.thana,
              value: thanaObj.thana,
            }));
          } else {
            this.alertService.showCommonAlertMessage(
              'Received thanas data is not an array or is empty:',
              thanas
            );
          }
        },
        (error) => {
          this.alertService.showCommonAlertMessage(
            'Error fetching thanas:',
            'ERROR'
          );
        }
      );
    }
  }
  loadBankList(): void {
    this.distributorRegistration.getBankList().subscribe(
      (response: any) => {
        if (response.responseCode === 'S100000') {
          this.bankList = response.data.map((bankObj: any) => ({
            label: bankObj.bankName,
            value: bankObj.bankName,
          }));
        } else {
          this.alertService.showCommonAlertMessage(
            'Error: Failed to fetch bank list',
            'ERROR'
          );
        }
      },
      (error) => {
        console.error('Error fetching bank list:', error);
      }
    );
  }
  fetchDropdownOptions(dropdownType: string): void {
    this.distributorRegistration.getDropdownData(dropdownType).subscribe(
      (response: any) => {
        if (response?.data) {
          this.dropdownOptions[dropdownType] = response.data;
          // console.log(
          //   ${dropdownType} options:,
          //   this.dropdownOptions[dropdownType]
          // );
        } else {
          // console.error(No data received for ${dropdownType});
        }
      },
      (error) => {
        // console.error(Error fetching options for ${dropdownType}:, error);
      }
    );
  }

  prepareRequestPayload(): any {
    const formValue = this.registrationForm.value;
    const basicInformation = {
      // incomeSource: formValue.basicInfo.sourceOfIncome || null,
      occupation: formValue.basicInfo.occupation || null,
      nomineeName: formValue.nomineeInfo.nomineeName,
      nomineeNID: formValue.nomineeInfo.nomineeNID,
      nomineePhone: formValue.nomineeInfo.nomineePhone,
      nomineeRelation: formValue.nomineeInfo.nomineeRelation,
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
      businessArea: formValue.businessInfo.businessArea || null,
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
      TINNumber: formValue.licenseInfo.TINNumber || null,
      BINNumber: formValue.licenseInfo.BINNumber || null,
      tradeLicenseExpiryDate: formattedExpiryDate || null,
      distributorWalletNo: formValue.basicInfo.phone,
      businessEmail: formValue.businessInfo.businessEmail || null, // Missing
      proposedBusinessArea: formValue.businessInfo.proposedBusinessArea || null, // Missing
      proposedBusinessRegion:
        formValue.businessInfo.proposedBusinessRegion || null, // Missing
      proposedBusinessTerritory:
        formValue.businessInfo.proposedBusinessTerritory || null, // Missing
      dsrWalletNo: formValue.businessInfo.dsrWalletNo || null, // Missing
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
      fatherName: formValue.basicInfo.fatherName || null, // Missing
      motherName: formValue.basicInfo.motherName || null, // Missing
      presentDivision: formValue.basicInfo.presentDivision?.value || null, // Missing
      permanentDivision: formValue.basicInfo.permanentDivision?.value,
      liveSelfieImageData: formValue.attachmentInfo.picture,
      signatureImageData: formValue.attachmentInfo.signature,
    };

    const bankInformation = {
      bankAccountNo: formValue.bankInfo.accountNumber || null,
      bankAccountName: formValue.bankInfo.accountName || null,
      bankName: formValue.bankInfo.bankName || null,
      bankBranchName: formValue.bankInfo.branchName.branchName || null,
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

  onSubmit(): void {
    const requestPayload = this.prepareRequestPayload();

    if (this.registrationForm.valid) {
      this.distributorRegistration.onSubmit(requestPayload).subscribe({
        next: (res: any) => {
          if (res.responseCode.startsWith('S')) {
            this.alertService.showCommonAlertMessage(
              res.responseMessage,
              res.responseCode
            );
            this.router.navigate(['/admin/distributor/all']);
          } else {
            this.alertService.showCommonAlertMessage(
              res.responseMessage,
              res.responseCode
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
  get dobError(): string {
    return AgeValidatorService.getErrorMessage(this.basicInfoForm.get('dob'));
  }

  // Method to handle date selection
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
      default:
        return null;
    }
  }

  onBusinessDivisionChange(selectedDivision: string) {
    console.log(selectedDivision);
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
            console.log(this.BusinessDistrict);
          },
          (error) => {
            console.error('Error fetching districts:', error);
          }
        );
    } else {
      this.BusinessDistrict = [];
    }
  }

  exportDistributorOnboardingTemplate() {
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
  downloadFile(res: any) {
    const fileName = 'Distributor-Onboarding-Template';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
  downloadBulk(res: any) {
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

  private trackFormChanges(): void {
    this.formChangesSubscription = this.registrationForm.valueChanges.subscribe(
      () => {
        this.checkForChanges();
      }
    );
  }

  private checkForChanges(): void {
    if (this.isEditMode && this.originalData) {
      const currentFormData = this.prepareRequestPayload();
      this.hasChanges = !this.deepEqual(this.originalData, currentFormData);
    }
  }

  private deepEqual(obj1: any, obj2: any): boolean {
    return JSON.stringify(obj1) === JSON.stringify(obj2);
  }

  onCancel(): void {
    if (this.isEditMode) {
      this.router.navigate(['/admin/distributor/details'], {
        queryParams: { mobile: this.basicInfoForm.get('mobile')?.value },
      });
    } else {
      this.router.navigate(['/admin/distributor/list']);
    }
  }
}
