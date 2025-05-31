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
import { AgentRegistrationService } from '../agent-registration.service';
import { DialogModule } from 'primeng/dialog';
interface DropdownOption {
  label: string;
  value: string;
}

interface Branch {
  branchName: string;
  routingNumber: string;
}

@Component({
  selector: 'app-agent-registration',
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
  templateUrl: './agent-registration.component.html',
  styleUrls: ['./agent-registration.component.scss'],
})
export class AgentRegistrationComponent implements OnInit {
  // Form Groups
  basicInfoForm!: FormGroup;
  businessInfoForm!: FormGroup;
  // bankInfoForm!: FormGroup;
  introducerInfoForm!: FormGroup;
  nomineeInfoForm!: FormGroup;
  licenseInfoForm!: FormGroup;
  attachmentInfoForm!: FormGroup;
  registrationForm!: FormGroup;

  // Step Management
  currentStep = 0;
  readonly steps = [
    'Basic Information',
    'Business Information',
    'Introducer Information',
    'Nominee Information',
    'License Information',
    'Attachment',
  ];
  // Default Date for Calendar
  defaultCalendarDate = moment().subtract(18, 'years').toDate();
  walletNo = '';
  selectedDistributor: any;
  selectedDSR: any;

  // Dropdown Options
  districtOptions: DropdownOption[] = [];
  divisionOptions: DropdownOption[] = [];
  presentThanaOptions: DropdownOption[] = [];
  permanentThanaOptions: DropdownOption[] = [];
  presentPostOfficeOptions: DropdownOption[] = [];
  permanentPostOfficeOptions: DropdownOption[] = [];
  businessThanaOptions: DropdownOption[] = [];
  distributorList: DropdownOption[] = [];
  dsrList: DropdownOption[] = [];
  bankList: DropdownOption[] = [];
  branchList: Branch[] = [];
  dropdownOptions: any = {
    GENDER: [],
    OCCUPATION: [],
    SOURCE_OF_INCOME: [],
    BusinessServiceChannel: [],
    BUSINESS_TYPE: [],
  };

