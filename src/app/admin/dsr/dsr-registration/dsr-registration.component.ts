import { NgClass, NgFor, NgIf } from '@angular/common';
import {
  Component,
  OnInit,
  OnDestroy,
  QueryList,
  ViewChildren,
  ChangeDetectorRef,
} from '@angular/core';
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
import { DsrDetailsService } from '../dsr-details/dsr-details.service';
import { ActivatedRoute } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { removeNullAndUndefined } from 'src/app/shared/common/common.constant';
import { environment } from 'src/environments/environment';
import { lastValueFrom, Observable, Subject, merge } from 'rxjs';
import { tap, debounceTime, distinctUntilChanged } from 'rxjs/operators';

interface DropdownOption {
  label: string;
  value: string;
}

interface District {
  district: string;
}

interface FileUploadEvent {
  target: {
    files: File[];
  } | null;
}

interface ApiResponse<T> {
  data: {
    data: T[];
  };
}

interface ThanaResponse extends ApiResponse<{ thana: string }> {}
interface PostOfficeResponse
  extends ApiResponse<{ postOffice: string; postCode: string }> {}

interface BulkUploadResponse {
  body: {
    responseCode: string;
    responseMessage: string;
    data: any;
  };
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
    DialogModule,
  ],
  templateUrl: './dsr-registration.component.html',
  styleUrls: ['./dsr-registration.component.scss'],
})
export class DSRRegistrationComponent implements OnInit, OnDestroy {
  // Form Groups
  basicInfoForm!: FormGroup;
  introducerInfoForm!: FormGroup;
  attachmentInfoForm!: FormGroup;
  registrationForm!: FormGroup;

  isEditMode = false;
  originalData: any = null;
  hasChanges = false;
  formChangesSubscription: any;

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
  @ViewChildren('nidFront, nidBack, picture, signature')
  fileUploads!: QueryList<any>;

  showBulkUploadResult = false;
  bulkUploadResult: any = null;
  initialFormValues: any = null;

