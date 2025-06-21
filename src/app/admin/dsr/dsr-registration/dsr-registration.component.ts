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
import { NidlengthvalidationService } from 'src/app/shared/services/nidlengthvalidation.service';
import { AgeValidatorService } from 'src/app/shared/validators/age.validator';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { DsrRegistrationService } from '../dsr-registration.service';
import { DialogModule } from 'primeng/dialog';
interface DropdownOption {
  label: string;
  value: string;
}

interface District {
  district: string;
}

@Component({
  selector: 'app-dsr-registration',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgIf,
    NgClass,
    NgFor,
    UIComponentModule,
    FileUploadModule,
    ImageModule,
    DialogModule
  ],
  templateUrl: './dsr-registration.component.html',
  styleUrls: ['./dsr-registration.component.scss'],
})
export class DSRRegistrationComponent implements OnInit {
  // Form Groups
  basicInfoForm!: FormGroup;
  introducerInfoForm!: FormGroup;
  attachmentInfoForm!: FormGroup;
  registrationForm!: FormGroup;

  // Step Management
  currentStep = 0;
  readonly steps = [
    'Basic Information',
    'Introducer Information',
    'Attachment',
  ];

  // Form Data
  walletNo = '';
  selectedDistributor: any;

  // Dropdown Options
  districtOptions: DropdownOption[] = [];
  presentThanaOptions: DropdownOption[] = [];
  permanentThanaOptions: DropdownOption[] = [];
  presentPostOfficeOptions: DropdownOption[] = [];
  permanentPostOfficeOptions: DropdownOption[] = [];
  distributorList: DropdownOption[] = [];
  dropdownOptions: any = {
    GENDER: [],
  };
  defaultCalendarDate = moment().subtract(18, 'years').toDate();

  imagePreview: { [key: string]: string } = {
    nidFront: '',
    nidBack: '',
    picture: '',
  };
  // Add ViewChildren to get references to p-fileUpload components
  @ViewChildren('nidFront, nidBack, picture')
  fileUploads!: QueryList<any>;

  showBulkUploadResult = false;
  bulkUploadResult: any = null;

  constructor(
    private fb: FormBuilder,
    private addressService: AddressServiceService,
    private alertService: AlertService,
    private fileService: FileService,
    private dsrRegistration: DsrRegistrationService,
    private nidlengthvalidation: NidlengthvalidationService,
    private router: Router,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    this.loadInitialData();
  }

  private initializeForms(): void {
    this.basicInfoForm = this.fb.group({
      userType: [{ value: 'DSR', disabled: true }, Validators.required],
      DistributorWalletNo: ['', Validators.required],
      fullName: ['', Validators.required],
      walletNo: ['', Validators.required],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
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
      dob: ['', [Validators.required, AgeValidatorService.validate(18)]],
      presentaddress: ['', Validators.required],
      presentPostalcode: ['', Validators.required],
      presentDistrict: ['', Validators.required],
      presentThana: ['', Validators.required],
      permanentaddress: ['', Validators.required],
      permanentPostalcode: ['', Validators.required],
      permanentDistrict: ['', Validators.required],
      permanentThana: ['', Validators.required],
    });

    this.introducerInfoForm = this.fb.group({
      introducerWallet: [''],
      introducerName: [''],
      introducerNID: [''],
      introducerPhone: ['', [Validators.pattern('^[0-9]{11}$')]],
      introducerRelation: [''],
    });

    this.attachmentInfoForm = this.fb.group({
      nidFront: [null, Validators.required],
      nidBack: [null, Validators.required],
      picture: [null, Validators.required],
      signature: ['', Validators.required],
    });

    this.registrationForm = this.fb.group({
      basicInfo: this.basicInfoForm,
      introducerInfo: this.introducerInfoForm,
      attachmentInfo: this.attachmentInfoForm,
    });
  }

  private loadInitialData(): void {
    this.loadDistricts();
    this.getDistributorList();
    this.fetchDropdownOptions('GENDER');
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
      : this.currentStep === 1
      ? this.introducerInfoForm
      : this.attachmentInfoForm;
  }