  BusinessDistrict: { label: string; value: string }[] = [];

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
  constructor(
    private fb: FormBuilder,
    private addressService: AddressServiceService,
    private alertService: AlertService,
    private fileService: FileService,
    private agentRegistration: AgentRegistrationService,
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
      userType: [{ value: 'Agent', disabled: true }, Validators.required],
      DistributorWalletNo: ['', Validators.required],
      DSRWalletNo: ['', [Validators.required]],
      fullName: ['', Validators.required],
      walletNo: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      phone: [
        '',
        [Validators.required, Validators.pattern('^01[2-9][0-9]{8}$')],
      ],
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
      occupation: ['', Validators.required],
      // sourceOfIncome: ['', Validators.required],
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

    // this.bankInfoForm = this.fb.group({
    //   accountNumber: ['', Validators.required],
    //   accountName: ['', Validators.required],
    //   bankName: ['', Validators.required],
    //   branchName: ['', Validators.required],
    //   routingNumber: ['', Validators.required],
    // });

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
      nomineeName: [''],
      nomineeNID: [
        '',
        [
          Validators.pattern('^[0-9]+$'),
          this.nidlengthvalidation.nidLengthValidator(),
        ],
      ],
      nomineePhone: ['', [Validators.pattern('^[0-9]{11}$')]],
      nomineeRelation: [''],
    });

    this.licenseInfoForm = this.fb.group({
      // tradeLicence: ['', Validators.required],
      tradeLicenseNumber: ['', Validators.required],
      tradeLicenseAuthority: ['', Validators.required],
      tradeLicenseExpiryDate: [null, Validators.required],
      taxIdNumber: [''],
    });

    this.attachmentInfoForm = this.fb.group({
      nidFront: [null, Validators.required],
      nidBack: [null, Validators.required],
      picture: [null, Validators.required],
      tradeLicense: [null, Validators.required],
      signature: ['', Validators.required],
    });

    this.registrationForm = this.fb.group({
      basicInfo: this.basicInfoForm,
      businessInfo: this.businessInfoForm,
      // bankInfo: this.bankInfoForm,
      introducerInfo: this.introducerInfoForm,
      nomineeInfo: this.nomineeInfoForm,
      licenseInfo: this.licenseInfoForm,
      attachmentInfo: this.attachmentInfoForm,
    });
  }

  private loadInitialData(): void {
    this.loadDistricts();
    this.getDistributorList();
    this.loadDivisions();
    this.fetchDropdownOptions('GENDER');
    this.fetchDropdownOptions('OCCUPATION');
    // this.fetchDropdownOptions('SOURCE_OF_INCOME');
    this.fetchDropdownOptions('BusinessServiceChannel');
    this.fetchDropdownOptions('BUSINESS_TYPE');
    this.loadBankList();
  }

  private getCurrentStepForm(): FormGroup {
    switch (this.currentStep) {
      case 0:
        return this.basicInfoForm;
      case 1:
        return this.businessInfoForm;
      // case 2:
      //   return this.bankInfoForm;
      case 2:
        return this.introducerInfoForm;
      case 3:
        return this.nomineeInfoForm;
      case 4:
        return this.licenseInfoForm;
      case 5:
        return this.attachmentInfoForm;
      default:
        throw new Error('Invalid step');
    }
  }

  nextStep(): void {
    switch (this.currentStep) {
      case 0:
        if (this.basicInfoForm.valid) {
          this.currentStep++;
        } else {
          this.basicInfoForm.markAllAsTouched();
          this.logInvalidFields(this.basicInfoForm);
        }
        break;
      case 1:
        if (this.businessInfoForm.valid) {
          this.currentStep++;
        } else {
          this.businessInfoForm.markAllAsTouched();
          this.logInvalidFields(this.businessInfoForm);
        }
        break;
      // case 2:
      //   if (this.bankInfoForm.valid) {
      //     this.currentStep++;
      //   } else {
      //     this.bankInfoForm.markAllAsTouched();
      //     this.logInvalidFields(this.bankInfoForm);
      //   }
      //   break;
      case 2:
        if (this.introducerInfoForm.valid) {
          this.currentStep++;
        } else {
          this.introducerInfoForm.markAllAsTouched();
          this.logInvalidFields(this.introducerInfoForm);
        }
        break;
      case 3:
        if (this.nomineeInfoForm.valid) {
          this.currentStep++;
        } else {
          this.nomineeInfoForm.markAllAsTouched();
          this.logInvalidFields(this.nomineeInfoForm);
        }
        break;
      case 4:
        if (this.licenseInfoForm.valid) {
          this.currentStep++;
        } else {
          this.licenseInfoForm.markAllAsTouched();
          this.logInvalidFields(this.licenseInfoForm);
        }
        break;
      case 5:
        if (this.attachmentInfoForm.valid) {
          this.currentStep++;
        } else {
          this.attachmentInfoForm.markAllAsTouched();
          this.logInvalidFields(this.attachmentInfoForm);
        }
        break;
    }
  }

  previousStep(): void {
    if (this.currentStep > 0) this.currentStep--;
  }

  onPhoneChange(): void {
    const phoneValue = this.basicInfoForm.get('phone')?.value;
    this.walletNo = phoneValue;
    this.basicInfoForm.patchValue({ walletNo: phoneValue });
  }

  private loadDistricts(): void {
    this.addressService.getDistricts().subscribe({
      next: (response: any) => {
        const districts = response?.data;
        if (Array.isArray(districts)) {
          this.districtOptions = districts.map((district) => ({
            label: district.district,
            value: district.district,
          }));
        }
      },
      error: (error) => {
        console.error('Error loading districts:', error);
        this.alertService.showCommonAlertMessage(
          'Failed to load districts',
          'ERROR'
        );
      },
    });
  }

  private loadDivisions(): void {
    this.addressService.getDivisions().subscribe({
      next: (response: any) => {
        const divisions = response?.data;
        if (Array.isArray(divisions)) {
          this.divisionOptions = divisions.map((division) => ({
            label: division.division,
            value: division.division,
          }));
        }
      },
      error: (error) => {
        console.error('Error loading divisions:', error);
        this.alertService.showCommonAlertMessage(
          'Failed to load divisions',
          'ERROR'
        );
      },
    });
  }

  private getDistributorList(): void {
    this.agentRegistration.getDistributorList().subscribe({
      next: (response: any) => {
        if (response.responseCode === 'S100000') {
          this.distributorList = response.data.map((distributor: any) => ({
            label: `${distributor.walletNo} | ${distributor.fullName}`,
            value: distributor.walletNo,
          }));
        }
      },
      error: (error) => {
        console.error('Error loading distributor list:', error);
        this.alertService.showCommonAlertMessage(
          'Failed to load distributors',
          'ERROR'
        );
      },
    });
  }
  onDistributorChange(event: any): void {
    const selectedWalletNo = event.value;
    if (selectedWalletNo) {
      this.getDSRList(selectedWalletNo);
    }
  }

  private getDSRList(distributorWalletNo: string): void {
    this.agentRegistration.getDSRList(distributorWalletNo).subscribe({
      next: (response: any) => {
        if (response.responseCode === 'S100000') {
          this.dsrList = response.data.map((dsr: any) => ({
            label: `${dsr.walletNo} - ${dsr.fullName}`,
            value: dsr.walletNo,
          }));
        }
      },
      error: (error) => {
        console.error('Error fetching DSR list:', error);
        this.alertService.showCommonAlertMessage(
          'Failed to load DSR list',
          'ERROR'
        );
      },
    });
  }

  private loadBankList(): void {
    this.agentRegistration.getBankList().subscribe({
      next: (response: any) => {
        if (response.responseCode === 'S100000') {
          this.bankList = response.data.map((bank: any) => ({
            label: bank.bankName,
            value: bank.bankName,
          }));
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
    this.agentRegistration.getDropdownData(dropdownType).subscribe({
      next: (response: any) => {
        if (response?.data) {
          this.dropdownOptions[dropdownType] = response.data;
        }
      },
      error: (error) =>
        console.error(`Error fetching ${dropdownType} options:`, error),
    });
  }

  // Address change handlers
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
        console.error('Error loading thanas:', error);
        this.alertService.showCommonAlertMessage(
          'Failed to load thanas',
          'ERROR'
        );
      },
    });
  }

  onBusinessDistrictChange(): void {
    const district = this.businessInfoForm.get('businessDistrict')?.value;
    if (!district?.label) return;

    this.addressService.getThanas(district.label).subscribe({
      next: (response: any) => {
        const thanas = response?.data?.data;
        if (Array.isArray(thanas)) {
          this.businessThanaOptions = thanas.map((thana) => ({
            label: thana.thana,
            value: thana.thana,
          }));
        }
      },
      error: (error) => {
        console.error('Error loading business thanas:', error);
        this.alertService.showCommonAlertMessage(
          'Failed to load business thanas',
          'ERROR'
        );
      },
    });
  }

  // onBankChange(): void {
  //   const bank = this.bankInfoForm.get('bankName')?.value;
  //   if (!bank) return;

  //   this.agentRegistration.getBranches(bank).subscribe({
  //     next: (response: any) => {
  //       console.log(response, 'branch--> response');
  //       const branches = response?.data;
  //       console.log(branches, 'branch--> branches');
  //       if (response.responseCode === 'S100000' && Array.isArray(branches)) {
  //         this.branchList = branches;
  //         console.log(this.branchList, 'branch--> this.branchList');
  //       }
  //     },
  //     error: (error) => {
  //       console.error('Error loading bank branches:', error);
  //       this.alertService.showCommonAlertMessage(
  //         'Failed to load bank branches',
  //         'ERROR'
  //       );
  //     },
  //   });
  // }

  // onBranchChange(event: any): void {
  //   if (event.value) {
  //     const selectedBranch = event.value;
  //     this.bankInfoForm.patchValue({
  //       routingNumber: selectedBranch.routingNumber,
  //     });
  //   }
  // }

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

  onSubmit(): void {
    if (!this.registrationForm.valid) return;
    const requestPayload = this.prepareRequestPayload();
    this.agentRegistration.onSubmit(requestPayload).subscribe({
      next: (res: any) => {
        if (res.responseCode.startsWith('S')) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
          this.router.navigate(['/admin/agent/all']);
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

  private prepareRequestPayload(): any {
    const {
      basicInfo,
      businessInfo,
      introducerInfo,
      nomineeInfo,
      licenseInfo,
      attachmentInfo,
    } = this.registrationForm.value;
    const licenseExpiryDate = licenseInfo.tradeLicenseExpiryDate;
    const formattedExpiryDate = licenseExpiryDate
      ? moment(licenseExpiryDate).format('YYYY-MM-DD')
      : null;

    return {
      userType: UserType.AGENT, // Agent type
      phoneNo: basicInfo.phone,
      basicInformation: this.cleanObject({
        fullName: basicInfo.fullName,
        email: basicInfo.email,
        occupation: basicInfo.occupation,
        // incomeSource: basicInfo.sourceOfIncome,
        presentDistrict: basicInfo.presentDistrict?.value,
        presentThana: basicInfo.presentThana?.value,
        presentPostalCode: basicInfo.presentPostalcode?.value,
        presentAddress: basicInfo.presentaddress,
        permanentDistrict: basicInfo.permanentDistrict?.value,
        permanentThana: basicInfo.permanentThana?.value,
        permanentPostalCode: basicInfo.permanentPostalcode?.value,
        permanentAddress: basicInfo.permanentaddress,
        nomineeName: nomineeInfo.nomineeName,
        nomineeNID: nomineeInfo.nomineeNID,
        nomineePhone: nomineeInfo.nomineePhone,
        nomineeRelation: nomineeInfo.nomineeRelation,
      }),
      userDetails: this.cleanObject({
        organizationName: businessInfo.businessName,
        businessName: businessInfo.businessName,
        typeOfBusiness: businessInfo.businessType,
        businessDivision: businessInfo.businessDivision?.value,
        businessDistrict: businessInfo.businessDistrict?.value,
        businessThana: businessInfo.businessThana?.value,
        businessAddress: businessInfo.businessAddress,
        businessArea: businessInfo.businessArea,
        introducerWallet: introducerInfo.introducerWallet,
        introducerName: introducerInfo.introducerName,
        introducerId: introducerInfo.introducerId,
        introducerPhone: introducerInfo.introducerPhone,
        introducerRelation: introducerInfo.introducerRelation,

        tradeLicenseNumber: licenseInfo.tradeLicenseNumber,
        tradeLicenseAuthority: licenseInfo.tradeLicenseAuthority,
        tradeLicenseExpiryDate: formattedExpiryDate,
        taxIdNumber: licenseInfo.taxIdNumber,
        distributorWalletNo: basicInfo.DistributorWalletNo,
        dsrWalletNo: basicInfo.DSRWalletNo,
        tradeLicenseAttachment: attachmentInfo.tradeLicense,
      }),
      ekycData: this.cleanObject({
        fullName: basicInfo.fullName,
        dob: moment(basicInfo.dob).format('YYYY-MM-DD'),
        nid: basicInfo.nid,
        gender: basicInfo.gender,
        presentAddress: basicInfo.presentaddress,
        permanentAddress: basicInfo.permanentaddress,
        presentDistrict: basicInfo.presentDistrict?.value,
        presentThana: basicInfo.presentThana?.value,
        presentPostalCode: basicInfo.presentPostalcode?.value,
        permanentDistrict: basicInfo.permanentDistrict?.value,
        permanentThana: basicInfo.permanentThana?.value,
        permanentPostalCode: basicInfo.permanentPostalcode?.value,
        nidFrontImageData: attachmentInfo.nidFront,
        nidBackImageData: attachmentInfo.nidBack,
        liveSelfieImageData: attachmentInfo.picture,
        signatureImageData: attachmentInfo.signature,
      }),
      // bankInformation: this.cleanObject({
      //   bankAccountNo: bankInfo.accountNumber,
      //   bankAccountName: bankInfo.accountName,
      //   bankName: bankInfo.bankName,
      //   bankBranchName: bankInfo.branchName.branchName || null,
      //   routingNumber: bankInfo.routingNumber,
      // }),
    };
  }

  // Present Address Methods
  onPresentThanaChange(): void {
    const thana = this.basicInfoForm.get('presentThana')?.value;
    if (!thana) return;

    this.addressService.getPostOffices(thana).subscribe({
      next: (response: any) => {
        const postOffices = response?.data?.data;
        if (Array.isArray(postOffices)) {
          this.presentPostOfficeOptions = postOffices.map((po) => ({
            label: po.postOffice,
            value: po.postCode,
          }));
        }
      },
      error: (error) => {
        console.error('Error loading post offices:', error);
        this.alertService.showCommonAlertMessage(
          'Failed to load post offices',
          'ERROR'
        );
      },
    });
  }

  // Permanent Address Methods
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
      error: (error) => {
        console.error('Error loading permanent thanas:', error);
        this.alertService.showCommonAlertMessage(
          'Failed to load permanent thanas',
          'ERROR'
        );
      },
    });
  }

  onPermanentThanaChange(): void {
    const thana = this.basicInfoForm.get('permanentThana')?.value;
    if (!thana) return;

    this.addressService.getPostOffices(thana).subscribe({
      next: (response: any) => {
        const postOffices = response?.data?.data;
        if (Array.isArray(postOffices)) {
          this.permanentPostOfficeOptions = postOffices.map((po) => ({
            label: po.postOffice,
            value: po.postCode,
          }));
        }
      },
      error: (error) => {
        console.error('Error loading permanent post offices:', error);
        this.alertService.showCommonAlertMessage(
          'Failed to load permanent post offices',
          'ERROR'
        );
      },
    });
  }

  // Bank Methods
  // onBankNameChange(): void {
  //   this.onBankChange();
  // }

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

  exportAgentOnboardingTemplate() {
    this.agentRegistration.exportAgentOnboardingTemplate().subscribe({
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
    const fileName = 'Agent-Onboarding-Template';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
  downloadBulk(res: any) {
    const fileName = 'Agent-Onboarding-Bulk-Upload-Result';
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
    this.agentRegistration.bulkAgentOnboarding(formData).subscribe({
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
    this.agentRegistration.downloadBulkResult(url, token).subscribe({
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
