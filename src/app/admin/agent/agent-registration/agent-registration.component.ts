import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AddressServiceService } from 'src/app/shared/services/address-service.service';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { AlertService } from 'src/app/shared/services/alert.service';
import { FileService } from 'src/app/core/services/file.service';
import { AgentRegistrationService } from '../agent-registration.service';
@Component({
  selector: 'app-agent-registration',
  standalone: true,
  imports: [NgIf, NgFor, ReactiveFormsModule, NgClass, UIComponentModule],
  templateUrl: './agent-registration.component.html',
  styleUrls: ['./agent-registration.component.scss'],
})
export class AgentRegistrationComponent {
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
  distributorList: any[] = [];
  selectedDistributor: any;
  dsrList: any[] = [];
  selectedDSR: any;

  dropdownOptions: any = {
    GENDER: [],
    OCCUPATION: [],
    SOURCE_OF_INCOME: [],
    BusinessServiceChannel: [],
    BUSINESS_TYPE: [],
  };

  bankList: { label: string; value: string }[] = [];
  branchList: { label: string; value: string }[] = [];

  constructor(
    private fb: FormBuilder,
    private addressService: AddressServiceService,
    private alertService: AlertService,
    private fileService: FileService,
    private agentRegistration: AgentRegistrationService
  ) {}

