import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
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
import { CustomerService } from '../customer.service';
import { Router } from '@angular/router';
import { take } from 'rxjs/operators';
import { filter } from 'rxjs/operators';
import { UserType } from 'src/app/shared/common/common.constant';

interface DropdownOption {
  label: string;
  value: string;
}

interface District {
  district: string;
}

@Component({
  selector: 'app-customer-registration',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, NgClass, NgFor, UIComponentModule],
  templateUrl: './customer-registration.component.html',
  styleUrls: ['./customer-registration.component.scss'],
})
export class CustomerRegistrationComponent implements OnInit {
  // Form Groups
  basicInfoForm!: FormGroup;
  attachmentInfoForm!: FormGroup;
  registrationForm!: FormGroup;

  // Step Management
  currentStep = 0;
  readonly steps = ['Basic Information', 'Attachment'];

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
    SOURCE_OF_INCOME: [],
  };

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
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    this.loadInitialData();
  }

  private initializeForms(): void {
    this.basicInfoForm = this.fb.group({
      userType: [{ value: 'Customer', disabled: true }, Validators.required],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      walletNo: ['', Validators.required],
      fullName: ['', Validators.required],
      occupation: ['', Validators.required],
      gender: ['', Validators.required],
      sourceOfIncome: ['', Validators.required],
      nid: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]+$'),
          this.nidlengthvalidator.nidLengthValidator(),
        ],
      ],
      email: ['', [Validators.email]],
      dob: ['', Validators.required],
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

  nextStep(): void {
    const currentForm = this.getCurrentStepForm();
    if (currentForm.valid) {
      this.currentStep++;
    } else {
      currentForm.markAllAsTouched();
      this.logInvalidFields(currentForm);
      this.alertService.showWarningMessage(
        'Please fill the required fields',
        `Step ${this.currentStep + 1}: ${this.steps[this.currentStep]}`
      );
    }
  }

  private getCurrentStepForm(): FormGroup {
    return this.currentStep === 0
      ? this.basicInfoForm
      : this.attachmentInfoForm;
  }

  private logInvalidFields(form: FormGroup): void {
    Object.keys(form.controls)
      .filter((key) => form.get(key)?.invalid)
      .forEach((key) => console.log(`Field ${key} is invalid`));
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
    console.log('Selected Thana:', thana);

    if (thana) {
      this.addressService.getPostOffices(thana).subscribe(
        (response: any) => {
          console.log('Received post office response:', response);

          const postOffices = response.data?.data;
          console.log('Post offices data:', postOffices);

          if (Array.isArray(postOffices)) {
            this.presentPostOfficeOptions = postOffices.map(
              (postOffice: any) => ({
                label: postOffice.postOffice,
                value: postOffice.postCode,
              })
            );

            console.log(
              'Mapped post office options:',
              this.presentPostOfficeOptions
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
        console.error(`Error fetching ${dropdownType} options:`, error);
        this.alertService.showWarningMessage(
          `Failed to load ${dropdownType.toLowerCase()} options`,
          'ERROR'
        );
      },
    });
  }

  onAttachmentFileChange(event: any, fieldName: string): void {
    const file = event?.target?.files?.[0];
    if (!file) return;

    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];

    if (file.size > maxSize || !allowedTypes.includes(file.type)) {
      this.alertService.showCommonAlertMessage(
        'Invalid file type or size',
        'ERROR'
      );
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    this.fileService.public(formData).subscribe({
      next: (res: any) => {
        this.attachmentInfoForm.patchValue({ [fieldName]: res.body.data });
        this.alertService.showCommonAlertMessage(
          res.body.responseMessage,
          res.body.responseCode
        );
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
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

    return {
      userType: UserType.CUSTOMER, // Customer type
      phoneNo: basicInfo.phone,
      basicInformation: this.cleanObject({
        fullName: basicInfo.fullName,
        occupation: basicInfo.occupation,
        incomeSource: basicInfo.sourceOfIncome,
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
        dob: basicInfo.dob,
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
  }

  onSubmit(): void {
    if (!this.registrationForm.valid) return;

    const requestPayload = this.prepareRequestPayload();
    this.customerService.onSubmit(requestPayload).subscribe({
      next: (res: any) => {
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
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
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
}
