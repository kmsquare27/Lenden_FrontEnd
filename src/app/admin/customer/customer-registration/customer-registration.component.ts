import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import * as saveAs from 'file-saver';
import moment from 'moment';
import { FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import { filter, take } from 'rxjs/operators';
import { FileService } from 'src/app/core/services/file.service';
import { UserType } from 'src/app/shared/common/common.constant';
import { AddressServiceService } from 'src/app/shared/services/address-service.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DropDownServiceService } from 'src/app/shared/services/drop-down-service.service';
import { NidlengthvalidationService } from 'src/app/shared/services/nidlengthvalidation.service';
import { AgeValidatorService } from 'src/app/shared/validators/age.validator';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { CustomerService } from '../customer.service';
import { DialogModule } from 'primeng/dialog';
import { ActivatedRoute } from '@angular/router';
import { CustomerDetailsService } from '../customer-details/customer-details.service';
import { lastValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';
interface DropdownOption {
  label: string;
  value: string;
}

interface District {
  district: string;
}

interface FileUploadConfig {
  fieldName: string;
  label: string;
}

@Component({
  selector: 'app-customer-registration',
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
  templateUrl: './customer-registration.component.html',
  styleUrls: ['./customer-registration.component.scss'],
})
export class CustomerRegistrationComponent implements OnInit {
  // Form Groups
  basicInfoForm!: FormGroup;
  attachmentInfoForm!: FormGroup;
  registrationForm!: FormGroup;

  isEditMode = false;
  customerId: string | null = null;
  originalData: any = null;

  // Step Management
  currentStep = 0;
  readonly steps = ['Basic Information', 'Attachment'];

  // Default Date for Calendar
  defaultCalendarDate = moment().subtract(18, 'years').toDate();

  // Form Data
  walletNo: string = '';

  // Dropdown Options
  districtOptions: DropdownOption[] = [];
  presentThanaOptions: DropdownOption[] = [];
  permanentThanaOptions: DropdownOption[] = [];
  presentPostOfficeOptions: DropdownOption[] = [];
  permanentPostOfficeOptions: DropdownOption[] = [];
  dropdownOptions: any = {
    GENDER: [],
    OCCUPATION: [],
    // SOURCE_OF_INCOME: [],
  };

  imagePreview: { [key: string]: string } = {
    nidFront: '',
    nidBack: '',
    picture: '',
  };

  // Add ViewChildren to get references to p-fileUpload components
  @ViewChildren('nidFront, nidBack, picture') fileUploads!: QueryList<any>;
  showBulkUploadResult = false;
  bulkUploadResult: any = null;
  // Add this configuration array
  fileUploadConfigs: FileUploadConfig[] = [
    { fieldName: 'nidFront', label: 'Choose NID Front' },
    { fieldName: 'nidBack', label: 'Choose NID Back' },
    { fieldName: 'picture', label: 'Choose Picture' },
  ];

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  constructor(
    private fb: FormBuilder,
    private addressService: AddressServiceService,
    private alertService: AlertService,
    private fileService: FileService,
    private customerService: CustomerService,
    private nidlengthvalidator: NidlengthvalidationService,
    private dropdownservice: DropDownServiceService,
    private router: Router,
    private commonService: CommonService,
    private route: ActivatedRoute,
    private customerDetails: CustomerDetailsService
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    this.loadInitialData();
    const mobile = this.route.snapshot.params['mobile'];
    if (mobile) {
      this.isEditMode = true;
      this.loadCustomerData(mobile);
    }
  }

  private initializeForms(): void {
    this.basicInfoForm = this.fb.group({
      userType: [{ value: 'Customer', disabled: true }, Validators.required],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      walletNo: ['', Validators.required],
      fullName: ['', Validators.required],
      occupation: ['', Validators.required],
      gender: ['', Validators.required],
      // sourceOfIncome: ['', Validators.required],
      nid: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]+$'),
          this.nidlengthvalidator.nidLengthValidator(),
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

    this.attachmentInfoForm = this.fb.group({
      nidFront: [null, Validators.required],
      nidBack: [null, Validators.required],
      picture: [null, Validators.required],
    });

    this.registrationForm = this.fb.group({
      basicInfo: this.basicInfoForm,
      attachmentInfo: this.attachmentInfoForm,
    });
  }

  private loadInitialData(): void {
    this.loadDistricts();
    Object.keys(this.dropdownOptions).forEach((type) =>
      this.fetchDropdownOptions(type)
    );
  }

  private loadCustomerData(mobile: string): void {
    this.customerDetails.getCustomerDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === 'S100000') {
          this.originalData = res.body.data;
          this.populateFormWithCustomerData(this.originalData);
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
  private async populateFormWithCustomerData(customerData: any): Promise<void> {
    const basicInfo = customerData;
    const ekycData = customerData.ekycData;

    const genderValue = ekycData.gender?.value;
    const genderOption = this.dropdownOptions.GENDER.find(
      (opt: DropdownOption) => opt.value === genderValue
    );
    // Map occupation value to key
    const occupationValue = basicInfo.basicInformation?.occupation;
    const occupationOption = this.dropdownOptions.OCCUPATION.find(
      (opt: DropdownOption) => opt.value === occupationValue
    );

    // Basic Info
    this.basicInfoForm.patchValue({
      phone: basicInfo.phoneNo,
      walletNo: basicInfo.phoneNo,
      fullName: ekycData.fullName,
      gender: genderOption ? genderOption.key : '',
      occupation: occupationOption ? occupationOption.key : '',
      nid: ekycData.nid,
      email: basicInfo.email || '',
      dob: ekycData.dob ? new Date(ekycData.dob) : '',
      presentaddress: ekycData.presentAddress,
      permanentaddress: ekycData.permanentAddress,
    });

    // Load districts first
    await this.loadADistricts();

    // Set present address fields
    if (ekycData.presentDistrict) {
      await this.setAddressFields(
        'present',
        ekycData.presentDistrict,
        ekycData.presentThana,
        ekycData.presentPostalCode
      );
    }

    // Set permanent address fields
    if (ekycData.permanentDistrict) {
      await this.setAddressFields(
        'permanent',
        ekycData.permanentDistrict,
        ekycData.permanentThana,
        ekycData.permanentPostalCode
      );
    }

    this.setFilePreviews(ekycData);
  }

  private async setAddressFields(
    prefix: string,
    districtValue: string,
    thanaValue: string,
    postalCodeValue: string
  ): Promise<void> {
    // Load and wait for thanas
    await this.loadThanas(prefix, districtValue);

    const thanaOptions =
      prefix === 'present'
        ? this.presentThanaOptions
        : this.permanentThanaOptions;
    const thana = thanaOptions.find((t) => t.label === thanaValue);
    this.basicInfoForm.patchValue({
      [`${prefix}Thana`]: thana?.value || thanaValue,
    });

    // Load and wait for post offices
    await this.loadPostOffices(prefix, thanaValue);

    const postOfficeOptions =
      prefix === 'present'
        ? this.presentPostOfficeOptions
        : this.permanentPostOfficeOptions;
    const postOffice = postOfficeOptions.find(
      (p) => p.value === postalCodeValue
    );
    this.basicInfoForm.patchValue({
      [`${prefix}Postalcode`]: postOffice ? postOffice.value : postalCodeValue,
    });
  }

  private async loadADistricts(): Promise<void> {
    return new Promise((resolve) => {
      this.addressService.getDistricts().subscribe({
        next: (response: any) => {
          if (Array.isArray(response?.data)) {
            this.districtOptions = response.data.map((district: District) => ({
              label: district.district.trim(),
              value: district.district.trim(),
            }));
          }
          resolve();
        },
        error: () => resolve(),
      });
    });
  }

  private loadThanas(prefix: string, district: string): Promise<void> {
    return lastValueFrom(
      this.addressService.getThanas(district).pipe(
        tap((response: any) => {
          const thanas = response?.data?.data || [];
          const options = thanas.map((t: any) => ({
            label: t.thana,
            value: t.thana,
          }));
          if (prefix === 'present') {
            this.presentThanaOptions = options?.value;
          } else {
            this.permanentThanaOptions = options?.value;
          }
        })
      )
    );
  }

  private loadPostOffices(prefix: string, thana: string): Promise<void> {
    return lastValueFrom(
      this.addressService.getPostOffices(thana).pipe(
        tap((response: any) => {
          const postOffices = response?.data?.data || [];
          const options = postOffices.map((p: any) => ({
            label: p.postOffice,
            value: p.postCode,
          }));
          if (prefix === 'present') {
            this.presentPostOfficeOptions = options?.value;
          } else {
            this.permanentPostOfficeOptions = options?.value;
          }
        })
      )
    );
  }

  private setFilePreviews(ekycData: any): void {
    this.imagePreview = { nidFront: '', nidBack: '', picture: '' };

    if (ekycData.nidFrontImageData) {
      this.imagePreview['nidFront'] = this.getImageUrl(
        ekycData.nidFrontImageData
      );
      this.attachmentInfoForm
        .get('nidFront')
        ?.setValue(ekycData.nidFrontImageData);
    }

    if (ekycData.nidBackImageData) {
      this.imagePreview['nidBack'] = this.getImageUrl(
        ekycData.nidBackImageData
      );
      this.attachmentInfoForm
        .get('nidBack')
        ?.setValue(ekycData.nidBackImageData);
    }

    if (ekycData.liveSelfieImageData) {
      this.imagePreview['picture'] = this.getImageUrl(
        ekycData.liveSelfieImageData
      );
      this.attachmentInfoForm
        .get('picture')
        ?.setValue(ekycData.liveSelfieImageData);
    }
  }

  nextStep(): void {
    const currentForm = this.getCurrentStepForm();
    if (currentForm.valid) {
      this.currentStep++;
    } else {
      currentForm.markAllAsTouched();
      this.logInvalidFields(currentForm);
    }
  }

  private getCurrentStepForm(): FormGroup {
    return this.currentStep === 0
      ? this.basicInfoForm
      : this.attachmentInfoForm;
  }

  private logInvalidFields(form: FormGroup): void {
    const invalidFields = Object.keys(form.controls)
      .filter((key) => form.get(key)?.invalid)
      .map((key) => {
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
    if (this.currentStep > 0) this.currentStep--;
  }

  onPhoneChange(): void {
    const phoneValue = this.basicInfoForm.get('phone')?.value;
    this.walletNo = phoneValue;
    this.basicInfoForm.patchValue({
      walletNo: phoneValue,
    });
  }

  loadDistricts(): void {
    this.addressService.getDistricts().subscribe({
      next: (response: any) => {
        if (Array.isArray(response?.data)) {
          this.districtOptions = response.data.map((district: District) => ({
            label: district.district,
            value: district.district,
          }));
        } else {
          console.error('Received districts data is not an array:', response);
          this.alertService.showWarningMessage(
            'Failed to load districts',
            'ERROR'
          );
        }
      },
      error: (error) => {
        console.error('Error fetching districts:', error);
        this.alertService.showWarningMessage(
          'Failed to load districts',
          'ERROR'
        );
      },
    });
  }

  onPresentDistrictChange(): void {
    const district = this.basicInfoForm.get('presentDistrict')?.value;
    if (!district?.label) return;

    this.addressService.getThanas(district.label).subscribe({
      next: (response: any) => {
        const thanas = response?.data?.data;
        if (Array.isArray(thanas)) {
          this.presentThanaOptions = thanas.map((thana) => ({
            label: thana.thana,
            value: thana.thana,
          }));
        }
      },
      error: (error) => {
        console.error('Error fetching thanas:', error);
        this.alertService.showWarningMessage('Failed to load thanas', 'ERROR');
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
          } else {
            console.error('Post offices data is not an array:', postOffices);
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
    console.log('Selected permanent district:', district);

    if (district) {
      this.addressService.getThanas(district.label).subscribe(
        (response: any) => {
          console.log('Received thanas response:', response);

          const thanas = response?.data?.data;

          if (Array.isArray(thanas)) {
            console.log('Received thanas:', thanas);

            this.permanentThanaOptions = thanas.map((thanaObj: any) => ({
              label: thanaObj.thana,
              value: thanaObj.thana,
            }));

            console.log(
              'Mapped thanas for permanent dropdown:',
              this.permanentThanaOptions
            );
          } else {
            console.error(
              'Received thanas data is not an array or is empty:',
              thanas
            );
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
    console.log('Selected permanent Thana:', thana);

    if (thana) {
      this.addressService.getPostOffices(thana).subscribe(
        (response: any) => {
          console.log('Received post office response:', response);
          const postOffices = response.data?.data;
          console.log('Post offices data:', postOffices);

          if (Array.isArray(postOffices)) {
            this.permanentPostOfficeOptions = postOffices.map(
              (postOffice: any) => ({
                label: postOffice.postOffice,
                value: postOffice.postCode,
              })
            );

            console.log(
              'Mapped post office options:',
              this.permanentPostOfficeOptions
            );
          } else {
            console.error('Post offices data is not an array:', postOffices);
          }
        },
        (error) => {
          console.error('Error fetching post offices:', error);
        }
      );
    }
  }

  fetchDropdownOptions(dropdownType: string): void {
    this.dropdownservice.getDropdownData(dropdownType).subscribe({
      next: (response: any) => {
        if (response?.data) {
          this.dropdownOptions[dropdownType] = response.data;
        }
      },
      error: (error) => {
        this.alertService.showWarningMessage(
          `Failed to load ${dropdownType.toLowerCase()} options`,
          'ERROR'
        );
      },
    });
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

          // Clear the file input
          // const fileUpload = this.getOriginalFieldName(fieldName);
          // if (fileUpload) {
          //   fileUpload.clear();
          // }

          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        if (this.isEditMode && this.originalData?.ekycData) {
          const originalField = `${fieldName.toLowerCase()}ImageData`;
          if (this.originalData.ekycData[originalField]) {
            this.imagePreview[fieldName] = this.getImageUrl(
              this.originalData.ekycData[originalField]
            );
            this.attachmentInfoForm
              .get(fieldName)
              ?.setValue(this.originalData.ekycData[originalField]);
          }
        }
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  private getOriginalFieldName(fieldName: string): string {
    switch (fieldName) {
      case 'nidFront':
        return 'nidFrontImageData';
      case 'nidBack':
        return 'nidBackImageData';
      case 'picture':
        return 'liveSelfieImageData';
      default:
        return '';
    }
  }

  isAttachmentsComplete(): boolean {
    const requiredAttachments = ['nidFront', 'nidBack', 'picture'];
    return requiredAttachments.every(
      (attachment) => this.attachmentInfoForm.get(attachment)?.value
    );
  }

  isFormValid(): boolean {
    return this.basicInfoForm.valid && this.isAttachmentsComplete();
  }

  private cleanObject(obj: any): any {
    return Object.fromEntries(
      Object.entries(obj)
        .filter(([_, value]) => value !== undefined && value !== '')
        .map(([key, value]) => [
          key,
          value === null
            ? null
            : typeof value === 'object'
            ? this.cleanObject(value)
            : value,
        ])
    );
  }

  private prepareRequestPayload(): any {
    const { basicInfo, attachmentInfo } = this.registrationForm.value;

    const currentFormData = {
      userType: UserType.CUSTOMER, // Customer type
      phoneNo: basicInfo.phone,
      basicInformation: this.cleanObject({
        fullName: basicInfo.fullName,
        occupation: basicInfo.occupation,
        // incomeSource: basicInfo.sourceOfIncome,
        presentDistrict: basicInfo.presentDistrict?.value,
        presentThana: basicInfo.presentThana,
        presentPostalCode: basicInfo.presentPostalcode?.value,
        presentAddress: basicInfo.presentaddress,
        permanentDistrict: basicInfo.permanentDistrict?.value,
        permanentThana: basicInfo.permanentThana,
        permanentPostalCode: basicInfo.permanentPostalcode?.value,
        permanentAddress: basicInfo.permanentaddress,
      }),
      userDetails: this.cleanObject({
        organizationName: null,
        businessName: null,
        typeOfBusiness: null,
        businessServiceChannel: null,
        businessDivision: null,
        businessDistrict: null,
        businessThana: null,
        businessAddress: null,
        businessArea: null,
        introducerWallet: null,
        introducerName: null,
        introducerPhone: null,
        introducerRelation: null,
        tradeLicenseNumber: null,
        tradeLicenseAuthority: null,
        tradeLicenseAttachment: null,
        taxIdNumber: null,
        tradeLicenseExpiryDate: null,
        distributorWalletNo: null,
        dsrWalletNo: null,
      }),
      ekycData: this.cleanObject({
        fullName: basicInfo.fullName,
        dob: moment(basicInfo.dob).format('YYYY-MM-DD'),
        nid: basicInfo.nid,
        gender: basicInfo.gender,
        presentAddress: basicInfo.presentaddress,
        permanentAddress: basicInfo.permanentaddress,
        presentDistrict: basicInfo.presentDistrict?.value,
        presentThana: basicInfo.presentThana,
        presentPostalCode: basicInfo.presentPostalcode?.value,
        permanentDistrict: basicInfo.permanentDistrict?.value,
        permanentThana: basicInfo.permanentThana,
        permanentPostalCode: basicInfo.permanentPostalcode?.value,
        nidFrontImageData: attachmentInfo.nidFront,
        nidBackImageData: attachmentInfo.nidBack,
        liveSelfieImageData: attachmentInfo.picture,
      }),
    };
    if (this.isEditMode && this.originalData) {
      return this.getChangedFieldsPayload(currentFormData);
    }
    return currentFormData;
  }

  private getChangedFieldsPayload(currentData: any): any {
    const payload: any = { phoneNo: currentData.phoneNo };

    // Compare basicInformation
    if (this.originalData.basicInformation) {
      payload.basicInformation = {};
      Object.keys(currentData.basicInformation).forEach((key) => {
        if (
          JSON.stringify(currentData.basicInformation[key]) !==
          JSON.stringify(this.originalData.basicInformation[key])
        ) {
          payload.basicInformation[key] = currentData.basicInformation[key];
        }
      });

      if (Object.keys(payload.basicInformation).length === 0) {
        delete payload.basicInformation;
      }
    }

    // Compare ekycData
    if (this.originalData.ekycData) {
      payload.ekycData = {};
      Object.keys(currentData.ekycData).forEach((key) => {
        // Skip image comparisons if they haven't changed (imagePreview matches original)
        if (key.endsWith('ImageData')) {
          const fieldName = key.replace('ImageData', '').toLowerCase();
          if (
            this.imagePreview[fieldName] !==
            this.getImageUrl(this.originalData.ekycData[key])
          ) {
            payload.ekycData[key] = currentData.ekycData[key];
          }
        } else if (
          JSON.stringify(currentData.ekycData[key]) !==
          JSON.stringify(this.originalData.ekycData[key])
        ) {
          payload.ekycData[key] = currentData.ekycData[key];
        }
      });

      if (Object.keys(payload.ekycData).length === 0) {
        delete payload.ekycData;
      }
    }

    return payload;
  }

  // onSubmit(): void {
  //   if (!this.registrationForm.valid) return;

  //   const requestPayload = this.prepareRequestPayload();
  //   this.customerService.onSubmit(requestPayload).subscribe({
  //     next: (res: any) => {
  //       if (res.responseCode.startsWith('S')) {
  //         this.alertService.showCommonAlertMessage(
  //           res.responseMessage,
  //           res.responseCode
  //         );
  //         this.router.navigate(['/admin/customers/all']);
  //       } else {
  //         this.alertService.showCommonAlertMessage(
  //           res.responseMessage,
  //           res.responseCode
  //         );
  //       }
  //     },
  //     error: (err: any) => {
  //       this.alertService.showCommonAlertMessage(
  //         err.error.responseMessage,
  //         err.error.responseCode
  //       );
  //     },
  //   });
  // }

  onSubmit(): void {
    if (!this.registrationForm.valid) return;

    const formData = this.prepareRequestPayload(); // Just gets the form data

    if (this.isEditMode) {
      this.customerService
        .updateCustomer(formData, this.basicInfoForm.value, this.originalData)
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
      // Create new customer (unchanged)
      this.customerService.onSubmit(formData).subscribe({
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
      this.router.navigate(['/admin/customers/all']);
    } else {
      this.alertService.showCommonAlertMessage(
        res.responseMessage,
        res.responseCode
      );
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

  get dobError(): string {
    return AgeValidatorService.getErrorMessage(this.basicInfoForm.get('dob'));
  }

  exportCustomerOnboardingTemplate() {
    this.customerService.exportCustomerOnboardingTemplate().subscribe({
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
    const fileName = 'Customer-Onboarding-Template';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }

  downloadBulk(res: any) {
    const fileName = 'Customer-Onboarding-Bulk-Upload-Result';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }

  // Add new method to handle bulk upload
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
    this.customerService.bulkCustomerOnboarding(formData).subscribe({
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
    this.customerService.downloadBulkResult(url, token).subscribe({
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
}