  ngOnInit(): void {
    this.basicInfoForm = this.fb.group({
      userType: [{ value: 'Agent', disabled: true }, Validators.required],
      DistributorWalletNo: ['', Validators.required],
      DSRWalletNo: ['', Validators.required],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      walletNo: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      fullName: ['', Validators.required],
      occupation: ['', Validators.required],
      gender: ['', Validators.required],
      sourceOfIncome: ['', Validators.required],
      nid: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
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

    this.businessInfoForm = this.fb.group({
      businessName: ['', Validators.required],
      businessType: ['', Validators.required],
      businessAddress: ['', Validators.required],
      BusinessServiceChanel: ['', Validators.required],
      businessDivision: ['', Validators.required],
      businessDistrict: ['', Validators.required],
      businessThana: ['', Validators.required],
    });

    this.bankInfoForm = this.fb.group({
      accountNumber: ['', Validators.required],
      accountName: ['', Validators.required],
      bankName: ['', Validators.required],
      branchName: ['', Validators.required],
    });
    this.introducerInfoForm = this.fb.group({
      introducerWallet: [''],
      introducerName: [''],
      introducerNID: [''],
      introducerPhone: [''],
      introducerRelation: [''],
    });

    this.licenseInfoForm = this.fb.group({
      tradeLicence: ['', Validators.required],
      tradeLicenseNumber: ['', Validators.required],
      tradeLicenseAuthority: ['', Validators.required],
      taxIdNumber: [''],
      DateofExpire: [''],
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
    this.loadDistricts();
    this.getDistributorList();
    this.getDSRList;
    this.loadDivisions();
    this.fetchDropdownOptions('GENDER');
    this.fetchDropdownOptions('OCCUPATION');
    this.fetchDropdownOptions('SOURCE_OF_INCOME');
    this.fetchDropdownOptions('BusinessServiceChannel');
    this.fetchDropdownOptions('BUSINESS_TYPE');
    this.loadBankList();
  }
  getDistributorList(): void {
    console.log('Fetching Distributor list...');
    this.agentRegistration.getDistributorList().subscribe(
      (response: any) => {
        if (response.responseCode === 'S100000') {
          this.distributorList = response.data.map((distributor: any) => ({
            label: distributor.walletNo,
            value: distributor.walletNo,
          }));
          console.log('Distributor List:', this.distributorList);
        } else {
          console.error(
            'Error fetching Distributor list:',
            response.responseMessage
          );
        }
      },
      (error: any) => {
        console.error('Error fetching Distributor list:', error);
      }
    );
  }
  getDSRList(): void {
    console.log('Fetching DSR list...');
    this.agentRegistration.getDSRList().subscribe(
      (response: any) => {
        if (response.responseCode === 'S100000') {
          this.dsrList = response.data.map((dsr: any) => ({
            label: dsr.walletNo,
            value: dsr.walletNo,
          }));
          console.log('DSR List:', this.dsrList);
        } else {
          console.error('Error fetching DSR list:', response.responseMessage);
        }
      },
      (error: any) => {
        console.error('Error fetching DSR list:', error);
      }
    );
  }
  nextStep(): void {
    this.currentStep++;
    // switch (this.currentStep) {
    //   case 0:
    //     if (this.basicInfoForm.valid) {
    //       this.currentStep++;
    //     } else {
    //       this.basicInfoForm.markAllAsTouched();
    //       this.logInvalidFields(this.basicInfoForm);
    //       this.alertService.showWarningMessage(
    //         'Please fill the required fields',
    //         'Step 1: Basic Information'
    //       );
    //     }
    //     break;
    //   case 1:
    //     if (this.businessInfoForm.valid) {
    //       this.currentStep++;
    //     } else {
    //       this.businessInfoForm.markAllAsTouched();
    //       this.logInvalidFields(this.businessInfoForm);
    //       this.alertService.showWarningMessage(
    //         'Please fill the required fields',
    //         'Step 2: Business Information'
    //       );
    //     }
    //     break;
    //   case 2:
    //     if (this.bankInfoForm.valid) {
    //       this.currentStep++;
    //     } else {
    //       this.bankInfoForm.markAllAsTouched();
    //       this.logInvalidFields(this.bankInfoForm);
    //       this.alertService.showWarningMessage(
    //         'Please fill the required fields',
    //         'Step 3: Bank Information'
    //       );
    //     }
    //     break;
    //   case 3:
    //     if (this.introducerInfoForm.valid) {
    //       this.currentStep++;
    //     } else {
    //       this.introducerInfoForm.markAllAsTouched();
    //       this.logInvalidFields(this.introducerInfoForm);
    //       this.alertService.showWarningMessage(
    //         'Please fill the required fields',
    //         'Step 4: Introducer Information'
    //       );
    //     }
    //     break;
    //   case 4:
    //     if (this.licenseInfoForm.valid) {
    //       this.currentStep++;
    //     } else {
    //       this.licenseInfoForm.markAllAsTouched();
    //       this.logInvalidFields(this.licenseInfoForm);
    //       this.alertService.showWarningMessage(
    //         'Please fill the required fields',
    //         'Step 5: License Information'
    //       );
    //     }
    //     break;
    //   case 5:
    //     if (this.attachmentInfoForm.valid) {
    //       this.currentStep++;
    //     } else {
    //       this.licenseInfoForm.markAllAsTouched();
    //       this.logInvalidFields(this.licenseInfoForm);
    //       this.alertService.showWarningMessage(
    //         'Please fill the required fields',
    //         'Step 5: License Information'
    //       );
    //     }
    // }
  }

  logInvalidFields(form: any): void {
    Object.keys(form.controls).forEach((controlName) => {
      const control = form.get(controlName);
      if (control?.invalid) {
        console.log(`Field ${controlName} is invalid`);
      }
    });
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
  onPresentDistrictChange() {
    const district = this.basicInfoForm.get('presentDistrict')?.value;
    console.log('Selected district:', district);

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
  onBankNameChange() {
    const bank = this.bankInfoForm.get('bankName')?.value;
    console.log('Selected bank:', bank);

    if (bank) {
      this.agentRegistration.getBranches(bank).subscribe(
        (response: any) => {
          console.log('Received branches response:', response);

          const branches = response?.data;
          if (Array.isArray(branches)) {
            console.log('Received branches:', branches);

            // Store branch names in branchList
            this.branchList = branches.map((branchObj: any) => ({
              label: branchObj.branchName,
              value: branchObj.branchName,
            }));

            console.log('Mapped branches for dropdown:', this.branchList);
          } else {
            console.error(
              'Received branches data is not an array or is empty:',
              branches
            );
          }
        },
        (error) => {
          console.error('Error fetching branches:', error);
        }
      );
    }
  }
  loadBankList(): void {
    this.agentRegistration.getBankList().subscribe(
      (response: any) => {
        if (response.responseCode === 'S100000') {
          this.bankList = response.data.map((bankObj: any) => ({
            label: bankObj.bankName,
            value: bankObj.bankName,
          }));

          console.log('Bank list loaded:', this.bankList);
        } else {
          console.error('Error: Failed to fetch bank list');
        }
      },
      (error) => {
        console.error('Error fetching bank list:', error);
      }
    );
  }
  fetchDropdownOptions(dropdownType: string): void {
    this.agentRegistration.getDropdownData(dropdownType).subscribe(
      (response: any) => {
        if (response?.data) {
          this.dropdownOptions[dropdownType] = response.data;
          console.log(
            `${dropdownType} options:`,
            this.dropdownOptions[dropdownType]
          );
        } else {
          console.error(`No data received for ${dropdownType}`);
        }
      },
      (error) => {
        console.error(`Error fetching options for ${dropdownType}:`, error);
      }
    );
  }
  onAttachmentFileChange(event: any, fieldName: string) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0]; // Get the first uploaded file

      // Validate file size or type if needed
      const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
      const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
      if (
        file.size > MAX_FILE_SIZE ||
        !ALLOWED_FILE_TYPES.includes(file.type)
      ) {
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
          this.attachmentInfoForm.patchValue({
            [fieldName]: res.body.data,
          });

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
  }
  prepareRequestPayload(): any {
    const formValue = this.registrationForm.value;

    const basicInformation = {
      firstName: formValue.basicInfo.firstName,
      lastName: formValue.basicInfo.lastname,
      email: formValue.basicInfo.email,
      presentDistrict: formValue.basicInfo.presentDistrict?.value,
      presentThana: formValue.basicInfo.presentThana?.value,
      presentArea: formValue.basicInfo.presentaddress,
      presentAddress: formValue.basicInfo.presentaddress,
      permanentDistrict: formValue.basicInfo.permanentDistrict?.value,
      permanentThana: formValue.basicInfo.permanentThana?.value,
      permanentArea: formValue.basicInfo.permanentaddress,
      dob: formValue.basicInfo.dob,
      phoneNo: formValue.basicInfo.phone,
      occupation: formValue.basicInfo.occupation || null,
    };

    const userDetails = {
      proprietorName: `${formValue.basicInfo.firstName} ${formValue.basicInfo.lastname}`,
      businessDivision: formValue.businessInfo.businessDivision,
      businessDistrict: formValue.businessInfo.businessDistrict?.value,
      businessThana: formValue.businessInfo.businessThana?.value,
      businessArea: formValue.businessInfo.businessArea,
      businessAddress: formValue.businessInfo.businessAddress,
      proposedBusinessArea: formValue.businessInfo.proposedBusinessArea,
      proposedBusinessRegion: formValue.businessInfo.proposedBusinessRegion,
      proposedBusinessTerritory:
        formValue.businessInfo.proposedBusinessTerritory,
      bankName: formValue.bankInfo.bankName,
      branchName: formValue.bankInfo.branchName,
      bankAccountNo: formValue.bankInfo.accountNumber,
      introducerWallet: formValue.introducerInfo.introducerWallet,
      introducerName: formValue.introducerInfo.introducerName,
      introducerId: formValue.introducerInfo.introducerId,
      introducerPhone: formValue.introducerInfo.introducerPhone,
      introducerRelation: formValue.introducerInfo.introducerRelation,
      tradeLicenseNumber: formValue.licenseInfo.tradeLicenseNumber,
      tradeLicenseAuthority: formValue.licenseInfo.tradeLicenseAuthority,
      taxIdNumber: formValue.licenseInfo.taxIdNumber,
      distributorWalletNo: formValue.selectedDistributor?.value,
      dsrWalletNo: formValue.basicInfo.DSRWalletNo,

      // nidFront: formValue.attachmentInfo.nidFront,
      // nidBack: formValue.attachmentInfo.nidBack,
      // picture: formValue.attachmentInfo.picture,
    };

    return {
      userType: 3,
      basicInformation: this.cleanObject(basicInformation),
      userDetails: this.cleanObject(userDetails),
    };
  }
  cleanObject(obj: any): any {
    return Object.fromEntries(
      Object.entries(obj).filter(
        ([_, value]) => value !== undefined && value !== null
      )
    );
  }
  onSubmit(): void {
    console.log('submitbutton click');

    const requestPayload = this.prepareRequestPayload();

    const remarksDetails = 'New Agent has been created';
    const displayData = JSON.stringify(requestPayload);
    console.log(typeof this.registrationForm.valid);

    if (this.registrationForm.valid) {
      console.log('Form is valid, entering the condition...');
      this.agentRegistration
        .onSubmit(requestPayload, displayData, remarksDetails)
        .subscribe({
          next: (res: any) => {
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
  }
}
