import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnDestroy, OnInit, QueryList, ViewChildren } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import saveAs from 'file-saver';
import moment from 'moment';
import { DialogModule } from 'primeng/dialog';
import { FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import { lastValueFrom, merge, Subject, forkJoin, of } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  filter,
  take,
  takeUntil,
  tap,
  catchError,
} from 'rxjs/operators';
import { FileService } from 'src/app/core/services/file.service';
import {
  removeNullAndUndefined,
  UserType,
} from 'src/app/shared/common/common.constant';
import { AddressServiceService } from 'src/app/shared/services/address-service.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DropDownServiceService } from 'src/app/shared/services/drop-down-service.service';
import { NidlengthvalidationService } from 'src/app/shared/services/nidlengthvalidation.service';
import { AgeValidatorService } from 'src/app/shared/validators/age.validator';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { CustomerDetailsService } from '../customer-details/customer-details.service';
import { CustomerService } from '../customer.service';
// import { CategoryService } from '../../config-setup/category/category.service';
// import { TypeService } from '../../config-setup/type/type.service';
// import { SubTypeService } from '../../config-setup/subtype/subtype.service';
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
    styleUrls: ['./customer-registration.component.scss']
})
export class CustomerRegistrationComponent implements OnInit, OnDestroy {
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

  // Category, Type, SubType dropdown options
  categoryOptions: any[] = [];
  typeOptions: any[] = [];
  subTypeOptions: any[] = [];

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

  hasChanges: boolean = false;
  formChangesSubscription: any;
  initialFormValues: any = null;

  $unsubscribe = new Subject<boolean>();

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
    private customerDetails: CustomerDetailsService,
    // private categoryService: CategoryService,
    // private typeService: TypeService,
    // private subTypeService: SubTypeService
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

  ngOnDestroy(): void {
    this.$unsubscribe.next(true);
    this.$unsubscribe.complete();

    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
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
      // category: ['', Validators.required],
      // type: ['', Validators.required],
      // subType: ['', Validators.required],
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
    // Load all initial data in parallel using forkJoin
    this.loadAllDataParallel();
  }

