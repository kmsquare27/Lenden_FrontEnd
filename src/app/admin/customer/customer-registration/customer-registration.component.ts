import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CustomerService } from 'src/app/admin/customer/customer.service';
import { FileService } from 'src/app/core/services/file.service';
import { AddressServiceService } from 'src/app/shared/services/address-service.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { DropDownServiceService } from 'src/app/shared/services/drop-down-service.service';

@Component({
  selector: 'app-customer-registration',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, NgClass, NgFor, UIComponentModule],
  templateUrl: './customer-registration.component.html',
  styleUrls: ['./customer-registration.component.scss'],
})
export class CustomerRegistrationComponent {
  basicInfoForm!: FormGroup;

  attachmentInfoForm!: FormGroup;

  registrationForm!: FormGroup;
  currentStep = 0;
  steps = ['Basic Information', 'Attachment'];
  walletNo: string = '';
  districtOptions: { label: string; value: string }[] = [];
  presentThanaOptions: { label: string; value: string }[] = [];
  permanentThanaOptions: { label: string; value: string }[] = [];
  presentPostOfficeOptions: { label: string; value: string }[] = [];
  permanentPostOfficeOptions: { label: string; value: string }[] = [];

  dropdownOptions: any = {
    GENDER: [],
    OCCUPATION: [],
    SOURCE_OF_INCOME: [],
  };
  constructor(
    private fb: FormBuilder,
    private addressService: AddressServiceService,
    private alertService: AlertService,
    private fileService: FileService,
    private customerService: CustomerService,
    private dropdownService: DropDownServiceService
  ) {}
  ngOnInit(): void {
    this.basicInfoForm = this.fb.group({
      userType: ['Customer'],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      walletNo: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      fullName: ['', Validators.required],
      occupation: ['', Validators.required],
      gender: ['', Validators.required],
      sourceOfIncome: ['', Validators.required],
      nid: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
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
      tradeLicense: [null, Validators.required],
      picture: [null, Validators.required],
    });

    this.registrationForm = this.fb.group({
      basicInfo: this.basicInfoForm,

      attachmentInfo: this.attachmentInfoForm,
    });
    this.loadDistricts();
    this.fetchDropdownOptions('GENDER');
    this.fetchDropdownOptions('OCCUPATION');
    this.fetchDropdownOptions('SOURCE_OF_INCOME');
  }
  markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
  nextStep(): void {
    switch (this.currentStep) {
      case 0:
        if (this.basicInfoForm.valid) {
          this.currentStep++;
        } else {
          this.basicInfoForm.markAllAsTouched();
          this.markFormGroupTouched(this.basicInfoForm);
          this.alertService.showCommonAlertMessage(
            'Please fill the required fields',
            'Step 1: Basic Information'
          );
        }
        break;
      case 1:
        if (this.attachmentInfoForm.valid) {
          this.currentStep++;
        } else {
          this.attachmentInfoForm.markAllAsTouched();
          this.alertService.showCommonAlertMessage(
            'Please fill the required fields',
            'Step 6: Attachment'
          );
          this.markFormGroupTouched(this.attachmentInfoForm);
        }
        break;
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
  fetchDropdownOptions(dropdownType: string): void {
    this.dropdownService.getDropdownData(dropdownType).subscribe(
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
      (error: any) => {
        // console.error(Error fetching options for ${dropdownType}:, error);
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
  cleanObject(obj: any): any {
    return Object.fromEntries(
      Object.entries(obj).filter(
        ([_, value]) => value !== undefined && value !== null
      )
    );
  }
  prepareRequestPayload(): any {
    const formValue = this.registrationForm.value;
    const basicInformation = {
      incomeSource: formValue.basicInfo.sourceOfIncome || null,
      occupation: formValue.basicInfo.occupation || null,
    };
    const attachmentInformation = {
      nidFront: formValue.attachmentInfo.nidFront || null,
      nidBack: formValue.attachmentInfo.nidBack || null,
      tradeLicense: formValue.attachmentInfo.tradeLicense || null,
      picture: formValue.attachmentInfo.picture || null,
    };
    return {
      userType: 1,
      phoneNo: formValue.basicInfo.phone,
      basicInformation: this.cleanObject(basicInformation),
      attachmentInformation: this.cleanObject(attachmentInformation),
    };
  }
  hasError(controlName: string, errorName: string): boolean {
    const control = this.registrationForm.get(controlName);
    return (control?.touched && control?.hasError(errorName)) || false;
  }
  onSubmit(): void {
    const requestPayload = this.prepareRequestPayload();
    if (this.registrationForm.valid) {
      this.customerService.onSubmit(requestPayload).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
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