  previousStep(): void {
    if (this.currentStep > 0) this.currentStep--;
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
      default:
        return null;
    }
  }

  onPhoneChange(): void {
    const phoneValue = this.basicInfoForm.get('phone')?.value;
    this.walletNo = phoneValue;
    this.basicInfoForm.patchValue({ walletNo: phoneValue });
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
      error: (error) => console.error('Error fetching districts:', error),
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
      error: (error) => console.error('Error fetching thanas:', error),
    });
  }

  onPresentThanaChange(): void {
    const thana = this.basicInfoForm.get('presentThana')?.value;
    if (!thana) return;

    this.addressService.getPostOffices(thana).subscribe({
      next: (response: any) => {
        const postOffices = response.data?.data;
        if (Array.isArray(postOffices)) {
          this.presentPostOfficeOptions = postOffices.map((po) => ({
            label: po.postOffice,
            value: po.postCode,
          }));
        }
      },
      error: (error) => console.error('Error fetching post offices:', error),
    });
  }

  onPermanentDistrictChange(): void {
    const district = this.basicInfoForm.get('permanentDistrict')?.value;
    if (!district?.label) return;

    this.addressService.getThanas(district.label).subscribe({
      next: (response: any) => {
        const thanas = response?.data?.data;
        if (Array.isArray(thanas)) {
          this.permanentThanaOptions = thanas.map((thana) => ({
            label: thana.thana,
            value: thana.thana,
          }));
        }
      },
      error: (error) => console.error('Error fetching thanas:', error),
    });
  }

  onPermanentThanaChange(): void {
    const thana = this.basicInfoForm.get('permanentThana')?.value;
    if (!thana) return;

    this.addressService.getPostOffices(thana).subscribe({
      next: (response: any) => {
        const postOffices = response.data?.data;
        if (Array.isArray(postOffices)) {
          this.permanentPostOfficeOptions = postOffices.map((po) => ({
            label: po.postOffice,
            value: po.postCode,
          }));
        }
      },
      error: (error) => console.error('Error fetching post offices:', error),
    });
  }

  getDistributorList(): void {
    this.dsrRegistration.getDistributorList().subscribe({
      next: (response: any) => {
        if (response.responseCode === 'S100000') {
          this.distributorList = response.data.map((distributor: any) => ({
            label: `${distributor.walletNo} | ${distributor.fullName}`,
            value: distributor.walletNo,
            walletNo: distributor.walletNo,
            fullName: distributor.fullName,
          }));
        }
      },
      error: (error) => console.error('Error fetching DSR List:', error),
    });
  }

  fetchDropdownOptions(dropdownType: string): void {
    this.dsrRegistration.getDropdownData(dropdownType).subscribe({
      next: (response: any) => {
        if (response?.data) {
          this.dropdownOptions[dropdownType] = response.data;
        }
      },
      error: (error) =>
        console.error(`Error fetching ${dropdownType} options:`, error),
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

  onSubmit(): void {
    if (!this.registrationForm.valid) return;
    const requestPayload = this.prepareRequestPayload();
    this.dsrRegistration.onSubmit(requestPayload).subscribe({
      next: (res: any) => {
        if (res.responseCode.startsWith('S')) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
          this.router.navigate(['/admin/dsr/all']);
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

  private logInvalidFields(form: FormGroup): void {
    Object.keys(form.controls)
      .filter((key) => form.get(key)?.invalid)
      .forEach((key) => console.log(`Field ${key} is invalid`));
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
    const { basicInfo, introducerInfo, attachmentInfo } =
      this.registrationForm.value;
    return {
      userType: UserType.DSR,
      phoneNo: basicInfo.phone,
      basicInformation: this.cleanObject({
        incomeSource: null,
        occupation: null,
      }),
      userDetails: this.cleanObject({
        organizationName: null,
        businessName: null,
        typeOfBusiness: null,
        businessServiceChannel: 1,
        businessDivision: null,
        businessDistrict: null,
        businessThana: null,
        businessAddress: null,
        introducerWallet: introducerInfo.introducerWallet,
        introducerName: introducerInfo.introducerName,
        introducerPhone: introducerInfo.introducerPhone,
        introducerRelation: introducerInfo.introducerRelation,
        tradeLicenseNumber: null,
        tradeLicenseAuthority: null,
        tradeLicenseAttachment: null,
        taxIdNumber: null,
        tradeLicenseExpiryDate: null,
        distributorWalletNo: basicInfo.DistributorWalletNo?.value,
      }),
      ekycData: this.cleanObject({
        fullName: basicInfo.fullName,
        dob: moment(basicInfo.dob).format('YYYY-MM-DD'),
        nid: basicInfo.nid,
        fatherName: null,
        motherName: null,
        presentAddress: basicInfo.presentaddress,
        permanentAddress: basicInfo.permanentaddress,
        presentDistrict: basicInfo.presentDistrict?.value,
        presentThana: basicInfo.presentThana,
        presentPostalCode: basicInfo.presentPostalcode?.value,
        permanentDistrict: basicInfo.permanentDistrict?.value,
        permanentThana: basicInfo.permanentThana,
        permanentPostalCode: basicInfo.permanentPostalcode?.value,
        gender: basicInfo.gender,
        nidFrontImageData: attachmentInfo.nidFront,
        nidBackImageData: attachmentInfo.nidBack,
        liveSelfieImageData: attachmentInfo.picture,
        signatureImageData: attachmentInfo.signature,
      }),
    };
  }
  copyPresentToPermanent(event: any) {
    if (event.checked) {
      // First copy the address and district
      this.basicInfoForm.patchValue({
        permanentaddress: this.basicInfoForm.get('presentaddress')?.value,
        permanentDistrict: this.basicInfoForm.get('presentDistrict')?.value,
      });

      // Trigger district change manually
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
  exportDSROnboardingTemplate() {
    this.dsrRegistration.exportDSROnboardingTemplate().subscribe({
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
    const fileName = 'DSR-Onboarding-Template';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
  downloadBulk(res: any) {
    const fileName = 'DSR-Onboarding-Bulk-Upload-Result';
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
    this.dsrRegistration.bulkDSROnboarding(formData).subscribe({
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
    this.dsrRegistration.downloadBulkResult(url, token).subscribe({
      next: (res: any) => {
        this.downloadBulk(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      },
    });
  }
}