  private loadAllDataParallel(): void {
    const dataRequests = {
      districts: this.addressService.getDistricts().pipe(
        catchError((error) => {
          console.error('Failed to load districts:', error);
          return of({ data: [] }); // Return empty array on error
        })
      ),
      // categories: this.categoryService.list().pipe(
      //   catchError((error) => {
      //     console.error('Failed to load categories:', error);
      //     return of({ body: { data: [] } }); // Return empty array on error
      //   })
      // ),
      // types: this.typeService.list().pipe(
      //   catchError((error) => {
      //     console.error('Failed to load types:', error);
      //     return of({ body: { data: [] } }); // Return empty array on error
      //   })
      // ),
      // subTypes: this.subTypeService.list().pipe(
      //   catchError((error) => {
      //     console.error('Failed to load sub types:', error);
      //     return of({ body: { data: [] } }); // Return empty array on error
      //   })
      // ),
      ...Object.keys(this.dropdownOptions).reduce((acc, type) => {
        acc[type] = this.dropdownservice.getDropdownData(type).pipe(
          catchError((error) => {
            console.error(`Failed to load ${type}:`, error);
            return of({ data: [] }); // Return empty array on error
          })
        );
        return acc;
      }, {} as any)
    };

    forkJoin(dataRequests)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (results: any) => {
          // Process districts
          if (Array.isArray(results.districts?.data)) {
            this.districtOptions = results.districts.data.map((district: District) => ({
              label: district.district,
              value: district.district,
            }));
          } else {
            console.warn('Districts data format is not as expected:', results.districts);
            this.districtOptions = [];
          }

          // // Process categories
          // if (results.categories?.data) {
          //   this.categoryOptions = results.categories.data.map((category: any) => ({
          //     label: category.categoryName,
          //     value: category.categoryCode,
          //     ...category
          //   }));
          // }

          // // Process types
          // if (results.types?.data) {
          //   this.typeOptions = results.types.data.map((type: any) => ({
          //     label: type.typeName,
          //     value: type.typeCode,
          //     ...type
          //   }));
          // }

          // // Process sub types
          // if (results.subTypes?.data) {
          //   this.subTypeOptions = results.subTypes.data.map((subType: any) => ({
          //     label: subType.subtypeName,
          //     value: subType.subtypeCode,
          //     ...subType
          //   }));
          // }

          // Process other dropdown options (GENDER, OCCUPATION, etc.)
          Object.keys(this.dropdownOptions).forEach((type) => {
            if (results[type]?.data) {
              this.dropdownOptions[type] = results[type].data;
            }
          });
        },
        error: (error) => {
          console.error('Error loading initial data:', error);
          // this.alertService.showWarningMessage(
          //   'Some initial data failed to load',
          //   'ERROR'
          // );
        }
      });
  }

  private loadCustomerData(mobile: string): void {
    this.customerDetails.getCustomerDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === 'S100000') {
          this.originalData = removeNullAndUndefined(res.body.data);
          this.populateFormWithCustomerData(this.originalData).then(() => {
            // Make fields read-only in edit mode
            this.makeFieldsReadOnlyInEditMode();
            // Start tracking changes only after form population is complete
            this.trackFormChanges();
          });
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

  private makeFieldsReadOnlyInEditMode(): void {
    if (this.isEditMode) {
      if (this.originalData.ekycData.userLevel === 5) {
        this.basicInfoForm.get('phone')?.enable({emitEvent: false});
        this.basicInfoForm.get('nid')?.enable({emitEvent: false});
        this.basicInfoForm.get('dob')?.enable({emitEvent: false});
        this.basicInfoForm
          .get('phone')
          ?.valueChanges
          .pipe(takeUntil(this.$unsubscribe))
          .subscribe((phoneValue) => {
            if (phoneValue) {
              this.walletNo = phoneValue;
              this.basicInfoForm.patchValue(
                {
                  walletNo: phoneValue,
                },
                { emitEvent: false }
              );
            }
          });
      } else {
        this.basicInfoForm.get('phone')?.disable();
        this.basicInfoForm.get('nid')?.disable();
        this.basicInfoForm.get('dob')?.disable();
      }
    }
  }
  private async populateFormWithCustomerData(customerData: any): Promise<void> {
    const genderOption = this.dropdownOptions.GENDER.find(
      (opt: DropdownOption) => opt.value === customerData.ekycData?.gender
    );
    const occupationOption = this.dropdownOptions.OCCUPATION.find(
      (opt: DropdownOption) =>
        opt.value === customerData.basicInformation?.occupation
    );

    this.basicInfoForm.patchValue({
      userType: UserType.CUSTOMER,
      phone: customerData.phoneNo,
      walletNo: customerData.phoneNo,
      fullName: customerData.ekycData?.fullName || '',
      occupation: occupationOption ? occupationOption.key : '',
      gender: genderOption ? genderOption.key : '',
      nid: customerData.ekycData?.nid || '',
      email: customerData.basicInformation?.email || '',
      dob: customerData.ekycData?.dob
        ? new Date(customerData.ekycData.dob)
        : null,
      presentaddress: customerData.ekycData?.presentAddress || '',
      permanentaddress: customerData.ekycData?.permanentAddress || '',
    });

    if (customerData.ekycData?.presentDistrict) {
      const presentDistrictValue = {
        label: customerData.ekycData.presentDistrict,
        value: customerData.ekycData.presentDistrict,
      };

      this.basicInfoForm.patchValue({
        presentDistrict: presentDistrictValue,
      });

      await this.loadThanas('present', presentDistrictValue.value);

      if (customerData.ekycData?.presentThana) {
        this.basicInfoForm.patchValue({
          presentThana: customerData.ekycData.presentThana,
        });

        await this.loadPostOffices(
          'present',
          customerData.ekycData.presentThana
        );

        if (customerData.ekycData?.presentPostalCode) {
          const matchingPostalOption = this.presentPostOfficeOptions.find(
            (option) => option.value === customerData.ekycData.presentPostalCode
          );
          this.basicInfoForm.patchValue({
            presentPostalcode: matchingPostalOption
              ? matchingPostalOption
              : {
                  label: customerData.ekycData.presentPostalCode,
                  value: customerData.ekycData.presentPostalCode,
                },
          });
        }
      }
    }

    if (customerData.ekycData?.permanentDistrict) {
      const permanentDistrictValue = {
        label: customerData.ekycData.permanentDistrict,
        value: customerData.ekycData.permanentDistrict,
      };

      this.basicInfoForm.patchValue({
        permanentDistrict: permanentDistrictValue,
      });

      await this.loadThanas('permanent', permanentDistrictValue.value);

      if (customerData.ekycData?.permanentThana) {
        this.basicInfoForm.patchValue({
          permanentThana: customerData.ekycData.permanentThana,
        });

        await this.loadPostOffices(
          'permanent',
          customerData.ekycData.permanentThana
        );

        if (customerData.ekycData?.permanentPostalCode) {
          const matchingPostalOption = this.permanentPostOfficeOptions.find(
            (option) =>
              option.value === customerData.ekycData.permanentPostalCode
          );

          this.basicInfoForm.patchValue({
            permanentPostalcode: matchingPostalOption
              ? matchingPostalOption
              : {
                  label: customerData.ekycData.permanentPostalCode,
                  value: customerData.ekycData.permanentPostalCode,
                },
          });
        }
      }
    }

    this.attachmentInfoForm.patchValue({
      nidFront: customerData.ekycData?.nidFrontImageData || null,
      nidBack: customerData.ekycData?.nidBackImageData || null,
      picture: customerData.ekycData?.liveSelfieImageData || null,
    });

    if (customerData.ekycData?.nidFrontImageData) {
      this.imagePreview['nidFront'] = this.getImageUrl(
        customerData.ekycData.nidFrontImageData
      );
    }

    if (customerData.ekycData?.nidBackImageData) {
      this.imagePreview['nidBack'] = this.getImageUrl(
        customerData.ekycData.nidBackImageData
      );
    }

    if (customerData.ekycData?.liveSelfieImageData) {
      this.imagePreview['picture'] = this.getImageUrl(
        customerData.ekycData.liveSelfieImageData
      );
    }

    // Set initial form values after all fields are populated
    this.initialFormValues = {
      basicInfo: this.basicInfoForm.getRawValue(),
      attachmentInfo: this.attachmentInfoForm.getRawValue(),
    };

    // Mark form as pristine after population
    this.registrationForm.markAsPristine();
    this.registrationForm.markAsUntouched();
    this.basicInfoForm.markAsPristine();
    this.basicInfoForm.markAsUntouched();
    this.attachmentInfoForm.markAsPristine();
    this.attachmentInfoForm.markAsUntouched();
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
            this.presentThanaOptions = options;
          } else {
            this.permanentThanaOptions = options;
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
            this.presentPostOfficeOptions = options;
          } else {
            this.permanentPostOfficeOptions = options;
          }
        })
      )
    );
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
    if (!this.isEditMode) {
      const phoneValue = this.basicInfoForm.get('phone')?.value;
      this.walletNo = phoneValue;
      this.basicInfoForm.patchValue({
        walletNo: phoneValue,
      });
    } else if (this.originalData.ekycData.userLevel === 5) {
      const phoneValue = this.basicInfoForm.get('phone')?.value;
      this.walletNo = phoneValue;
      this.basicInfoForm.patchValue({
        walletNo: phoneValue,
      });
    }
  }



  onPresentDistrictChange(): void {
    const district = this.basicInfoForm.get('presentDistrict')?.value;
    if (!district?.label) return;

    this.loadThanas('present', district.label);
  }

  onPresentThanaChange(): void {
    const thana = this.basicInfoForm.get('presentThana')?.value;
    if (!thana) return;

    this.loadPostOffices('present', thana);
  }

  onPermanentDistrictChange(): void {
    const district = this.basicInfoForm.get('permanentDistrict')?.value;
    if (!district?.label) return;

    this.loadThanas('permanent', district.label);
  }

  onPermanentThanaChange(): void {
    const thana = this.basicInfoForm.get('permanentThana')?.value;
    if (!thana) return;

    this.loadPostOffices('permanent', thana);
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
          // Extract file id robustly (string or object)
          const fileId =
            typeof res.body.data === 'string'
              ? res.body.data
              : res.body.data?.fileId || res.body.data?.id || '';

          this.attachmentInfoForm.get(fieldName)?.setValue(fileId);
          this.attachmentInfoForm.get(fieldName)?.markAsTouched();
          this.imagePreview[fieldName] = this.getImageUrl(fileId);
          this.attachmentInfoForm.markAsDirty();
          this.registrationForm.markAsDirty();

          // Clear the file input
          const fileUpload = this.getFileUploadComponent(fieldName);
          if (fileUpload) {
            fileUpload.clear();
          }

          // Trigger change detection after successful upload
          this.triggerChangeDetection();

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

  isAttachmentsComplete(): boolean {
    const requiredAttachments = ['nidFront', 'nidBack', 'picture'];
    return requiredAttachments.every(
      (attachment) => this.attachmentInfoForm.get(attachment)?.value
    );
  }

  isFormValid(): boolean {
    if (this.isEditMode) {
      // In edit mode, we need to check if the form is valid considering disabled controls
      const disabledControls: { [key: string]: boolean } = {};

      // Store which controls were disabled
      Object.keys(this.basicInfoForm.controls).forEach((key) => {
        const control = this.basicInfoForm.get(key);
        if (control?.disabled) {
          disabledControls[key] = true;
          control.enable();
        }
      });

      const isValid = this.basicInfoForm.valid && this.isAttachmentsComplete();

      // Re-disable the controls that were disabled
      Object.keys(disabledControls).forEach((key) => {
        const control = this.basicInfoForm.get(key);
        if (control) {
          control.disable();
        }
      });

      return isValid && this.hasChanges;
    } else {
      const isValid = this.basicInfoForm.valid && this.isAttachmentsComplete();
      return isValid;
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
    return currentFormData;
  }

  onSubmit(): void {
    if (!this.registrationForm.valid) return;

    // Force change detection check before submission
    this.checkForChanges();

    const formData = this.prepareRequestPayload();

    if (this.isEditMode) {
      if (!this.hasChanges) {
        this.alertService.showAlertMessage('No changes detected', 'WARNING');
        return;
      }
      if (this.originalData.ekycData.userLevel === 5) {
        this.customerService
          .checkUpdateValidation({
            phoneNo: this.originalData.phoneNo,
            newUserIdentity: this.basicInfoForm.get('phone')?.value,
            nid: this.basicInfoForm.get('nid')?.value,
          })
          .subscribe({
            next: (res: any) => {
              if (res.body.responseCode === 'S100000') {
                const changedFields = removeNullAndUndefined(
                  this.getChangedFields(this.originalData, formData)
                );
                this.customerService
                  .updateCustomer(changedFields, this.originalData)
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
      } else {
        const changedFields = removeNullAndUndefined(
          this.getChangedFields(this.originalData, formData)
        );
        this.customerService
          .updateCustomer(changedFields, this.originalData)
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
      }

      // Only send changed fields in edit mode
      // const changedFields = removeNullAndUndefined(
      //   this.getChangedFields(this.originalData, formData)
      // );
      // this.customerService
      //   .updateCustomer(changedFields, this.originalData)
      //   .subscribe({
      //     next: (res: any) => {
      //       this.handleSubmitResponse(res);
      //     },
      //     error: (err: any) => {
      //       this.alertService.showCommonAlertMessage(
      //         err.error.responseMessage,
      //         err.error.responseCode
      //       );
      //     },
      //   });
    } else {
      this.customerService.onSubmit(formData).subscribe({
        next: (res: any) => {
          this.alertService.showSuccessMessage(
            res?.responseMessage,
            res?.responseCode
          );
          this.router.navigate(['/admin/customers/all']);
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
      this.alertService.showSuccessMessage(
        responseBody.responseMessage,
        responseBody.responseCode
      );
      this.router.navigate(['/admin/customers/all']);
    } else {
      this.alertService.showCommonAlertMessage(
        responseBody.responseMessage,
        responseBody.responseCode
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

  private triggerChangeDetection(): void {
    this.checkForChanges();
  }

  public resetFormToOriginalState(): void {
    if (this.initialFormValues) {
      this.basicInfoForm.patchValue(this.initialFormValues.basicInfo);
      this.attachmentInfoForm.patchValue(this.initialFormValues.attachmentInfo);

      // Reset form states
      this.registrationForm.markAsPristine();
      this.registrationForm.markAsUntouched();
      this.basicInfoForm.markAsPristine();
      this.basicInfoForm.markAsUntouched();
      this.attachmentInfoForm.markAsPristine();
      this.attachmentInfoForm.markAsUntouched();

      this.hasChanges = false;
    }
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

  private trackFormChanges(): void {
    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
    }

    if (this.initialFormValues) {
      this.formChangesSubscription = merge(
        this.basicInfoForm.valueChanges,
        this.attachmentInfoForm.valueChanges
      )
        .pipe(debounceTime(300), distinctUntilChanged())
        .subscribe(() => {
          this.checkForChanges();
        });
    } else {
    }
  }

  private checkForChanges(): void {
    if (!this.isEditMode || !this.originalData || !this.initialFormValues) {
      this.hasChanges = true;
      return;
    }

    const currentFormData = {
      basicInfo: this.basicInfoForm.getRawValue(),
      attachmentInfo: this.attachmentInfoForm.getRawValue(),
    };

    // Compare currentFormData to this.initialFormValues
    this.hasChanges =
      JSON.stringify(currentFormData) !==
      JSON.stringify(this.initialFormValues);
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
        return value.value;
      }
      return value;
    }

    function normalizeDate(value: any): string {
      if (!value) return '';
      const date = new Date(value);
      return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
    }

    // Use initialFormValues for comparison
    const initialBasicInfo = this.initialFormValues?.basicInfo || {};
    const initialAttachmentInfo = this.initialFormValues?.attachmentInfo || {};
    const currentFormValues = this.basicInfoForm.getRawValue();
    const currentAttachmentValues = this.attachmentInfoForm.getRawValue();

    if (!this.initialFormValues) {
      return changes;
    }

    const basicInfoChanges: any = {};
    const ekycDataChanges: any = {};

    const currentFullName = normalizeValue(currentFormValues.fullName);
    const initialFullName = normalizeValue(initialBasicInfo.fullName);

    if (currentFullName !== initialFullName) {
      ekycDataChanges.fullName = currentData.ekycData.fullName;
    }

    const addressFields = [
      'presentaddress',
      'presentDistrict',
      'presentThana',
      'presentPostalcode',
      'permanentaddress',
      'permanentDistrict',
      'permanentThana',
      'permanentPostalcode',
    ];

    // Helper function to check if a field has changed
    const hasFieldChanged = (
      formKey: string,
      originalValue: any,
      currentValue: any
    ): boolean => {
      const normalizedOriginal = normalizeValue(originalValue);
      const normalizedCurrent = normalizeValue(currentValue);
      if (formKey === 'dob') {
        return (
          normalizeDate(normalizedOriginal) !== normalizeDate(normalizedCurrent)
        );
      }
      return normalizedOriginal !== normalizedCurrent;
    };

    const fieldsToCheck = [
      { formKey: 'occupation', basicKey: 'occupation', ekycKey: null },
      {
        formKey: 'presentaddress',
        basicKey: 'presentAddress',
        ekycKey: 'presentAddress',
      },
      {
        formKey: 'presentDistrict',
        basicKey: 'presentDistrict',
        ekycKey: 'presentDistrict',
      },
      {
        formKey: 'presentThana',
        basicKey: 'presentThana',
        ekycKey: 'presentThana',
      },
      {
        formKey: 'presentPostalcode',
        basicKey: 'presentPostalCode',
        ekycKey: 'presentPostalCode',
      },
      {
        formKey: 'permanentaddress',
        basicKey: 'permanentAddress',
        ekycKey: 'permanentAddress',
      },
      {
        formKey: 'permanentDistrict',
        basicKey: 'permanentDistrict',
        ekycKey: 'permanentDistrict',
      },
      {
        formKey: 'permanentThana',
        basicKey: 'permanentThana',
        ekycKey: 'permanentThana',
      },
      {
        formKey: 'permanentPostalcode',
        basicKey: 'permanentPostalCode',
        ekycKey: 'permanentPostalCode',
      },
      { formKey: 'gender', basicKey: null, ekycKey: 'gender' },
    ];

    // Add read-only fields only if not in edit mode
    if (!this.isEditMode) {
      fieldsToCheck.push(
        { formKey: 'nid', basicKey: null, ekycKey: 'nid' },
        { formKey: 'dob', basicKey: null, ekycKey: 'dob' }
      );
    }

    fieldsToCheck.forEach(({ formKey, basicKey, ekycKey }) => {
      const currentValue = currentFormValues[formKey];
      const initialValue = initialBasicInfo[formKey];

      if (
        normalizeValue(currentValue) === '' &&
        normalizeValue(initialValue) === ''
      )
        return;

      if (addressFields.includes(formKey)) {
        if (ekycKey) {
          if (hasFieldChanged(formKey, initialValue, currentValue)) {
            ekycDataChanges[ekycKey] = currentData.ekycData[ekycKey];
          }
        }
      } else {
        // Check basicInformation
        if (basicKey) {
          if (hasFieldChanged(formKey, initialValue, currentValue)) {
            basicInfoChanges[basicKey] = currentData.basicInformation[basicKey];
          }
        }
        // Check ekycData
        if (ekycKey) {
          if (hasFieldChanged(formKey, initialValue, currentValue)) {
            if (formKey === 'gender') {
              const genderValue = normalizeValue(currentValue);
              ekycDataChanges[ekycKey] =
                genderValue === 'Male'
                  ? 'M'
                  : genderValue === 'Female'
                  ? 'F'
                  : genderValue;
            } else if (formKey === 'dob') {
              ekycDataChanges[ekycKey] = currentData.ekycData[ekycKey];
            } else {
              ekycDataChanges[ekycKey] = currentData.ekycData[ekycKey];
            }
          }
        }
      }
    });
    if (this.isEditMode && this.originalData?.ekycData?.userLevel === 5) {
      const cur = this.basicInfoForm.getRawValue();
      const init = this.initialFormValues?.basicInfo || {};

      // phoneNo (top-level)
      if (hasFieldChanged('phone', init.phone, cur.phone)) {
        changes.phoneNo = normalizeValue(cur.phone);
      }

      // nid (ekycData)
      if (hasFieldChanged('nid', init.nid, cur.nid)) {
        changes.ekycData = { ...(changes.ekycData || {}) };
        changes.ekycData.nid = normalizeValue(cur.nid);
      }

      // dob (ekycData) -> yyyy-mm-dd
      if (hasFieldChanged('dob', init.dob, cur.dob)) {
        changes.ekycData = { ...(changes.ekycData || {}) };
        changes.ekycData.dob = moment(cur.dob).format('YYYY-MM-DD');
      }
    }

    if (
      !this.isEditMode &&
      hasFieldChanged('phone', initialBasicInfo.phone, currentFormValues.phone)
    ) {
      changes.phoneNo = currentData.phoneNo;
    }

    const attachmentChanges: any = {};
    ['nidFront', 'nidBack', 'picture'].forEach((field) => {
      const initialValue = normalizeValue(initialAttachmentInfo[field]);
      const currentValue = normalizeValue(currentAttachmentValues[field]);

      if (initialValue !== currentValue) {
        const formField =
          field === 'picture' ? 'liveSelfieImageData' : `${field}ImageData`;
        attachmentChanges[formField] = currentData.ekycData[formField];
      }
    });

    // Also check if the attachment form is dirty (indicating changes)
    if (this.attachmentInfoForm.dirty) {
      Object.keys(currentAttachmentValues).forEach((field) => {
        const formField =
          field === 'picture' ? 'liveSelfieImageData' : `${field}ImageData`;

        const initialValue = normalizeValue(initialAttachmentInfo[field]);
        const currentValue = normalizeValue(currentAttachmentValues[field]);

        if (initialValue !== currentValue && currentValue) {
          attachmentChanges[formField] = currentValue;
        }
      });
    }

    // Include non-empty change objects
    if (Object.keys(basicInfoChanges).length > 0) {
      changes.basicInformation = basicInfoChanges;
    }
    if (
      Object.keys(ekycDataChanges).length > 0 ||
      Object.keys(attachmentChanges).length > 0
    ) {
      changes.ekycData = { ...ekycDataChanges, ...attachmentChanges };
    }

    return changes;
  }
}