  constructor(
    private fb: FormBuilder,
    private addressService: AddressServiceService,
    private alertService: AlertService,
    private fileService: FileService,
    private dsrRegistration: DsrRegistrationService,
    private nidlengthvalidation: NidlengthvalidationService,
    private router: Router,
    private commonService: CommonService,
    private activatedRoute: ActivatedRoute,
    private dsrDetailsService: DsrDetailsService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit(): Promise<void> {
    this.initializeForms();
    await this.loadInitialData();

    const mobile = this.activatedRoute.snapshot.params['mobile'];
    if (mobile) {
      this.isEditMode = true;
      await this.loadDsrData(mobile);
    }
  }

  private initializeForms(): void {
    this.basicInfoForm = this.fb.group({
      userType: [{ value: 'DSR', disabled: true }, Validators.required],
      DistributorWalletNo: ['', Validators.required],
      fullName: ['', Validators.required],
      walletNo: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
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

    this.introducerInfoForm = this.fb.group({
      introducerWallet: ['', [Validators.pattern('^[0-9]{11}$')]],
      introducerName: [''],
      introducerNID: [
        '',
        [
          Validators.pattern('^[0-9]+$'),
          this.nidlengthvalidation.nidLengthValidator(),
        ],
      ],
      introducerPhone: ['', [Validators.pattern('^[0-9]{11}$')]],
      introducerRelation: [''],
    });

    this.attachmentInfoForm = this.fb.group({
      nidFront: [null, [Validators.required]],
      nidBack: [null, [Validators.required]],
      picture: [null, [Validators.required]],
      signature: [null, [Validators.required]],
    });

    this.registrationForm = this.fb.group({
      basicInfo: this.basicInfoForm,
      introducerInfo: this.introducerInfoForm,
      attachmentInfo: this.attachmentInfoForm,
    });
  }

  private async loadInitialData(): Promise<void> {
    try {
      // Load all dropdowns in parallel
      await Promise.all([
        this.loadDistricts(),
        this.getDistributorList(),
        this.fetchDropdownOptions('GENDER'),
      ]);

      // Log gender options after loading
      console.log(
        'Gender options after loading:',
        this.dropdownOptions['GENDER']
      );
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  }

  /**
   * Maps gender value from API to dropdown option
   */
  private mapGenderValue(genderLabel: string): any {
    if (!genderLabel || !this.dropdownOptions.GENDER) {
      return null;
    }

    const normalizedLabel = genderLabel.toLowerCase().trim();

    // Try exact match first
    let genderOption = this.dropdownOptions.GENDER.find(
      (opt: any) => opt.label?.toLowerCase() === normalizedLabel
    );

    // Try value match
    if (!genderOption) {
      genderOption = this.dropdownOptions.GENDER.find(
        (opt: any) => opt.value?.toLowerCase() === normalizedLabel
      );
    }

    // Try partial match
    if (!genderOption) {
      genderOption = this.dropdownOptions.GENDER.find(
        (opt: any) =>
          opt.label?.toLowerCase().includes(normalizedLabel) ||
          opt.value?.toLowerCase().includes(normalizedLabel)
      );
    }

    // Try common variations
    if (!genderOption) {
      const variations: { [key: string]: string[] } = {
        male: ['m', 'male', 'man', 'men'],
        female: ['f', 'female', 'woman', 'women'],
        other: ['o', 'other', 'others'],
      };

      for (const [key, values] of Object.entries(variations)) {
        if (values.includes(normalizedLabel)) {
          genderOption = this.dropdownOptions.GENDER.find(
            (opt: any) =>
              opt.label?.toLowerCase().includes(key) ||
              opt.value?.toLowerCase().includes(key)
          );
          if (genderOption) break;
        }
      }
    }

    return genderOption;
  }

  private loadDistricts(): Promise<void> {
    return new Promise((resolve) => {
      this.addressService.getDistricts().subscribe({
        next: (response: any) => {
          if (Array.isArray(response?.data)) {
            this.districtOptions = response.data.map((district: District) => ({
              label: district.district,
              value: district.district,
            }));
          }
          resolve();
        },
        error: (error) => {
          console.error('Error fetching districts:', error);
          resolve();
        },
      });
    });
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

  private async loadDsrData(mobile: string): Promise<void> {
    try {
      const res = await lastValueFrom(
        this.dsrDetailsService.getDsrDetails(mobile)
      );

      if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
        this.originalData = removeNullAndUndefined(res.body.data);
        console.log(this.originalData);
        await this.populateFormWithDsrData(this.originalData);
        // Make fields read-only in edit mode
        this.makeFieldsReadOnlyInEditMode();
        this.trackFormChanges(); // Start tracking changes after population
      }
    } catch (err: unknown) {
      const error = err as {
        error?: { responseMessage?: string; responseCode?: string };
      };
      this.alertService.showErrorMessage(
        error.error?.responseMessage || 'Failed to load DSR data',
        error.error?.responseCode || 'ERROR'
      );
    }
  }

  private makeFieldsReadOnlyInEditMode(): void {
    if (this.isEditMode) {
      // Make phone, NID, and DOB read-only in edit mode
      const readOnlyFields = ['phone', 'nid', 'dob'];
      readOnlyFields.forEach((field) => {
        const control = this.basicInfoForm.get(field);
        if (control) {
          control.disable();
        }
      });
    }
  }

  private async populateFormWithDsrData(dsrData: any): Promise<void> {
    this.basicInfoForm.patchValue({
      phone: dsrData.phoneNo,
      walletNo: dsrData.phoneNo,
      fullName: dsrData.ekycData?.fullName,
      nid: dsrData.ekycData?.nid,
      email: dsrData.basicInformation?.email,
      dob: dsrData.ekycData?.dob ? new Date(dsrData.ekycData.dob) : null,
      presentaddress: dsrData.ekycData?.presentAddress,
      permanentaddress: dsrData.ekycData?.permanentAddress,
    });

    // Log form status after basic info population
    console.log('Basic Info Form Status after population:', {
      valid: this.basicInfoForm.valid,
      invalid: this.basicInfoForm.invalid,
      errors: this.basicInfoForm.errors,
      controls: Object.keys(this.basicInfoForm.controls).map((key) => ({
        field: key,
        valid: this.basicInfoForm.get(key)?.valid,
        errors: this.basicInfoForm.get(key)?.errors,
        value: this.basicInfoForm.get(key)?.value,
      })),
    });

    const genderLabel = dsrData.ekycData?.gender;
    console.log('Gender from DSR data:', genderLabel);

    // Use the helper method for robust gender matching
    const genderOption = this.mapGenderValue(genderLabel);
    console.log('Found gender option:', genderOption);
    console.log('Available gender options:', this.dropdownOptions.GENDER);

    if (genderOption) {
      this.basicInfoForm.patchValue({
        gender: genderOption.value, // Use the value ("M", "F", "O")
      });
      console.log('Gender set to:', genderOption);
    } else {
      console.log('Gender option not found for:', dsrData.ekycData?.gender);
      console.log('Available gender options:', this.dropdownOptions.GENDER);
    }

    // Set Distributor Wallet No
    if (dsrData.userDetails?.distributorWalletNo) {
      const distributor = this.distributorList.find(
        (d) => d.value === dsrData.userDetails.distributorWalletNo
      );
      if (distributor) {
        this.basicInfoForm.patchValue({
          DistributorWalletNo: distributor,
        });
        console.log('Distributor set to:', distributor);
      } else {
        console.log(
          'Distributor not found for:',
          dsrData.userDetails.distributorWalletNo
        );
      }
    }

    if (dsrData.ekycData?.presentDistrict) {
      const presentDistrict = this.districtOptions.find(
        (district) => district.label === dsrData.ekycData.presentDistrict
      );
      if (presentDistrict) {
        this.basicInfoForm.patchValue({
          presentDistrict: presentDistrict,
        });

        // Load thanas for the district
        const thanaResponse = (await lastValueFrom(
          this.addressService.getThanas(presentDistrict.label)
        )) as unknown as ThanaResponse;

        if (thanaResponse?.data?.data) {
          this.presentThanaOptions = thanaResponse.data.data.map((t) => ({
            label: t.thana,
            value: t.thana,
          }));

          // Set thana after options are loaded
          if (dsrData.ekycData.presentThana) {
            const thana = this.presentThanaOptions.find(
              (t) =>
                t.label.toLowerCase() ===
                dsrData.ekycData.presentThana.toLowerCase()
            );

            if (thana) {
              console.log('Setting present thana:', thana);
              this.basicInfoForm.patchValue({
                presentThana: thana.value,
              });

              // Load post offices for the thana
              const postOfficeResponse = (await lastValueFrom(
                this.addressService.getPostOffices(thana.label)
              )) as unknown as PostOfficeResponse;

              if (postOfficeResponse?.data?.data) {
                this.presentPostOfficeOptions =
                  postOfficeResponse.data.data.map((p) => ({
                    label: p.postOffice,
                    value: p.postCode,
                  }));

                // Set postal code after options are loaded
                if (dsrData.ekycData.presentPostalCode) {
                  const postalCode = this.presentPostOfficeOptions.find(
                    (p) => p.value === dsrData.ekycData.presentPostalCode
                  );
                  if (postalCode) {
                    this.basicInfoForm.patchValue({
                      presentPostalcode: postalCode,
                    });
                  } else {
                    this.basicInfoForm.patchValue({
                      presentPostalcode: {
                        label: dsrData.ekycData.presentPostalCode,
                        value: dsrData.ekycData.presentPostalCode,
                      },
                    });
                  }
                }
              }
            } else {
              console.log(
                'Present thana not found:',
                dsrData.ekycData.presentThana
              );
              console.log('Available thanas:', this.presentThanaOptions);
            }
          }
        }
      }
    }

    // Permanent Address - Handle in sequence
    if (dsrData.ekycData?.permanentDistrict) {
      const permanentDistrict = this.districtOptions.find(
        (district) => district.label === dsrData.ekycData.permanentDistrict
      );
      if (permanentDistrict) {
        this.basicInfoForm.patchValue({
          permanentDistrict: permanentDistrict,
        });

        // Load thanas for the district
        const thanaResponse = (await lastValueFrom(
          this.addressService.getThanas(permanentDistrict.label)
        )) as unknown as ThanaResponse;

        if (thanaResponse?.data?.data) {
          this.permanentThanaOptions = thanaResponse.data.data.map((t) => ({
            label: t.thana,
            value: t.thana,
          }));

          // Set thana after options are loaded
          if (dsrData.ekycData.permanentThana) {
            const thana = this.permanentThanaOptions.find(
              (t) =>
                t.label.toLowerCase() ===
                dsrData.ekycData.permanentThana.toLowerCase()
            );

            if (thana) {
              console.log('Setting permanent thana:', thana);
              this.basicInfoForm.patchValue({
                permanentThana: thana.value,
              });

              // Load post offices for the thana
              const postOfficeResponse = (await lastValueFrom(
                this.addressService.getPostOffices(thana.label)
              )) as unknown as PostOfficeResponse;

              if (postOfficeResponse?.data?.data) {
                this.permanentPostOfficeOptions =
                  postOfficeResponse.data.data.map((p) => ({
                    label: p.postOffice,
                    value: p.postCode,
                  }));

                // Set postal code after options are loaded
                if (dsrData.ekycData.permanentPostalCode) {
                  const postalCode = this.permanentPostOfficeOptions.find(
                    (p) => p.value === dsrData.ekycData.permanentPostalCode
                  );
                  if (postalCode) {
                    this.basicInfoForm.patchValue({
                      permanentPostalcode: postalCode,
                    });
                  } else {
                    this.basicInfoForm.patchValue({
                      permanentPostalcode: {
                        label: dsrData.ekycData.permanentPostalCode,
                        value: dsrData.ekycData.permanentPostalCode,
                      },
                    });
                  }
                }
              }
            } else {
              console.log(
                'Permanent thana not found:',
                dsrData.ekycData.permanentThana
              );
              console.log('Available thanas:', this.permanentThanaOptions);
            }
          }
        }
      }
    }

    // Introducer Info
    this.introducerInfoForm.patchValue({
      introducerWallet: dsrData.userDetails?.introducerWallet,
      introducerName: dsrData.userDetails?.introducerName,
      introducerNID: dsrData.userDetails?.introducerId,
      introducerPhone: dsrData.userDetails?.introducerPhone,
      introducerRelation: dsrData.userDetails?.introducerRelation,
    });

    // Extract image data
    const nidFrontData = dsrData.ekycData?.nidFrontImageData;
    const nidBackData = dsrData.ekycData?.nidBackImageData;
    const pictureData = dsrData.ekycData?.liveSelfieImageData;
    const signatureData = dsrData.ekycData?.signatureImageData;
    console.log('Patching form with values:', {
      nidFront: nidFrontData,
      nidBack: nidBackData,
      picture: pictureData,
      signature: signatureData,
    });

    // Update validators based on edit mode
    if (this.isEditMode) {
      this.attachmentInfoForm.get('nidFront')?.setValidators([]);
      this.attachmentInfoForm.get('nidBack')?.setValidators([]);
      this.attachmentInfoForm.get('picture')?.setValidators([]);
      this.attachmentInfoForm.get('signature')?.setValidators([]);
    }

    this.attachmentInfoForm.patchValue({
      nidFront: nidFrontData,
      nidBack: nidBackData,
      picture: pictureData,
      signature: signatureData,
    });

    // Update validators after patching values
    if (this.isEditMode) {
      this.attachmentInfoForm.get('nidFront')?.updateValueAndValidity();
      this.attachmentInfoForm.get('nidBack')?.updateValueAndValidity();
      this.attachmentInfoForm.get('picture')?.updateValueAndValidity();
      this.attachmentInfoForm.get('signature')?.updateValueAndValidity();
    }

    // Log form values after patching
    console.log('Form values after patch:', this.attachmentInfoForm.value);
    console.log('Form valid:', this.attachmentInfoForm.valid);
    console.log('Form errors:', this.attachmentInfoForm.errors);
    console.log('Form controls:', {
      nidFront: this.attachmentInfoForm.get('nidFront')?.errors,
      nidBack: this.attachmentInfoForm.get('nidBack')?.errors,
      picture: this.attachmentInfoForm.get('picture')?.errors,
      signature: this.attachmentInfoForm.get('signature')?.errors,
    });

    // Set image previews using the existing getImageUrl method
    this.imagePreview = {
      nidFront: nidFrontData ? this.getImageUrl(nidFrontData) : '',
      nidBack: nidBackData ? this.getImageUrl(nidBackData) : '',
      picture: pictureData ? this.getImageUrl(pictureData) : '',
      signature: signatureData ? this.getImageUrl(signatureData) : '',
    };

    // Log image preview URLs for debugging
    console.log('=== Image Preview URLs ===');
    console.log('nidFront:', this.imagePreview['nidFront']);
    console.log('nidBack:', this.imagePreview['nidBack']);
    console.log('picture:', this.imagePreview['picture']);
    console.log('signature:', this.imagePreview['signature']);

    this.cdr.detectChanges();

    // if (
    //   this.isEditMode &&
    //   (nidFrontData || nidBackData || pictureData || signatureData)
    // ) {
    //   this.currentStep = 2;
    //   console.log('Automatically navigating to attachment step in edit mode');
    // }

    console.log('=== Form Validation Status ===');
    console.log('Attachment Form:', {
      valid: this.attachmentInfoForm.valid,
      invalid: this.attachmentInfoForm.invalid,
      pristine: this.attachmentInfoForm.pristine,
      dirty: this.attachmentInfoForm.dirty,
      touched: this.attachmentInfoForm.touched,
      errors: this.attachmentInfoForm.errors,
    });

    Object.keys(this.attachmentInfoForm.controls).forEach((key) => {
      const control = this.attachmentInfoForm.get(key);
      console.log(`${key}:`, {
        value: control?.value,
        valid: control?.valid,
        invalid: control?.invalid,
        errors: control?.errors,
        touched: control?.touched,
        dirty: control?.dirty,
        hasImage: !!this.imagePreview[key],
        imagePreview: this.imagePreview[key],
      });
    });

    // Update form validity
    this.attachmentInfoForm.updateValueAndValidity();
    this.registrationForm.updateValueAndValidity();

    // Set initial form values after all fields are populated
    this.initialFormValues = {
      basicInfo: this.basicInfoForm.getRawValue(),
      introducerInfo: this.introducerInfoForm.getRawValue(),
      attachmentInfo: this.attachmentInfoForm.getRawValue(),
    };

    // Mark form as pristine after population
    this.registrationForm.markAsPristine();
    this.registrationForm.markAsUntouched();
    this.basicInfoForm.markAsPristine();
    this.basicInfoForm.markAsUntouched();
    this.introducerInfoForm.markAsPristine();
    this.introducerInfoForm.markAsUntouched();
    this.attachmentInfoForm.markAsPristine();
    this.attachmentInfoForm.markAsUntouched();

    console.log('=== Form Population Complete ===');
    console.log('Initial form values set:', this.initialFormValues);
    console.log('Form pristine status after population:', {
      registrationForm: this.registrationForm.pristine,
      basicInfo: this.basicInfoForm.pristine,
      introducerInfo: this.introducerInfoForm.pristine,
      attachmentInfo: this.attachmentInfoForm.pristine,
    });
  }

  private async loadAddressDetails(
    prefix: string,
    district: string,
    thana: string,
    postalCode: string
  ): Promise<void> {
    try {
      // Load Thanas
      const thanaResponse = (await lastValueFrom(
        this.addressService.getThanas(district)
      )) as unknown as ThanaResponse;

      if (thanaResponse?.data?.data) {
        const options = thanaResponse.data.data.map((t) => ({
          label: t.thana,
          value: t.thana,
        }));
        if (prefix === 'present') {
          this.presentThanaOptions = options;
        } else {
          this.permanentThanaOptions = options;
        }
      }

      // Set Thana
      this.basicInfoForm.patchValue({
        [`${prefix}Thana`]: thana,
      });

      // Load Post Offices
      const postOfficeResponse = (await lastValueFrom(
        this.addressService.getPostOffices(thana)
      )) as unknown as PostOfficeResponse;

      if (postOfficeResponse?.data?.data) {
        const options = postOfficeResponse.data.data.map((p) => ({
          label: p.postOffice,
          value: p.postCode,
        }));
        if (prefix === 'present') {
          this.presentPostOfficeOptions = options;
        } else {
          this.permanentPostOfficeOptions = options;
        }
      }

      // Set Postal Code
      const postalControl = `${prefix}Postalcode`;
      const postalOptions =
        prefix === 'present'
          ? this.presentPostOfficeOptions
          : this.permanentPostOfficeOptions;

      this.basicInfoForm.patchValue({
        [postalControl]:
          postalOptions.find((opt) => opt.value === postalCode) || postalCode,
      });
    } catch (error) {
      this.alertService.showErrorMessage(
        'Failed to load address details',
        'ERROR'
      );
    }
  }

  private trackFormChanges(): void {
    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
    }

    // Only track changes if initialFormValues is set
    if (this.initialFormValues) {
      console.log('Starting form change tracking...');
      this.formChangesSubscription = merge(
        this.basicInfoForm.valueChanges,
        this.introducerInfoForm.valueChanges,
        this.attachmentInfoForm.valueChanges
      )
        .pipe(debounceTime(300), distinctUntilChanged())
        .subscribe(() => {
          console.log('Form change detected, checking for changes...');
          this.checkForChanges();
        });
    } else {
      console.log(
        'Form change tracking not started: initialFormValues not set'
      );
    }
  }

  private checkForChanges(): void {
    if (!this.isEditMode || !this.originalData || !this.initialFormValues) {
      this.hasChanges = true;
      console.log(
        'Change detection skipped: missing isEditMode, originalData, or initialFormValues'
      );
      return;
    }

    const currentData = this.prepareRequestPayload();
    const changedProperties = this.getChangedFields(
      this.originalData,
      currentData
    );
    this.hasChanges = Object.keys(changedProperties).length > 0;

    // Debug logging for change detection
    console.log('=== CHANGE DETECTION DEBUG ===');
    console.log('Has changes:', this.hasChanges);
    console.log('Changed properties:', changedProperties);
    console.log('Original data structure:', {
      ekycData: this.originalData.ekycData
        ? Object.keys(this.originalData.ekycData)
        : 'No ekycData',
      userDetails: this.originalData.userDetails
        ? Object.keys(this.originalData.userDetails)
        : 'No userDetails',
    });
    console.log('Current form values:', {
      basicInfo: this.basicInfoForm.getRawValue(),
      introducerInfo: this.introducerInfoForm.getRawValue(),
      attachmentInfo: this.attachmentInfoForm.getRawValue(),
    });
    console.log('Form dirty status:', {
      basicInfo: this.basicInfoForm.dirty,
      introducerInfo: this.introducerInfoForm.dirty,
      attachmentInfo: this.attachmentInfoForm.dirty,
      registrationForm: this.registrationForm.dirty,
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
      case 'signature':
        return components[3];
      default:
        return null;
    }
  }

  onPhoneChange(): void {
    if (!this.isEditMode) {
      const phoneValue = this.basicInfoForm.get('phone')?.value;
      this.walletNo = phoneValue;
      this.basicInfoForm.patchValue({ walletNo: phoneValue });
    }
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

  getDistributorList(): Promise<void> {
    return new Promise((resolve) => {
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
          resolve();
        },
        error: (error) => {
          console.error('Error fetching DSR List:', error);
          resolve();
        },
      });
    });
  }

  private fetchDropdownOptions(dropdownType: string): Promise<void> {
    return new Promise((resolve) => {
      this.dsrRegistration.getDropdownData(dropdownType).subscribe({
        next: (response: any) => {
          if (response?.data) {
            this.dropdownOptions[dropdownType] = response.data.map(
              (item: any) => ({
                label: item.value,
                value: item.key,
              })
            );
            console.log(
              `${dropdownType} options loaded:`,
              this.dropdownOptions[dropdownType]
            );
          }
          resolve();
        },
        error: (error) => {
          console.error(`Error fetching ${dropdownType} options:`, error);
          resolve();
        },
      });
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
          // Extract file id robustly (string or object)
          const fileId =
            typeof res.body.data === 'string'
              ? res.body.data
              : res.body.data?.fileId || res.body.data?.id || '';
          this.attachmentInfoForm.get(fieldName)?.setValue(fileId);
          this.attachmentInfoForm.get(fieldName)?.markAsTouched();
          this.imagePreview[fieldName] = this.getImageUrl(fileId);

          // Debug logging for attachment changes
          console.log(`=== ATTACHMENT CHANGE DETECTED ===`);
          console.log(`Field: ${fieldName}`);
          console.log(`New value: ${fileId}`);
          console.log(
            `Form value after update:`,
            this.attachmentInfoForm.get(fieldName)?.value
          );
          console.log(`Form dirty:`, this.attachmentInfoForm.dirty);
          console.log(`Form touched:`, this.attachmentInfoForm.touched);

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
  private triggerChangeDetection(): void {
    console.log('Manually triggering change detection...');
    this.checkForChanges();
    this.cdr.detectChanges();
  }
  onSubmit(): void {
    const invalidBasicFields = Object.keys(this.basicInfoForm.controls)
      .filter((key) => this.basicInfoForm.get(key)?.invalid)
      .map((key) => ({
        field: key,
        errors: this.basicInfoForm.get(key)?.errors,
        value: this.basicInfoForm.get(key)?.value,
      }));
    if (invalidBasicFields.length > 0) {
      console.log('Invalid Basic Info Fields:', invalidBasicFields);
    }

    // Introducer Info Form
    const invalidIntroducerFields = Object.keys(
      this.introducerInfoForm.controls
    )
      .filter((key) => this.introducerInfoForm.get(key)?.invalid)
      .map((key) => ({
        field: key,
        errors: this.introducerInfoForm.get(key)?.errors,
        value: this.introducerInfoForm.get(key)?.value,
      }));
    if (invalidIntroducerFields.length > 0) {
      console.log('Invalid Introducer Fields:', invalidIntroducerFields);
    }

    // Attachment Info Form
    const invalidAttachmentFields = Object.keys(
      this.attachmentInfoForm.controls
    )
      .filter((key) => this.attachmentInfoForm.get(key)?.invalid)
      .map((key) => ({
        field: key,
        errors: this.attachmentInfoForm.get(key)?.errors,
        value: this.attachmentInfoForm.get(key)?.value,
        hasImage: !!this.imagePreview[key],
      }));
    if (invalidAttachmentFields.length > 0) {
      console.log('Invalid Attachment Fields:', invalidAttachmentFields);
    }

    ['nidFront', 'nidBack', 'picture', 'signature'].forEach((field) => {
      const control = this.attachmentInfoForm.get(field);
      console.log(`${field}:`, {
        value: control?.value,
        valid: control?.valid,
        invalid: control?.invalid,
        errors: control?.errors,
        hasImage: !!this.imagePreview[field],
        required: control?.hasValidator(Validators.required),
      });
    });

    // Force change detection check before submission
    this.checkForChanges();

    const payload = this.prepareRequestPayload();

    if (this.isEditMode) {
      console.log('=== EDIT MODE SUBMISSION DEBUG ===');
      console.log('Has changes:', this.hasChanges);
      console.log('Form dirty status:', {
        basicInfo: this.basicInfoForm.dirty,
        introducerInfo: this.introducerInfoForm.dirty,
        attachmentInfo: this.attachmentInfoForm.dirty,
        registrationForm: this.registrationForm.dirty,
      });
      console.log(
        'Current attachment values:',
        this.attachmentInfoForm.getRawValue()
      );
      console.log(
        'Initial attachment values:',
        this.initialFormValues?.attachmentInfo
      );

      if (!this.hasChanges) {
        this.alertService.showWarningMessage('No changes detected', 'WARNING');
        return;
      }

      const changedFields = removeNullAndUndefined(
        this.getChangedFields(this.originalData, payload)
      );
      console.log('Changed fields to submit:', changedFields);

      this.dsrRegistration
        .updateDsr(this.originalData.phoneNo, changedFields, this.originalData)
        .subscribe({
          next: (res: any) => {
            this.alertService.showSuccessMessage(res.responseMessage);
            this.router.navigate(['/admin/dsr/all']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error?.responseMessage || 'An error occurred',
              err.error?.responseCode || 'ERROR'
            );
          },
        });
    } else {
      this.dsrRegistration.onSubmit(payload).subscribe({
        next: (res: any) => this.handleSubmitResponse(res),
        error: (err: any) => this.handleError(err),
      });
    }
  }
  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  private logInvalidFields(form: FormGroup): void {
    Object.keys(form.controls).forEach((key: string) => {
      const control = form.get(key);
      if (control && control.invalid) {
        console.log(`Field ${key} is invalid:`, {
          errors: control.errors,
          value: control.value,
          touched: control.touched,
          dirty: control.dirty,
          validators: control.validator
            ? control.validator.toString()
            : 'No validators',
        });
      }
    });
  }

  private getChangedFields(originalData: any, currentData: any): any {
    const changes: any = {};

    // Helper function to normalize values
    function normalizeValue(value: any): any {
      if (value === null || value === undefined || value === '') {
        return '';
      }
      if (typeof value === 'string') {
        return value.trim();
      }
      if (typeof value === 'object' && value?.value) {
        return value.value; // Handle dropdown objects (e.g., presentDistrict)
      }
      return value;
    }

    // Helper function to normalize date strings
    function normalizeDate(value: any): string {
      if (!value) return '';
      const date = new Date(value);
      return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
    }

    // Ensure initialFormValues exists
    if (!this.initialFormValues) {
      return changes; // Return empty changes if initial values are not set
    }

    // Get current form values
    const currentFormValues = {
      basicInfo: this.basicInfoForm.getRawValue(),
      introducerInfo: this.introducerInfoForm.getRawValue(),
      attachmentInfo: this.attachmentInfoForm.getRawValue(),
    };

    // Identify changed form fields by comparing with initial values
    const formChanges: any = {
      basicInfo: {},
      introducerInfo: {},
      attachmentInfo: {},
    };

    // Compare basicInfo
    for (const key of Object.keys(currentFormValues.basicInfo)) {
      // Skip read-only fields in edit mode
      if (this.isEditMode && ['phone', 'nid', 'dob'].includes(key)) {
        continue;
      }

      const initialValue = normalizeValue(
        this.initialFormValues.basicInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.basicInfo[key]);

      if (key === 'dob') {
        if (normalizeDate(initialValue) !== normalizeDate(currentValue)) {
          formChanges.basicInfo[key] = currentValue;
        }
      } else if (initialValue !== currentValue) {
        formChanges.basicInfo[key] = currentValue;
      }
    }

    // Compare introducerInfo
    for (const key of Object.keys(currentFormValues.introducerInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.introducerInfo?.[key]
      );
      const currentValue = normalizeValue(
        currentFormValues.introducerInfo[key]
      );

      if (initialValue !== currentValue) {
        formChanges.introducerInfo[key] = currentValue;
      }
    }

    // Compare attachmentInfo
    for (const key of Object.keys(currentFormValues.attachmentInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.attachmentInfo?.[key]
      );
      const currentValue = normalizeValue(
        currentFormValues.attachmentInfo[key]
      );

      if (initialValue !== currentValue) {
        formChanges.attachmentInfo[key] = currentValue;
      }
    }

    // Map form changes to the currentData structure
    if (
      Object.keys(formChanges.basicInfo).length > 0 ||
      Object.keys(formChanges.introducerInfo).length > 0 ||
      Object.keys(formChanges.attachmentInfo).length > 0
    ) {
      const basicInfoChanges: any = {};
      const userDetailsChanges: any = {};
      const ekycDataChanges: any = {};

      // Map basicInfo changes
      if (formChanges.basicInfo.phone) {
        changes.phoneNo = currentData.phoneNo;
      }
      if (formChanges.basicInfo.DistributorWalletNo) {
        userDetailsChanges.distributorWalletNo =
          currentData.userDetails.distributorWalletNo;
      }
      if (formChanges.basicInfo.fullName) {
        ekycDataChanges.fullName = currentData.ekycData.fullName;
      }
      if (formChanges.basicInfo.dob) {
        ekycDataChanges.dob = currentData.ekycData.dob;
      }
      if (formChanges.basicInfo.nid) {
        ekycDataChanges.nid = currentData.ekycData.nid;
      }
      if (formChanges.basicInfo.email) {
        basicInfoChanges.email = currentData.basicInformation.email;
      }
      if (formChanges.basicInfo.gender) {
        const genderValue = normalizeValue(currentFormValues.basicInfo.gender);
        ekycDataChanges.gender =
          genderValue === 'Male'
            ? 'M'
            : genderValue === 'Female'
            ? 'F'
            : genderValue;
      }
      if (formChanges.basicInfo.presentaddress) {
        ekycDataChanges.presentAddress = currentData.ekycData.presentAddress;
        basicInfoChanges.presentAddress =
          currentData.basicInformation.presentAddress;
      }
      if (formChanges.basicInfo.presentDistrict) {
        ekycDataChanges.presentDistrict = currentData.ekycData.presentDistrict;
        basicInfoChanges.presentDistrict =
          currentData.basicInformation.presentDistrict;
      }
      if (formChanges.basicInfo.presentThana) {
        ekycDataChanges.presentThana = currentData.ekycData.presentThana;
        basicInfoChanges.presentThana =
          currentData.basicInformation.presentThana;
      }
      if (formChanges.basicInfo.presentPostalcode) {
        ekycDataChanges.presentPostalCode =
          currentData.ekycData.presentPostalCode;
        basicInfoChanges.presentPostalCode =
          currentData.basicInformation.presentPostalCode;
      }
      if (formChanges.basicInfo.permanentaddress) {
        ekycDataChanges.permanentAddress =
          currentData.ekycData.permanentAddress;
        basicInfoChanges.permanentAddress =
          currentData.basicInformation.permanentAddress;
      }
      if (formChanges.basicInfo.permanentDistrict) {
        ekycDataChanges.permanentDistrict =
          currentData.ekycData.permanentDistrict;
        basicInfoChanges.permanentDistrict =
          currentData.basicInformation.permanentDistrict;
      }
      if (formChanges.basicInfo.permanentThana) {
        ekycDataChanges.permanentThana = currentData.ekycData.permanentThana;
        basicInfoChanges.permanentThana =
          currentData.basicInformation.permanentThana;
      }
      if (formChanges.basicInfo.permanentPostalcode) {
        ekycDataChanges.permanentPostalCode =
          currentData.ekycData.permanentPostalCode;
        basicInfoChanges.permanentPostalCode =
          currentData.basicInformation.permanentPostalCode;
      }

      // Map introducerInfo changes
      if (formChanges.introducerInfo.introducerWallet) {
        userDetailsChanges.introducerWallet =
          currentData.userDetails.introducerWallet;
      }
      if (formChanges.introducerInfo.introducerName) {
        userDetailsChanges.introducerName =
          currentData.userDetails.introducerName;
      }
      if (formChanges.introducerInfo.introducerNID) {
        userDetailsChanges.introducerId = currentData.userDetails.introducerId;
      }
      if (formChanges.introducerInfo.introducerPhone) {
        userDetailsChanges.introducerPhone =
          currentData.userDetails.introducerPhone;
      }
      if (formChanges.introducerInfo.introducerRelation) {
        userDetailsChanges.introducerRelation =
          currentData.userDetails.introducerRelation;
      }

      // Map attachmentInfo changes
      const attachmentChanges: any = {};
      ['nidFront', 'nidBack', 'picture', 'signature'].forEach((field) => {
        const formField =
          field === 'picture'
            ? 'liveSelfieImageData'
            : field === 'signature'
            ? 'signatureImageData'
            : `${field}ImageData`;

        const originalValue = normalizeValue(
          originalData.ekycData?.[formField]
        );
        const currentValue = normalizeValue(currentData.ekycData[formField]);

        console.log(`Attachment comparison for ${field}:`, {
          originalValue,
          currentValue,
          formField,
          hasChanged: originalValue !== currentValue,
        });

        if (originalValue !== currentValue) {
          attachmentChanges[formField] = currentData.ekycData[formField];
          console.log(
            `Attachment change detected for ${field}: ${currentData.ekycData[formField]}`
          );
        }
      });

      // Also check if the attachment form is dirty (indicating changes)
      if (this.attachmentInfoForm.dirty) {
        console.log('Attachment form is dirty, checking for changes...');
        const currentAttachmentValues = this.attachmentInfoForm.getRawValue();
        const initialAttachmentValues = this.initialFormValues.attachmentInfo;

        Object.keys(currentAttachmentValues).forEach((field) => {
          const formField =
            field === 'picture'
              ? 'liveSelfieImageData'
              : field === 'signature'
              ? 'signatureImageData'
              : `${field}ImageData`;

          const initialValue = normalizeValue(initialAttachmentValues[field]);
          const currentValue = normalizeValue(currentAttachmentValues[field]);

          if (initialValue !== currentValue && currentValue) {
            attachmentChanges[formField] = currentValue;
            console.log(
              `Attachment change from form dirty state for ${field}: ${currentValue}`
            );
          }
        });
      }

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
    }

    console.log('Changed fields:', changes);
    return changes;
  }
  private handleSubmitResponse(res: any): void {
    if (res.responseCode === 'S100000') {
      this.alertService.showSuccessMessage(
        res.responseMessage,
        res.responseCode
      );
      this.router.navigate(['/admin/dsr/all']);
    } else {
      this.alertService.showCommonAlertMessage(
        res.responseMessage || 'Operation failed',
        res.responseCode || 'ERROR'
      );
    }
  }

  private handleError(err: unknown): void {
    const error = err as {
      error?: { responseMessage?: string; responseCode?: string };
    };
    this.alertService.showCommonAlertMessage(
      error.error?.responseMessage || 'An error occurred',
      error.error?.responseCode || 'ERROR'
    );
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
        email: basicInfo.email,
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
        introducerId: introducerInfo.introducerNID,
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

  copyPresentToPermanent(event: { checked: boolean }): void {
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
  onBulkUpload(event: Event): void {
    const fileInput = event.target as HTMLInputElement;
    const file = fileInput?.files?.[0];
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

  public isFormValid(form: FormGroup): boolean {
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

      const isValid =
        this.basicInfoForm.valid &&
        this.introducerInfoForm.valid &&
        this.attachmentInfoForm.valid;

      // Re-disable the controls that were disabled
      Object.keys(disabledControls).forEach((key) => {
        const control = this.basicInfoForm.get(key);
        if (control) {
          control.disable();
        }
      });

      return isValid;
    }
    return (
      this.basicInfoForm.valid &&
      this.introducerInfoForm.valid &&
      this.attachmentInfoForm.valid
    );
  }

  // Add this method after the triggerChangeDetection method
  public resetFormToOriginalState(): void {
    if (this.initialFormValues) {
      console.log('Resetting form to original state...');
      this.basicInfoForm.patchValue(this.initialFormValues.basicInfo);
      this.introducerInfoForm.patchValue(this.initialFormValues.introducerInfo);
      this.attachmentInfoForm.patchValue(this.initialFormValues.attachmentInfo);

      // Reset form states
      this.registrationForm.markAsPristine();
      this.registrationForm.markAsUntouched();
      this.basicInfoForm.markAsPristine();
      this.basicInfoForm.markAsUntouched();
      this.introducerInfoForm.markAsPristine();
      this.introducerInfoForm.markAsUntouched();
      this.attachmentInfoForm.markAsPristine();
      this.attachmentInfoForm.markAsUntouched();

      this.hasChanges = false;
      console.log('Form reset to original state');
    }
  }
}
