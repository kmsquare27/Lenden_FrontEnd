import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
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
import { take } from 'rxjs/operators';
import { filter } from 'rxjs/operators';
import { UserType } from 'src/app/shared/common/common.constant';
import { FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import { CommonService } from 'src/app/shared/services/common.service';
import { AgeValidatorService } from 'src/app/shared/validators/age.validator';
import moment from 'moment';
import { DialogModule } from 'primeng/dialog';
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
export class MerchantRegistrationComponent implements OnInit {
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
    'Intoducer Information',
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
    private nidlengthvalidation: NidlengthvalidationService
  ) {}
  ngOnInit(): void {
    this.basicInfoForm = this.fb.group({
      userType: ['Merchant'],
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
    this.fetchDropdownOptions('SOURCE_OF_INCOME');
    this.fetchDropdownOptions('BusinessServiceChannel');
    this.fetchDropdownOptions('BUSINESS_TYPE');
    this.loadBankList();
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
        console.log('Received districts:', response);

        const districts = response.data;
        console.log('Districts data:', districts);

        if (Array.isArray(districts)) {
          this.districtOptions = districts.map((districtObj) => ({
            label: districtObj.district,
            value: districtObj.district,
          }));

          console.log('Mapped district options:', this.districtOptions);
        } else {
          console.error('Received data is not an array:', districts);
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
          console.log('Mapped division options:', this.divisionOptions);
        } else {
          console.error('Invalid response data:', response);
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
          console.log('Received thanas response:', response);

          const thanas = response?.data?.data;
          if (Array.isArray(thanas)) {
            console.log('Received thanas:', thanas);

            this.presentThanaOptions = thanas.map((thanaObj: any) => ({
              label: thanaObj.thana,
              value: thanaObj.thana,
            }));

            console.log(
              'Mapped thanas for dropdown:',
              this.presentThanaOptions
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
        console.error('Error loading bank branches:', error);
        this.alertService.showCommonAlertMessage(
          'Failed to load branches',
          'ERROR'
        );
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
  onBusinessDistrictChange() {
    const district = this.businessInfoForm.get('businessDistrict')?.value;
    console.log('Selected business district:', district);

    if (district) {
      this.addressService.getThanas(district.label).subscribe(
        (response: any) => {
          console.log('Received thanas response:', response);

          const thanas = response?.data?.data;
          if (Array.isArray(thanas)) {
            console.log('Received thanas:', thanas);

            this.businessThanaOptions = thanas.map((thanaObj: any) => ({
              label: thanaObj.thana,
              value: thanaObj.thana,
            }));

            console.log(
              'Mapped thanas for business dropdown:',
              this.businessThanaOptions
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
        console.error('Error loading bank list:', error);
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
      businessEmail: formValue.businessInfo.businessEmail || null,
      proposedBusinessArea: formValue.businessInfo.proposedBusinessArea || null,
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
    if (!this.registrationForm.valid) return;

    const requestPayload = this.prepareRequestPayload();
    this.merchantService.onSubmit(requestPayload).subscribe({
      next: (res: any) => {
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
      },
      error: (err: any) => {
        console.error('Error:', err);
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  // Add this helper method to check form validity
  private isFormValid(form: FormGroup): boolean {
    if (!form.valid) {
      Object.keys(form.controls).forEach((key) => {
        const control = form.get(key);
        if (control?.invalid) {
          console.log(`Invalid field ${key}:`, control.errors);
        }
      });
      return false;
    }
    return true;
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
    // You may need to adjust IMAGE_BASE_URL import if needed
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
}
