import { NgClass, NgFor, NgIf } from '@angular/common';
import {
  Component,
  OnDestroy,
  OnInit,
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
import { Router, ActivatedRoute } from '@angular/router';
import * as saveAs from 'file-saver';
import moment from 'moment';
import { FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import {
  filter,
  take,
  debounceTime,
  distinctUntilChanged,
  tap,
} from 'rxjs/operators';
import { merge, Observable, Subscription } from 'rxjs'; // Added merge and Subscription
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
import { AgentDetailsService } from '../agent-details/agent-details.service';
import { forkJoin } from 'rxjs';
import { Thana, PostOffice, AddressResponse } from '../agent.model';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { lastValueFrom } from 'rxjs';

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
export class AgentRegistrationComponent implements OnInit, OnDestroy {
  // Form Groups
  basicInfoForm!: FormGroup;
  businessInfoForm!: FormGroup;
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
  isEditMode = false;
  agentId: string | null = null;
  originalData: any = null;
  formChangesSubscription: Subscription | null = null; // Use Subscription type
  hasChanges: boolean = false;
  initialFormValues: any = null;

  constructor(
    private fb: FormBuilder,
    private addressService: AddressServiceService,
    private alertService: AlertService,
    private fileService: FileService,
    private agentRegistration: AgentRegistrationService,
    private nidlengthvalidation: NidlengthvalidationService,
    private router: Router,
    private commonService: CommonService,
    private activatedRoute: ActivatedRoute,
    private agentDetailsService: AgentDetailsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    // Load initial data only once
    this.loadInitialData().then(() => {
      // Check if we're in edit mode after initial data is loaded
      this.activatedRoute.params.subscribe((params) => {
        if (params['mobile']) {
          this.isEditMode = true;
          this.makeFieldsReadOnlyInEditMode();
          this.loadAgentData(params['mobile']);
        }
      });
    });
  }
  ngOnDestroy(): void {
    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
    }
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
    });

    this.businessInfoForm = this.fb.group({
      businessName: ['', Validators.required],
      businessType: ['', Validators.required],
      businessAddress: ['', Validators.required],
      businessDivision: ['', Validators.required],
      businessDistrict: ['', Validators.required],
      businessThana: ['', Validators.required],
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
      tradeLicenseNumber: ['', Validators.required],
      tradeLicenseAuthority: ['', Validators.required],
      tradeLicenseExpiryDate: [null, Validators.required],
      taxIdNumber: [''],
    });

    this.attachmentInfoForm = this.fb.group({
      nidFront: [null, this.isEditMode ? [] : [Validators.required]],
      nidBack: [null, this.isEditMode ? [] : [Validators.required]],
      picture: [null, this.isEditMode ? [] : [Validators.required]],
      tradeLicense: [null, this.isEditMode ? [] : [Validators.required]],
      signature: [null, this.isEditMode ? [] : [Validators.required]],
    });

    this.registrationForm = this.fb.group({
      basicInfo: this.basicInfoForm,
      businessInfo: this.businessInfoForm,
      introducerInfo: this.introducerInfoForm,
      nomineeInfo: this.nomineeInfoForm,
      licenseInfo: this.licenseInfoForm,
      attachmentInfo: this.attachmentInfoForm,
    });
  }

  async loadAgentData(mobile: string): Promise<void> {
    try {
      const [agentResponse, bankResponse] = await Promise.all([
        this.agentDetailsService.getAgentDetails(mobile).toPromise(),
        this.agentDetailsService.getAgentBankList(mobile).toPromise(),
      ]);

      if (agentResponse.body?.responseCode === 'S100000') {
        this.originalData = agentResponse.body.data;
        this.agentId = this.originalData.id;

        if (
          bankResponse.body?.responseCode === 'S100000' &&
          bankResponse.body.data?.data?.[0]
        ) {
          this.originalData.bankInformation = bankResponse.body.data.data[0];
        }

        // Load DSR list if distributorWalletNo exists
        if (this.originalData.userDetails?.distributorWalletNo) {
          await this.getDSRList(
            this.originalData.userDetails.distributorWalletNo
          ).toPromise();
        }

        // --- CRITICAL: Unsubscribe before populating ---
        if (this.formChangesSubscription) {
          this.formChangesSubscription.unsubscribe();
          this.formChangesSubscription = null;
        }

        // Populate form after all data is loaded
        await this.populateFormWithAgentData(this.originalData);

        // Set initialFormValues after population
        this.initialFormValues = {
          basicInfo: this.basicInfoForm.getRawValue(),
          businessInfo: this.businessInfoForm.getRawValue(),
          introducerInfo: this.introducerInfoForm.getRawValue(),
          nomineeInfo: this.nomineeInfoForm.getRawValue(),
          licenseInfo: this.licenseInfoForm.getRawValue(),
          attachmentInfo: this.attachmentInfoForm.getRawValue(),
        };

        // Now start tracking changes
        this.trackFormChanges();
      } else {
        this.alertService.showErrorMessage(
          'Error',
          agentResponse.body?.responseMessage || 'Failed to load agent data'
        );
      }
    } catch (error: any) {
      this.alertService.showErrorMessage(
        'Error',
        error.error?.responseMessage || 'Failed to load agent data'
      );
    }
  }

  /**
   * Makes specific fields read-only in edit mode
   */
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

  private loadInitialData(): Promise<void> {
    return new Promise((resolve) => {
      const requests = [
        this.loadDivisions().pipe(
          catchError((error) => {
            console.error('Error loading divisions:', error);
            return of(null); // Continue with null
          })
        ),
        this.loadDistricts().pipe(
          catchError((error) => {
            console.error('Error loading districts:', error);
            return of(null);
          })
        ),
        this.getDistributorList().pipe(
          catchError((error) => {
            console.error('Error loading distributors:', error);
            return of(null);
          })
        ),
        this.fetchDropdownOptions('GENDER').pipe(
          catchError((error) => {
            console.error('Error loading GENDER options:', error);
            return of(null);
          })
        ),
        this.fetchDropdownOptions('OCCUPATION').pipe(
          catchError((error) => {
            console.error('Error loading OCCUPATION options:', error);
            return of(null);
          })
        ),
        this.fetchDropdownOptions('BusinessServiceChannel').pipe(
          catchError((error) => {
            console.error(
              'Error loading BusinessServiceChannel options:',
              error
            );
            return of(null);
          })
        ),
        this.fetchDropdownOptions('BUSINESS_TYPE').pipe(
          catchError((error) => {
            console.error('Error loading BUSINESS_TYPE options:', error);
            return of(null);
          })
        ),
        this.loadBankList().pipe(
          catchError((error) => {
            console.error('Error loading bank list:', error);
            return of(null);
          })
        ),
      ];

      forkJoin(requests).subscribe({
        next: () => {
          resolve();
        },
        error: (error) => {
          console.error('Error in forkJoin:', error);
          resolve(); // Resolve even if some requests fail
        },
      });
    });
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
    // Only allow phone change if not in edit mode
    if (this.isEditMode) {
      return;
    }

    const phoneValue = this.basicInfoForm.get('phone')?.value;
    this.walletNo = phoneValue;
    this.basicInfoForm.patchValue({ walletNo: phoneValue });
  }

  private loadDistricts(): Observable<any> {
    return this.addressService.getDistricts().pipe(
      tap({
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
      })
    );
  }

  private loadDivisions(): Observable<any> {
    return this.addressService.getDivisions().pipe(
      tap({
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
      })
    );
  }

  private getDistributorList(): Observable<any> {
    return this.agentRegistration.getDistributorList().pipe(
      tap({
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
      })
    );
  }
  onDistributorChange(event: any): void {
    const selectedWalletNo = event.value;
    if (selectedWalletNo) {
      this.getDSRList(selectedWalletNo).subscribe();
    }
  }

  private getDSRList(distributorWalletNo: string): Observable<any> {
    console.log('dsr list call for api');
    return this.agentRegistration.getDSRList(distributorWalletNo).pipe(
      tap({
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
      })
    );
  }

  private loadBankList(): Observable<any> {
    return this.agentRegistration.getBankList().pipe(
      tap({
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
      })
    );
  }

  private fetchDropdownOptions(dropdownType: string): Observable<any> {
    return this.agentRegistration.getDropdownData(dropdownType).pipe(
      tap((response: any) => {
        if (response?.data) {
          if (dropdownType === 'GENDER') {
            this.dropdownOptions[dropdownType] = response.data.map(
              (option: any) => ({
                label: option.value,
                value: option.key,
              })
            );
            console.log(
              `${dropdownType} options loaded:`,
              this.dropdownOptions[dropdownType]
            );
            // Log the structure for debugging
            console.log('Gender dropdown structure:', response.data);
          } else {
            this.dropdownOptions[dropdownType] = response.data;
          }
          console.log(
            `${dropdownType} options loaded:`,
            this.dropdownOptions[dropdownType]
          );
        }
      }),
      catchError((error) => {
        console.error(`Error fetching ${dropdownType} options:`, error);
        return of(null);
      })
    );
  }

  // Address change handlers
  onPresentDistrictChange(): void {
    const district = this.basicInfoForm.get('presentDistrict')?.value;
    if (!district?.label) return;

    this.addressService.getThanas(district.label).subscribe({
      next: (response: any) => {
        const thanas = response?.data?.data || [];
        this.presentThanaOptions = thanas.map((t: any) => ({
          label: t.thana,
          value: t.thana,
        }));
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
    console.log('thana value changed');
    const district = this.businessInfoForm.get('businessDistrict')?.value;
    if (!district) return;
    console.log('after if condition');

    this.addressService.getThanas(district).subscribe({
      next: (response: any) => {
        const thanas = response?.data?.data || [];
        this.businessThanaOptions = thanas.map((t: any) => ({
          label: t.thana,
          value: t.thana,
        }));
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

          // Debug logging for attachment changes
          console.log(`=== ATTACHMENT UPLOADED: ${fieldName} ===`);
          console.log('New value:', res.body.data);
          console.log(
            'Form value after update:',
            this.attachmentInfoForm.get(fieldName)?.value
          );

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
            : typeof value === 'object' && !(value instanceof Date)
            ? this.cleanObject(value)
            : value,
        ])
    );
  }

  onSubmit(): void {
    if (!this.registrationForm.valid) {
      this.markFormGroupTouched(this.registrationForm);
      this.logInvalidFields(this.registrationForm);
      this.alertService.showErrorMessage(
        'Error',
        'Please fill all required fields correctly'
      );
      return;
    }

    const payload = this.prepareRequestPayload();

    if (this.isEditMode) {
      if (!this.hasChanges) {
        this.alertService.showWarningMessage('No changes detected', 'WARNING');
        return;
      }

      const changedFields = this.getChangedFields(this.originalData, payload);

      this.agentRegistration
        .updateAgent(changedFields, this.originalData)
        .subscribe({
          next: (res: any) => {
            this.alertService.showSuccessMessage(res.responseMessage);
            this.router.navigate(['/admin/agent/all']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error?.responseMessage || 'An error occurred',
              err.error?.responseCode || 'ERROR'
            );
          },
        });
    } else {
      this.agentRegistration.onSubmit(payload).subscribe({
        next: (res: any) => this.handleSubmitResponse(res),
        error: (err: any) => this.handleError(err),
      });
    }
  }

  private handleSubmitResponse(res: any): void {
    console.log(res);
    if (res.responseCode.startsWith('S')) {
      this.alertService.showSuccessMessage(
        res.responseMessage,
        res.responseCode
      );
      this.router.navigate(['/admin/agent/all']);
    } else {
      this.alertService.showCommonAlertMessage(
        res.responseMessage || 'Operation failed',
        res.responseCode || 'ERROR'
      );
    }
  }

  private handleError(err: any): void {
    this.alertService.showCommonAlertMessage(
      err.error?.responseMessage || 'An error occurred',
      err.error?.responseCode || 'ERROR'
    );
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
    console.log(businessInfo.businessType, 'business type');

    return {
      userType: UserType.AGENT,
      phoneNo: basicInfo.phone,
      basicInformation: this.cleanObject({
        fullName: basicInfo.fullName,
        email: basicInfo.email,
        occupation: basicInfo.occupation,
        presentDistrict: basicInfo.presentDistrict?.value,
        presentThana: basicInfo.presentThana,
        presentPostalCode: basicInfo.presentPostalcode?.value,
        presentAddress: basicInfo.presentaddress,
        permanentDistrict: basicInfo.permanentDistrict?.value,
        permanentThana: basicInfo.permanentThana,
        permanentPostalCode: basicInfo.permanentPostalcode?.value,
        permanentAddress: basicInfo.permanentaddress,
        nomineeName: nomineeInfo.nomineeName,
        nomineeNidNumber: nomineeInfo.nomineeNID,
        nomineePhoneNo: nomineeInfo.nomineePhone,
        nomineeRelation: nomineeInfo.nomineeRelation,
      }),
      userDetails: this.cleanObject({
        organizationName: businessInfo.businessName,
        businessName: businessInfo.businessName,
        typeOfBusiness: businessInfo.businessType,
        businessDivision: businessInfo.businessDivision,
        businessDistrict: businessInfo.businessDistrict,
        businessThana: businessInfo.businessThana,
        businessAddress: businessInfo.businessAddress,
        introducerWallet: introducerInfo.introducerWallet,
        introducerName: introducerInfo.introducerName,
        introducerId: introducerInfo.introducerNID,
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
        presentThana: basicInfo.presentThana,
        presentPostalCode: basicInfo.presentPostalcode?.value,
        permanentDistrict: basicInfo.permanentDistrict?.value,
        permanentThana: basicInfo.permanentThana,
        permanentPostalCode: basicInfo.permanentPostalcode?.value,
        nidFrontImageData: attachmentInfo.nidFront,
        nidBackImageData: attachmentInfo.nidBack,
        liveSelfieImageData: attachmentInfo.picture,
        signatureImageData: attachmentInfo.signature,
      }),
    };
  }

  // Present Address Methods
  onPresentThanaChange(): void {
    const thana = this.basicInfoForm.get('presentThana')?.value;
    if (!thana) return;

    this.addressService.getPostOffices(thana).subscribe({
      next: (response: any) => {
        const postOffices = response?.data?.data || [];
        this.presentPostOfficeOptions = postOffices.map((po: any) => ({
          label: po.postOffice,
          value: po.postCode,
        }));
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
        const thanas = response?.data?.data || [];
        this.permanentThanaOptions = thanas.map((t: any) => ({
          label: t.thana,
          value: t.thana,
        }));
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
        const postOffices = response?.data?.data || [];
        this.permanentPostOfficeOptions = postOffices.map((po: any) => ({
          label: po.postOffice,
          value: po.postCode,
        }));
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

  async populateFormWithAgentData(agentData: any): Promise<void> {
    // Update validators for attachments in edit mode
    if (this.isEditMode) {
      ['nidFront', 'nidBack', 'picture', 'tradeLicense', 'signature'].forEach(
        (field) => {
          this.attachmentInfoForm.get(field)?.setValidators([]);
          this.attachmentInfoForm.get(field)?.updateValueAndValidity();
        }
      );

      // Make sure read-only fields are disabled
      this.makeFieldsReadOnlyInEditMode();
    }
    if (
      !this.dropdownOptions.GENDER ||
      this.dropdownOptions.GENDER.length === 0
    ) {
      console.error('Gender options not loaded, fetching...');
      await this.fetchDropdownOptions('GENDER').toPromise();
    }
    console.log('Gender options loaded:', this.dropdownOptions.GENDER);

    const occupationOption = this.dropdownOptions.OCCUPATION.find(
      (opt: DropdownOption) =>
        opt.value === agentData.basicInformation?.occupation
    );
    const businessTypeOption = this.dropdownOptions.BUSINESS_TYPE.find(
      (opt: DropdownOption) =>
        opt.value === agentData.userDetails?.typeOfBusiness
    );
    if (this.isEditMode) {
      ['nidFront', 'nidBack', 'picture', 'tradeLicense', 'signature'].forEach(
        (field) => {
          this.attachmentInfoForm.get(field)?.setValidators([]);
          this.attachmentInfoForm.get(field)?.updateValueAndValidity();
        }
      );
    }

    const genderLabel = agentData.ekycData?.gender;
    console.log('Gender from agent data:', genderLabel);

    // Use the helper method for robust gender matching
    const genderOption = this.mapGenderValue(genderLabel);
    console.log('Found gender option:', genderOption);
    console.log('Available gender options:', this.dropdownOptions.GENDER);

    // Basic Info
    this.basicInfoForm.patchValue({
      userType: 'Agent',
      phone: agentData.phoneNo,
      walletNo: agentData.phoneNo,
      fullName: agentData.ekycData?.fullName || '',
      nid: agentData.ekycData?.nid || '',
      email: agentData.basicInformation?.email || '',
      gender: genderOption ? genderOption.value : '',
      occupation: occupationOption ? occupationOption.value : '',
      dob: agentData.ekycData?.dob ? new Date(agentData.ekycData.dob) : null,
      DistributorWalletNo:
        this.distributorList.find(
          (d) => d.value === agentData.userDetails?.distributorWalletNo
        )?.value || null,
      DSRWalletNo:
        this.dsrList.find((d) => d.value === agentData.userDetails?.dsrWalletNo)
          ?.value || null,
      presentaddress: agentData.ekycData?.presentAddress || '',
      permanentaddress: agentData.ekycData?.permanentAddress || '',
      presentDistrict:
        this.districtOptions.find(
          (d) => d.value === agentData.ekycData?.presentDistrict
        ) || null,
      permanentDistrict:
        this.districtOptions.find(
          (d) => d.value === agentData.ekycData?.permanentDistrict
        ) || null,
    });

    // Log the gender value after patching
    console.log(
      'Gender value after patching:',
      this.basicInfoForm.get('gender')?.value
    );
    this.cdr.detectChanges();

    // Present Address
    if (agentData.ekycData?.presentDistrict) {
      const presentDistrictValue = {
        label: agentData.ekycData.presentDistrict,
        value: agentData.ekycData.presentDistrict,
      };
      this.basicInfoForm.patchValue({
        presentDistrict: presentDistrictValue,
      });
      await this.loadThanas('present', presentDistrictValue.value);
      if (agentData.ekycData?.presentThana) {
        this.basicInfoForm.patchValue({
          presentThana: agentData.ekycData.presentThana,
        });
        await this.loadPostOffices('present', agentData.ekycData.presentThana);
        if (agentData.ekycData?.presentPostalCode) {
          const matchingPostalOption = this.presentPostOfficeOptions.find(
            (option) => option.value === agentData.ekycData.presentPostalCode
          );
          this.basicInfoForm.patchValue({
            presentPostalcode: matchingPostalOption || {
              value: agentData.ekycData.presentPostalCode,
            },
          });
        }
      }
    }

    // Permanent Address
    if (agentData.ekycData?.permanentDistrict) {
      const permanentDistrictValue = {
        label: agentData.ekycData.permanentDistrict,
        value: agentData.ekycData.permanentDistrict,
      };
      this.basicInfoForm.patchValue({
        permanentDistrict: permanentDistrictValue,
      });
      await this.loadThanas('permanent', permanentDistrictValue.value);
      if (agentData.ekycData?.permanentThana) {
        this.basicInfoForm.patchValue({
          permanentThana: agentData.ekycData.permanentThana,
        });
        await this.loadPostOffices(
          'permanent',
          agentData.ekycData.permanentThana
        );
        if (agentData.ekycData?.permanentPostalCode) {
          const matchingPostalOption = this.permanentPostOfficeOptions.find(
            (option) => option.value === agentData.ekycData.permanentPostalCode
          );
          this.basicInfoForm.patchValue({
            permanentPostalcode: matchingPostalOption || {
              value: agentData.ekycData.permanentPostalCode,
            },
          });
        }
      }
    }

    // Business Info
    this.businessInfoForm.patchValue({
      businessName: agentData.userDetails?.businessName || '',
      businessAddress: agentData.userDetails?.businessAddress || '',
      businessType: businessTypeOption ? businessTypeOption.value : '',
    });

    if (agentData.userDetails?.businessDivision) {
      const businessDivisionValue = {
        label: agentData.userDetails.businessDivision,
        value: agentData.userDetails.businessDivision,
      };
      this.businessInfoForm.patchValue({
        businessDivision: businessDivisionValue.value,
      });
      console.log(businessDivisionValue.value, 'agent call for division');
      await this.loadBusinessDistricts(businessDivisionValue.value);
      if (agentData.userDetails?.businessDistrict) {
        const businessDistrictValue = {
          label: agentData.userDetails.businessDistrict,
          value: agentData.userDetails.businessDistrict,
        };
        console.log(businessDistrictValue, 'business district values');
        this.businessInfoForm.patchValue({
          businessDistrict: businessDistrictValue.value,
        });
        await this.loadBusinessThanas(businessDistrictValue.value);
        console.log(
          'district value to set the thana ',
          businessDistrictValue.value
        );

        if (agentData.userDetails?.businessThana) {
          console.log('inside the if', agentData.userDetails.businessThana);
          this.setBusinessThanaWithRetry(agentData.userDetails.businessThana);
        }
      }
    }

    // Introducer Info
    this.introducerInfoForm.patchValue({
      introducerWallet: agentData.userDetails?.introducerWallet || '',
      introducerName: agentData.userDetails?.introducerName || '',
      introducerNID: agentData.userDetails?.introducerId || '',
      introducerPhone: agentData.userDetails?.introducerPhone || '',
      introducerRelation: agentData.userDetails?.introducerRelation || '',
    });

    // Nominee Info
    this.nomineeInfoForm.patchValue({
      nomineeName: agentData.basicInformation?.nomineeName || '',
      nomineeNID: agentData.basicInformation?.nomineeNidNumber || '',
      nomineePhone: agentData.basicInformation?.nomineePhoneNo || '',
      nomineeRelation: agentData.basicInformation?.nomineeRelation || '',
    });

    // License Info
    this.licenseInfoForm.patchValue({
      tradeLicenseNumber: agentData.userDetails?.tradeLicenseNumber || '',
      tradeLicenseAuthority: agentData.userDetails?.tradeLicenseAuthority || '',
      tradeLicenseExpiryDate: agentData.userDetails?.tradeLicenseExpiryDate
        ? new Date(agentData.userDetails.tradeLicenseExpiryDate)
        : null,
      taxIdNumber: agentData.userDetails?.taxIdNumber || '',
    });

    // Attachment Info
    this.attachmentInfoForm.patchValue({
      nidFront: agentData.ekycData?.nidFrontImageData || null,
      nidBack: agentData.ekycData?.nidBackImageData || null,
      picture: agentData.ekycData?.liveSelfieImageData || null,
      tradeLicense: agentData.userDetails?.tradeLicenseAttachment || null,
      signature: agentData.ekycData?.signatureImageData || null,
    });

    // Set image previews
    this.imagePreview = {
      nidFront: agentData.ekycData?.nidFrontImageData
        ? this.getImageUrl(agentData.ekycData.nidFrontImageData)
        : '',
      nidBack: agentData.ekycData?.nidBackImageData
        ? this.getImageUrl(agentData.ekycData.nidBackImageData)
        : '',
      picture: agentData.ekycData?.liveSelfieImageData
        ? this.getImageUrl(agentData.ekycData.liveSelfieImageData)
        : '',
      tradeLicense: agentData.userDetails?.tradeLicenseAttachment
        ? this.getImageUrl(agentData.userDetails.tradeLicenseAttachment)
        : '',
      signature: agentData.ekycData?.signatureImageData
        ? this.getImageUrl(agentData.ekycData.signatureImageData)
        : '',
    };
    this.registrationForm.markAsPristine();
    this.registrationForm.markAsUntouched();
  }
  private trackFormChanges(): void {
    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
    }

    if (this.initialFormValues) {
      this.formChangesSubscription = merge(
        this.basicInfoForm.valueChanges,
        this.businessInfoForm.valueChanges,
        this.introducerInfoForm.valueChanges,
        this.nomineeInfoForm.valueChanges,
        this.licenseInfoForm.valueChanges,
        this.attachmentInfoForm.valueChanges
      )
        .pipe(debounceTime(300), distinctUntilChanged())
        .subscribe(() => {
          this.checkForChanges();
        });
    }
  }
  private async loadDependentData(agentData: any): Promise<void> {
    // Load districts
    await this.loadDistricts();

    // Load divisions
    await this.loadDivisions();

    // Load distributor list
    await this.getDistributorList();

    // Load DSR list if distributor is selected
    if (agentData.distributorWalletNo) {
      await this.getDSRList(agentData.distributorWalletNo);
    }

    // Load business district and thana
    if (agentData.businessDivision) {
      await this.onBusinessDivisionChange(agentData.businessDivision);
    }
    if (agentData.businessDistrict) {
      await this.onBusinessDistrictChange();
    }
  }

  private checkForChanges(): void {
    if (!this.isEditMode || !this.originalData || !this.initialFormValues) {
      this.hasChanges = true;
      return;
    }

    const currentData = this.prepareRequestPayload();
    const changedProperties = this.getChangedFields(
      this.originalData,
      currentData
    );
    this.hasChanges = Object.keys(changedProperties).length > 0;

    // Debug logging for change detection
    console.log('=== CHANGE DETECTION RESULT ===');
    console.log('Has changes:', this.hasChanges);
    console.log('Changed properties:', changedProperties);
  }

  private getChangedFields(originalData: any, currentData: any): any {
    const changes: any = {};

    if (!this.initialFormValues) {
      console.warn('Initial form values not set');
      return changes;
    }

    const currentFormValues = {
      basicInfo: this.basicInfoForm.getRawValue(),
      businessInfo: this.businessInfoForm.getRawValue(),
      introducerInfo: this.introducerInfoForm.getRawValue(),
      nomineeInfo: this.nomineeInfoForm.getRawValue(),
      licenseInfo: this.licenseInfoForm.getRawValue(),
      attachmentInfo: this.attachmentInfoForm.getRawValue(),
    };

    // Debug logging
    console.log('=== CHANGE DETECTION DEBUG ===');
    console.log('Initial form values:', this.initialFormValues);
    console.log('Current form values:', currentFormValues);
    console.log('Original data:', originalData);
    console.log('Current data:', currentData);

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
      if (typeof value === 'object' && value?.label) {
        return value.label;
      }
      return value;
    }

    function normalizeDate(value: any): string {
      if (!value) return '';
      const date = new Date(value);
      return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
    }

    const formChanges: any = {
      basicInfo: {},
      businessInfo: {},
      introducerInfo: {},
      nomineeInfo: {},
      licenseInfo: {},
      attachmentInfo: {},
    };

    // Check Basic Info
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

    // Check Business Info
    for (const key of Object.keys(currentFormValues.businessInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.businessInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.businessInfo[key]);
      if (initialValue !== currentValue) {
        formChanges.businessInfo[key] = currentValue;
      }
    }

    // Check Introducer Info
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

    // Check Nominee Info
    console.log('=== NOMINEE INFO CHECK ===');
    for (const key of Object.keys(currentFormValues.nomineeInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.nomineeInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.nomineeInfo[key]);
      console.log(`Nominee ${key}:`, {
        initialValue,
        currentValue,
        changed: initialValue !== currentValue,
      });
      if (initialValue !== currentValue) {
        formChanges.nomineeInfo[key] = currentValue;
      }
    }
    console.log('Nominee form changes:', formChanges.nomineeInfo);

    // Check License Info
    for (const key of Object.keys(currentFormValues.licenseInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.licenseInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.licenseInfo[key]);
      if (key === 'tradeLicenseExpiryDate') {
        if (normalizeDate(initialValue) !== normalizeDate(currentValue)) {
          formChanges.licenseInfo[key] = currentValue;
        }
      } else if (initialValue !== currentValue) {
        formChanges.licenseInfo[key] = currentValue;
      }
    }

    // Check Attachment Info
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

    // Map formChanges to API payload structure
    if (
      Object.keys(formChanges.basicInfo).length > 0 ||
      Object.keys(formChanges.businessInfo).length > 0 ||
      Object.keys(formChanges.introducerInfo).length > 0 ||
      Object.keys(formChanges.nomineeInfo).length > 0 ||
      Object.keys(formChanges.licenseInfo).length > 0 ||
      Object.keys(formChanges.attachmentInfo).length > 0
    ) {
      const basicInfoChanges: any = {};
      const userDetailsChanges: any = {};
      const ekycDataChanges: any = {};

      // Map basicInfo changes (exclude address fields to avoid duplication)
      // Note: phone, nid, and dob are read-only in edit mode, so we don't include them in changes
      if (formChanges.basicInfo.phone && !this.isEditMode) {
        changes.phoneNo = currentData.phoneNo;
      }
      if (formChanges.basicInfo.fullName) {
        basicInfoChanges.fullName = currentData.basicInformation.fullName;
        ekycDataChanges.fullName = currentData.ekycData.fullName;
      }
      if (formChanges.basicInfo.email) {
        basicInfoChanges.email = currentData.basicInformation.email;
      }
      if (formChanges.basicInfo.gender) {
        ekycDataChanges.gender = normalizeValue(
          currentFormValues.basicInfo.gender
        );
      }
      if (formChanges.basicInfo.nid && !this.isEditMode) {
        ekycDataChanges.nid = currentData.ekycData.nid;
      }
      if (formChanges.basicInfo.dob && !this.isEditMode) {
        ekycDataChanges.dob = currentData.ekycData.dob;
      }
      if (formChanges.basicInfo.occupation) {
        basicInfoChanges.occupation = currentData.basicInformation.occupation;
      }
      if (formChanges.basicInfo.DistributorWalletNo) {
        userDetailsChanges.distributorWalletNo =
          currentData.userDetails.distributorWalletNo;
      }
      if (formChanges.basicInfo.DSRWalletNo) {
        userDetailsChanges.dsrWalletNo = currentData.userDetails.dsrWalletNo;
      }

      // Map address fields only to ekycDataChanges
      if (formChanges.basicInfo.presentaddress) {
        ekycDataChanges.presentAddress = currentData.ekycData.presentAddress;
      }
      if (formChanges.basicInfo.presentDistrict) {
        ekycDataChanges.presentDistrict = currentData.ekycData.presentDistrict;
      }
      if (formChanges.basicInfo.presentThana) {
        ekycDataChanges.presentThana = currentData.ekycData.presentThana;
      }
      if (formChanges.basicInfo.presentPostalcode) {
        ekycDataChanges.presentPostalCode =
          currentData.ekycData.presentPostalCode;
      }
      if (formChanges.basicInfo.permanentaddress) {
        ekycDataChanges.permanentAddress =
          currentData.ekycData.permanentAddress;
      }
      if (formChanges.basicInfo.permanentDistrict) {
        ekycDataChanges.permanentDistrict =
          currentData.ekycData.permanentDistrict;
      }
      if (formChanges.basicInfo.permanentThana) {
        ekycDataChanges.permanentThana = currentData.ekycData.permanentThana;
      }
      if (formChanges.basicInfo.permanentPostalcode) {
        ekycDataChanges.permanentPostalCode =
          currentData.ekycData.permanentPostalCode;
      }

      // Map businessInfo changes
      if (formChanges.businessInfo.businessName) {
        userDetailsChanges.businessName = currentData.userDetails.businessName;
        userDetailsChanges.organizationName =
          currentData.userDetails.organizationName;
      }
      if (formChanges.businessInfo.businessType) {
        userDetailsChanges.typeOfBusiness =
          currentData.userDetails.typeOfBusiness;
      }
      if (formChanges.businessInfo.businessAddress) {
        userDetailsChanges.businessAddress =
          currentData.userDetails.businessAddress;
      }
      if (formChanges.businessInfo.businessDivision) {
        userDetailsChanges.businessDivision =
          currentData.userDetails.businessDivision;
      }
      if (formChanges.businessInfo.businessDistrict) {
        userDetailsChanges.businessDistrict =
          currentData.userDetails.businessDistrict;
      }
      if (formChanges.businessInfo.businessThana) {
        userDetailsChanges.businessThana =
          currentData.userDetails.businessThana;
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

      // Map nomineeInfo changes
      console.log('=== NOMINEE MAPPING ===');
      console.log('Nominee form changes:', formChanges.nomineeInfo);
      console.log(
        'Current data basicInformation:',
        currentData.basicInformation
      );

      if (formChanges.nomineeInfo.nomineeName) {
        basicInfoChanges.nomineeName = currentData.basicInformation.nomineeName;
        console.log('Mapped nomineeName:', basicInfoChanges.nomineeName);
      }
      if (formChanges.nomineeInfo.nomineeNID) {
        basicInfoChanges.nomineeNidNumber =
          currentData.basicInformation.nomineeNidNumber;
        console.log(
          'Mapped nomineeNidNumber:',
          basicInfoChanges.nomineeNidNumber
        );
      }
      if (formChanges.nomineeInfo.nomineePhone) {
        basicInfoChanges.nomineePhoneNo =
          currentData.basicInformation.nomineePhoneNo;
        console.log('Mapped nomineePhoneNo:', basicInfoChanges.nomineePhoneNo);
      }
      if (formChanges.nomineeInfo.nomineeRelation) {
        basicInfoChanges.nomineeRelation =
          currentData.basicInformation.nomineeRelation;
      }

      // Map licenseInfo changes
      if (formChanges.licenseInfo.tradeLicenseNumber) {
        userDetailsChanges.tradeLicenseNumber =
          currentData.userDetails.tradeLicenseNumber;
      }
      if (formChanges.licenseInfo.tradeLicenseAuthority) {
        userDetailsChanges.tradeLicenseAuthority =
          currentData.userDetails.tradeLicenseAuthority;
      }
      if (formChanges.licenseInfo.tradeLicenseExpiryDate) {
        userDetailsChanges.tradeLicenseExpiryDate =
          currentData.userDetails.tradeLicenseExpiryDate;
      }
      if (formChanges.licenseInfo.taxIdNumber) {
        userDetailsChanges.taxIdNumber = currentData.userDetails.taxIdNumber;
      }

      // Map attachmentInfo changes
      const attachmentChanges: any = {};
      ['nidFront', 'nidBack', 'picture', 'tradeLicense', 'signature'].forEach(
        (field) => {
          const formField =
            field === 'picture'
              ? 'liveSelfieImageData'
              : field === 'tradeLicense'
              ? 'tradeLicenseAttachment'
              : field === 'signature'
              ? 'signatureImageData'
              : `${field}ImageData`;

          // Get the correct data source for comparison
          const originalDataSource =
            field === 'tradeLicense' ? 'userDetails' : 'ekycData';
          const currentDataSource =
            field === 'tradeLicense' ? 'userDetails' : 'ekycData';

          const originalValue = normalizeValue(
            originalData[originalDataSource]?.[formField]
          );
          const currentValue = normalizeValue(
            currentData[currentDataSource][formField]
          );

          console.log(`=== ATTACHMENT CHANGE CHECK: ${field} ===`);
          console.log('Original value:', originalValue);
          console.log('Current value:', currentValue);
          console.log('Changed:', originalValue !== currentValue);

          if (originalValue !== currentValue) {
            attachmentChanges[formField] =
              currentData[currentDataSource][formField];
          }
        }
      );

      if (Object.keys(basicInfoChanges).length > 0) {
        changes.basicInformation = basicInfoChanges;
      }
      if (Object.keys(userDetailsChanges).length > 0) {
        changes.userDetails = userDetailsChanges;
      }
      // Separate attachment changes by their target location
      const ekycAttachmentChanges: any = {};
      const userDetailsAttachmentChanges: any = {};

      Object.keys(attachmentChanges).forEach((key) => {
        if (key === 'tradeLicenseAttachment') {
          userDetailsAttachmentChanges[key] = attachmentChanges[key];
        } else {
          ekycAttachmentChanges[key] = attachmentChanges[key];
        }
      });

      if (
        Object.keys(ekycDataChanges).length > 0 ||
        Object.keys(ekycAttachmentChanges).length > 0
      ) {
        changes.ekycData = { ...ekycDataChanges, ...ekycAttachmentChanges };
      }

      if (Object.keys(userDetailsAttachmentChanges).length > 0) {
        if (!changes.userDetails) {
          changes.userDetails = {};
        }
        changes.userDetails = {
          ...changes.userDetails,
          ...userDetailsAttachmentChanges,
        };
      }
    }

    return this.cleanObject(changes);
  }
  public isFormValid(form: FormGroup): boolean {
    // In edit mode, we need to check if the form is valid considering disabled controls
    if (this.isEditMode) {
      // Enable all controls temporarily to check validity
      const disabledControls: { [key: string]: boolean } = {};

      // Store which controls were disabled
      Object.keys(form.controls).forEach((key) => {
        const control = form.get(key);
        if (control?.disabled) {
          disabledControls[key] = true;
          control.enable();
        }
      });

      const isValid = form.valid;

      // Re-disable the controls that were disabled
      Object.keys(disabledControls).forEach((key) => {
        const control = form.get(key);
        if (control) {
          control.disable();
        }
      });

      return isValid && this.hasChanges;
    }

    // In create mode, just check if form is valid
    return form.valid;
  }

  private markFormGroupTouched(form: FormGroup): void {
    Object.keys(form.controls).forEach((key) => {
      form.get(key)?.markAsTouched();
    });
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
          // Trigger form update to set businessThana if already patched
          const currentThana =
            this.businessInfoForm.get('businessThana')?.value;
          if (currentThana && typeof currentThana === 'string') {
            this.setBusinessThanaWithRetry(currentThana);
          }
        })
      )
    );
  }

  private setBusinessThanaWithRetry(
    thanaValue: string,
    maxRetries = 3,
    retryInterval = 100
  ): void {
    console.log('called to set business thana');
    const attemptSetThana = (retries: number) => {
      const matchingThana = this.businessThanaOptions.find(
        (option) => option.value === thanaValue
      );
      console.log('matching thana found', matchingThana);
      if (matchingThana) {
        this.businessInfoForm.patchValue({
          businessThana: matchingThana.value,
        });
        this.businessInfoForm.get('businessThana')?.updateValueAndValidity();
        console.log('Business Thana set successfully:', matchingThana.value);
      } else if (retries > 0) {
        console.warn(`Retrying to set businessThana (${retries} retries left)`);
        setTimeout(() => attemptSetThana(retries - 1), retryInterval);
      } else {
        console.warn(
          `No matching thana found for ${thanaValue}, setting raw value`
        );
        this.businessInfoForm.patchValue({
          businessThana: thanaValue,
        });
      }
    };

    attemptSetThana(maxRetries);
  }
}
