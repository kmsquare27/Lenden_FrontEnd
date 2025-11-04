import { NgClass, NgFor, NgIf } from '@angular/common';
import {
  Component,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChildren,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import * as saveAs from 'file-saver';
import moment from 'moment';
import { DialogModule } from 'primeng/dialog';
import { FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import { merge, Subject, of, forkJoin, Observable } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  filter,
  take,
  takeUntil,
  tap,
  catchError,
  switchMap,
  map,
} from 'rxjs/operators';
import { FileService } from 'src/app/core/services/file.service';
import {
  removeNullAndUndefined,
  UserType,
} from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AddressServiceService } from 'src/app/shared/services/address-service.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DropDownServiceService } from 'src/app/shared/services/drop-down-service.service';
import { NidlengthvalidationService } from 'src/app/shared/services/nidlengthvalidation.service';
import { AgeValidatorService } from 'src/app/shared/validators/age.validator';
import { UIComponentModule } from 'src/app/uicomponent/uicomponent.module';
import { MerchantDetailsService } from '../merchant-details/merchant-details.service';
import { MerchantService } from '../merchant.service';
import { CategoryService } from '../../config-setup/category/category.service';
import { TypeService } from '../../config-setup/type/type.service';
import { SubTypeService } from '../../config-setup/subtype/subtype.service';

interface DropdownOption {
  label: string;
  value: string;
}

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
export class MerchantRegistrationComponent implements OnInit, OnDestroy {
  basicInfoForm!: FormGroup;
  businessInfoForm!: FormGroup;
  bankInfoForm!: FormGroup;
  nomineeInfoForm!: FormGroup;
  introducerInfoForm!: FormGroup;
  licenseInfoForm!: FormGroup;
  attachmentInfoForm!: FormGroup;

  registrationForm!: FormGroup;

  isEditMode = false;
  merchantId: string | null = null;
  originalData: any = null;
  currentStep = 0;
  steps = [
    'Basic Information',
    'Business Information',
    'Bank Information',
    'Introducer Information',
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
  // Category, Type, SubType dropdown options
  categoryOptions: any[] = [];
  typeOptions: any[] = [];
  subTypeOptions: any[] = [];
  // Branch and Counter dropdown options
  headOfficeOptions: any[] = [];
  branchOfficeOptions: any[] = [];
  selectedCategoryCode: string = '';
  dropdownOptions: any = {
    GENDER: [],
    OCCUPATION: [],
    BUSINESS_TYPE: [],
  };
  defaultCalendarDate = moment().subtract(18, 'years').toDate();
  bankList: { label: string; value: string }[] = [];
  branchList: { label: string; value: string; routingNumber?: string }[] = [];
  bankInfo: any = null;
  previousBankInfo: any = null;

  $unsubscribe = new Subject<boolean>();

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
    signature: '',
  };
  BusinessDistrict: { label: string; value: string }[] = [];

  @ViewChildren('nidFront, nidBack, picture, tradeLicense, signature')
  fileUploads!: QueryList<any>;

  showBulkUploadResult = false;
  bulkUploadResult: any = null;
  hasChanges: boolean = false;
  isReverted = false;
  formChangesSubscription: any;
  private initialFormValues: any = null;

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
    private activatedRoute: ActivatedRoute,
    private merchantDetailsService: MerchantDetailsService,
    private categoryService: CategoryService,
    private typeService: TypeService,
    private subTypeService: SubTypeService
  ) {}

  ngOnInit(): void {
    this.initializeForms();
    this.loadInitialData();
  }

  // private setAttachmentValidators(required: boolean): void {
  //   const attachmentControls = this.attachmentInfoForm.controls;
  //   Object.keys(attachmentControls).forEach((controlName) => {
  //     const control = attachmentControls[controlName];
  //     if (required) {
  //       control.setValidators(Validators.required);
  //     } else {
  //       control.clearValidators();
  //     }
  //     control.updateValueAndValidity();
  //   });
  // }

  private initializeForms(): void {
    this.basicInfoForm = this.fb.group({
      userType: ['Merchant'],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      walletNo: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]],
      fullName: ['', Validators.required],
      occupation: ['', Validators.required],
      gender: ['', Validators.required],
      category: ['', Validators.required],
      type: ['', Validators.required],
      subType: ['', Validators.required],
      headOffice: [''],
      branchOffice: [''],
      nid: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]+$'),
          this.nidlengthValidator.nidLengthValidator(),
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
      businessDivision: ['', Validators.required],
      businessDistrict: ['', Validators.required],
      businessThana: ['', Validators.required],
    });

    this.bankInfoForm = this.fb.group({
      accountNumber: [''],
      accountName: [''],
      bankName: [''],
      branchName: [''],
      routingNumber: [''],

      // accountNumber: ['', Validators.required],
      // accountName: ['', Validators.required],
      // bankName: ['', Validators.required],
      // branchName: ['', Validators.required],
      // routingNumber: ['', Validators.required],
    });

    this.introducerInfoForm = this.fb.group({
      introducerWallet: [
        '',
        [Validators.required, Validators.pattern('^[0-9]{11}$')],
      ],
      introducerName: ['', Validators.required],
      introducerNID: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]+$'),
          this.nidlengthValidator.nidLengthValidator(),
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
          this.nidlengthValidator.nidLengthValidator(),
        ],
      ],
      nomineePhone: ['', [Validators.pattern('^[0-9]{11}$')]],
      nomineeRelation: [''],

      // nomineeName: ['', Validators.required],
      // nomineeNID: [
      //   '',
      //   [
      //     Validators.required,
      //     Validators.pattern('^[0-9]+$'),
      //     this.nidlengthValidator.nidLengthValidator(),
      //   ],
      // ],
      // nomineePhone: [
      //   '',
      //   [Validators.required, Validators.pattern('^[0-9]{11}$')],
      // ],
      // nomineeRelation: ['', Validators.required],
    });

    this.licenseInfoForm = this.fb.group({
      tradeLicenseNumber: ['', Validators.required],
      tradeLicenseAuthority: ['', Validators.required],
      taxIdNumber: [''],
      // taxIdNumber: ['', Validators.required],
      tradeLicenseExpiryDate: [null, Validators.required],
    });

    this.attachmentInfoForm = this.fb.group({
      nidFront: [null, Validators.required],
      nidBack: [null, Validators.required],
      tradeLicense: [null, Validators.required],
      picture: [null, Validators.required],
      signature: [null, Validators.required],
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
      divisions: this.addressService.getDivisions().pipe(
        catchError((error) => {
          console.error('Failed to load divisions:', error);
          return of({ data: [] }); // Return empty array on error
        })
      ),
      bankList: this.dropdownservice.getBankList().pipe(
        catchError((error) => {
          console.error('Failed to load bank list:', error);
          return of({ data: [] }); // Return empty array on error
        })
      ),
      categories: this.categoryService.list().pipe(
        catchError((error) => {
          console.error('Failed to load categories:', error);
          return of({ body: { data: [] } }); // Return empty array on error
        })
      ),
      types: this.typeService.list().pipe(
        catchError((error) => {
          console.error('Failed to load types:', error);
          return of({ body: { data: [] } }); // Return empty array on error
        })
      ),
      ...Object.keys(this.dropdownOptions).reduce((acc, type) => {
        acc[type] = this.dropdownservice.getDropdownData(type).pipe(
          catchError((error) => {
            console.error(`Failed to load ${type}:`, error);
            return of({ data: [] }); // Return empty array on error
          })
        );
        return acc;
      }, {} as any),
    };

    forkJoin(dataRequests)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (results: any) => {
          // Process districts
          if (Array.isArray(results.districts?.data)) {
            this.districtOptions = results.districts.data.map(
              (district: any) => ({
                label: district.district,
                value: district.district,
              })
            );
          } else {
            console.warn(
              'Districts data format is not as expected:',
              results.districts
            );
            this.districtOptions = [];
          }

          // Process divisions
          if (Array.isArray(results.divisions?.data)) {
            this.divisionOptions = results.divisions.data.map(
              (division: any) => ({
                label: division.division,
                value: division.division,
              })
            );
          } else {
            console.warn(
              'Divisions data format is not as expected:',
              results.divisions
            );
            this.divisionOptions = [];
          }

          // Process bank list
          if (Array.isArray(results.bankList?.data)) {
            this.bankList = results.bankList.data.map((bank: any) => ({
              label: bank.bankName,
              value: bank.bankName,
            }));
          } else {
            console.warn(
              'Bank list data format is not as expected:',
              results.bankList
            );
            this.bankList = [];
          }

          // Process categories
          if (results.categories?.data) {
            this.categoryOptions = results.categories.data.map(
              (category: any) => ({
                label: category.categoryName,
                value: category.id,
                ...category,
              })
            );
          }

          // Process types
          if (results.types?.data) {
            this.typeOptions = results.types.data.map((type: any) => ({
              label: type.typeName,
              value: type.id,
              ...type,
            }));
          }

          // Process other dropdown options (GENDER, OCCUPATION, BUSINESS_TYPE)
          Object.keys(this.dropdownOptions).forEach((type) => {
            if (results[type]?.data) {
              this.dropdownOptions[type] = results[type].data.map(
                (item: any) => ({
                  label: item.value,
                  value: item.key,
                })
              );
            }
          });

          const mobile = this.activatedRoute.snapshot.params['mobile'];
          if (mobile) {
            this.isEditMode = true;
            this.loadMerchantData(mobile);
          }
        },
        error: (error) => {
          console.error('Error loading initial data:', error);
          // this.alertService.showWarningMessage(
          //   'Some initial data failed to load',
          //   'ERROR'
          // );
        },
      });
  }

  private loadMerchantData(mobile: string): void {
    this.merchantDetailsService.getMerchantDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.originalData = removeNullAndUndefined(res.body.data);
          this.populateFormWithMerchantData(this.originalData)
            .pipe(takeUntil(this.$unsubscribe))
            .subscribe({
              next: () => {
                // Make fields read-only in edit mode
                this.makeFieldsReadOnlyInEditMode();
                this.getMerchantBankList(mobile);
                this.trackFormChanges();
              },
              error: (err) => {
                console.error('Error populating merchant data:', err);
                this.alertService.showErrorMessage(
                  'Failed to load merchant details',
                  'ERROR'
                );
              },
            });
          const attachments = res.body.data.attachments;
          this.imagePreview = {
            nidFront: attachments.nidFrontUrl,
            nidBack: attachments.nidBackUrl,
            tradeLicense: attachments.tradeLicenseUrl,
            picture: attachments.pictureUrl,
            signature: attachments.signatureUrl,
          };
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

  private mapGenderValue(genderValue: string): string {
    if (!genderValue) return '';

    // Ensure dropdown options are loaded
    if (!this.dropdownOptions.GENDER.length) {
      return '';
    }

    // Try exact match first (label or value)
    const exactMatch = this.dropdownOptions.GENDER.find(
      (opt: DropdownOption) =>
        opt.label?.toLowerCase() === genderValue?.toLowerCase() ||
        opt.value?.toLowerCase() === genderValue?.toLowerCase()
    );
    if (exactMatch) {
      return exactMatch.value;
    }

    // Try partial match
    const partialMatch = this.dropdownOptions.GENDER.find(
      (opt: DropdownOption) =>
        opt.label?.toLowerCase().includes(genderValue?.toLowerCase()) ||
        opt.value?.toLowerCase().includes(genderValue?.toLowerCase())
    );
    if (partialMatch) {
      return partialMatch.value;
    }

    // Handle common variations
    const genderLower = genderValue?.toLowerCase();
    if (genderLower === 'male' || genderLower === 'm') {
      const maleOption = this.dropdownOptions.GENDER.find(
        (opt: DropdownOption) =>
          opt.label?.toLowerCase().includes('male') ||
          opt.value?.toLowerCase().includes('male')
      );
      if (maleOption) return maleOption.value;
    } else if (genderLower === 'female' || genderLower === 'f') {
      const femaleOption = this.dropdownOptions.GENDER.find(
        (opt: DropdownOption) =>
          opt.label?.toLowerCase().includes('female') ||
          opt.value?.toLowerCase().includes('female')
      );
      if (femaleOption) return femaleOption.value;
    } else if (genderLower === 'other' || genderLower === 'o') {
      const otherOption = this.dropdownOptions.GENDER.find(
        (opt: DropdownOption) =>
          opt.label?.toLowerCase().includes('other') ||
          opt.value?.toLowerCase().includes('other')
      );
      if (otherOption) return otherOption.value;
    }

    return '';
  }

  private makeFieldsReadOnlyInEditMode(): void {
    if (this.isEditMode) {
      // Disable phone, NID, and DOB fields in edit mode if not reverted
      if (!this.isReverted) {
        this.basicInfoForm.get('phone')?.disable();
        this.basicInfoForm.get('nid')?.disable();
        this.basicInfoForm.get('dob')?.disable();
      } else {
        this.basicInfoForm.get('phone')?.enable({ emitEvent: false });
        this.basicInfoForm.get('nid')?.enable({ emitEvent: false });
        this.basicInfoForm.get('dob')?.enable({ emitEvent: false });
        this.basicInfoForm
          .get('phone')
          ?.valueChanges.pipe(takeUntil(this.$unsubscribe))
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
      }
    }
  }

  private populateFormWithMerchantData(merchantData: any): Observable<void> {
    // Set isReverted based on userLevel
    this.isReverted = merchantData.ekycData?.userLevel === 5;

    const genderOption = this.mapGenderValue(merchantData.ekycData?.gender);

    const occupationOption = this.dropdownOptions.OCCUPATION.find(
      (opt: DropdownOption) =>
        opt.label === merchantData.basicInformation?.occupation ||
        opt.value === merchantData.basicInformation?.occupation
    );

    const businessTypeOption = this.dropdownOptions.BUSINESS_TYPE.find(
      (opt: DropdownOption) =>
        opt.label === merchantData.userDetails?.typeOfBusiness ||
        opt.value === merchantData.userDetails?.typeOfBusiness
    );

    // Patch basic info form
    this.basicInfoForm.patchValue({
      userType: UserType.MERCHANT,
      phone: merchantData.phoneNo,
      walletNo: merchantData.phoneNo,
      fullName: merchantData.ekycData?.fullName || '',
      occupation: occupationOption?.value || null,
      gender: genderOption || null,
      category: merchantData.userDetails?.merchantCategory || null,
      type: merchantData.userDetails?.merchantTypeId || null,
      subType: merchantData.userDetails?.merchantSubtypeId || null,
      // headOffice and branchOffice will be set in loadCategoryRelatedData after options are loaded
      nid: merchantData.ekycData?.nid || '',
      email: merchantData.basicInformation?.email || '',
      dob: merchantData.ekycData?.dob
        ? new Date(merchantData.ekycData.dob)
        : null,
      presentaddress: merchantData.ekycData?.presentAddress || '',
      permanentaddress: merchantData.ekycData?.permanentAddress || '',
    });

    // Patch other forms
    this.businessInfoForm.patchValue({
      businessName: merchantData.userDetails?.businessName || '',
      businessType: businessTypeOption?.value || null,
      businessAddress: merchantData.userDetails?.businessAddress || '',
    });

    this.introducerInfoForm.patchValue({
      introducerWallet: merchantData.userDetails?.introducerWallet || '',
      introducerName: merchantData.userDetails?.introducerName || '',
      introducerNID: merchantData.userDetails?.introducerId || '',
      introducerPhone: merchantData.userDetails?.introducerPhone || '',
      introducerRelation: merchantData.userDetails?.introducerRelation || '',
    });

    this.nomineeInfoForm.patchValue({
      nomineeName: merchantData.basicInformation?.nomineeName || '',
      nomineeNID: merchantData.basicInformation?.nomineeNidNumber || '',
      nomineePhone: merchantData.basicInformation?.nomineePhoneNo || '',
      nomineeRelation: merchantData.basicInformation?.nomineeRelation || '',
    });

    this.licenseInfoForm.patchValue({
      tradeLicenseNumber: merchantData.userDetails?.tradeLicenseNumber || '',
      tradeLicenseAuthority:
        merchantData.userDetails?.tradeLicenseAuthority || '',
      taxIdNumber: merchantData.userDetails?.taxIdNumber || '',
      tradeLicenseExpiryDate: merchantData.userDetails?.tradeLicenseExpiryDate
        ? new Date(merchantData.userDetails.tradeLicenseExpiryDate)
        : null,
    });

    this.attachmentInfoForm.patchValue({
      nidFront: merchantData.ekycData?.nidFrontImageData || null,
      nidBack: merchantData.ekycData?.nidBackImageData || null,
      tradeLicense: merchantData.userDetails?.tradeLicenseAttachment || null,
      picture: merchantData.ekycData?.liveSelfieImageData || null,
      signature: merchantData.ekycData?.signatureImageData || null,
    });

    // Set image previews
    this.setImagePreviews(merchantData);

    // Build cascading API calls using RxJS
    const addressCalls$ = this.loadAddressData(merchantData);
    const businessLocationCalls$ = this.loadBusinessLocationData(merchantData);
    const subtypeCalls$ = this.loadSubtypeData(merchantData);
    const categoryRelatedCalls$ = this.loadCategoryRelatedData(merchantData);

    // Execute all cascading calls in parallel and finalize
    return forkJoin({
      address: addressCalls$,
      business: businessLocationCalls$,
      subtype: subtypeCalls$,
      categoryRelated: categoryRelatedCalls$,
    }).pipe(
      tap(() => {
        // Store initial form values after all data is loaded
        this.initialFormValues = {
          basicInfo: this.basicInfoForm.getRawValue(),
          businessInfo: this.businessInfoForm.getRawValue(),
          bankInfo: this.bankInfoForm.getRawValue(),
          introducerInfo: this.introducerInfoForm.getRawValue(),
          nomineeInfo: this.nomineeInfoForm.getRawValue(),
          licenseInfo: this.licenseInfoForm.getRawValue(),
          attachmentInfo: this.attachmentInfoForm.getRawValue(),
        };

        // Mark all forms as pristine
        this.markAllFormsAsPristine();
      }),
      map(() => void 0)
    );
  }

  private setImagePreviews(merchantData: any): void {
    const imageMap = {
      nidFront: merchantData.ekycData?.nidFrontImageData,
      nidBack: merchantData.ekycData?.nidBackImageData,
      tradeLicense: merchantData.userDetails?.tradeLicenseAttachment,
      picture: merchantData.ekycData?.liveSelfieImageData,
      signature: merchantData.ekycData?.signatureImageData,
    };

    Object.entries(imageMap).forEach(([key, imageData]) => {
      if (imageData) {
        this.imagePreview[key] = this.getImageUrl(imageData);
      }
    });
  }

  private loadAddressData(merchantData: any): Observable<any> {
    const presentAddressData$ = this.loadPresentAddress(merchantData);
    const permanentAddressData$ = this.loadPermanentAddress(merchantData);

    return forkJoin({
      present: presentAddressData$,
      permanent: permanentAddressData$,
    });
  }

  private loadPresentAddress(merchantData: any): Observable<any> {
    if (!merchantData.ekycData?.presentDistrict) {
      return of(null);
    }

    const presentDistrictValue = {
      label: merchantData.ekycData.presentDistrict,
      value: merchantData.ekycData.presentDistrict,
    };

    this.basicInfoForm.patchValue({
      presentDistrict: presentDistrictValue,
    });

    return this.addressService.getThanas(presentDistrictValue.value).pipe(
      tap((response: any) => {
        const thanas = response?.data?.data || [];
        this.presentThanaOptions = thanas.map((t: any) => ({
          label: t.thana,
          value: t.thana,
        }));

        if (merchantData.ekycData?.presentThana) {
          this.basicInfoForm.patchValue({
            presentThana: merchantData.ekycData.presentThana,
          });
        }
      }),
      switchMap(() => {
        if (merchantData.ekycData?.presentThana) {
          return this.addressService
            .getPostOffices(merchantData.ekycData.presentThana)
            .pipe(
              tap((response: any) => {
                const postOffices = response?.data?.data || [];
                this.presentPostOfficeOptions = postOffices.map((p: any) => ({
                  label: p.postOffice,
                  value: p.postCode,
                }));

                if (merchantData.ekycData?.presentPostalCode) {
                  const matchingPostalOption =
                    this.presentPostOfficeOptions.find(
                      (option) =>
                        option.value === merchantData.ekycData.presentPostalCode
                    );
                  this.basicInfoForm.patchValue({
                    presentPostalcode: matchingPostalOption || {
                      value: merchantData.ekycData.presentPostalCode,
                    },
                  });
                }
              })
            );
        }
        return of(null);
      }),
      catchError((error) => {
        console.error('Error loading present address data:', error);
        return of(null);
      })
    );
  }

  private loadPermanentAddress(merchantData: any): Observable<any> {
    if (!merchantData.ekycData?.permanentDistrict) {
      return of(null);
    }

    const permanentDistrictValue = {
      label: merchantData.ekycData.permanentDistrict,
      value: merchantData.ekycData.permanentDistrict,
    };

    this.basicInfoForm.patchValue({
      permanentDistrict: permanentDistrictValue,
    });

    return this.addressService.getThanas(permanentDistrictValue.value).pipe(
      tap((response: any) => {
        const thanas = response?.data?.data || [];
        this.permanentThanaOptions = thanas.map((t: any) => ({
          label: t.thana,
          value: t.thana,
        }));

        if (merchantData.ekycData?.permanentThana) {
          this.basicInfoForm.patchValue({
            permanentThana: merchantData.ekycData.permanentThana,
          });
        }
      }),
      switchMap(() => {
        if (merchantData.ekycData?.permanentThana) {
          return this.addressService
            .getPostOffices(merchantData.ekycData.permanentThana)
            .pipe(
              tap((response: any) => {
                const postOffices = response?.data?.data || [];
                this.permanentPostOfficeOptions = postOffices.map((p: any) => ({
                  label: p.postOffice,
                  value: p.postCode,
                }));

                if (merchantData.ekycData?.permanentPostalCode) {
                  const matchingPostalOption =
                    this.permanentPostOfficeOptions.find(
                      (option) =>
                        option.value ===
                        merchantData.ekycData.permanentPostalCode
                    );
                  this.basicInfoForm.patchValue({
                    permanentPostalcode: matchingPostalOption || {
                      value: merchantData.ekycData.permanentPostalCode,
                    },
                  });
                }
              })
            );
        }
        return of(null);
      }),
      catchError((error) => {
        console.error('Error loading permanent address data:', error);
        return of(null);
      })
    );
  }

  private loadBusinessLocationData(merchantData: any): Observable<any> {
    if (!merchantData.userDetails?.businessDivision) {
      return of(null);
    }

    const businessDivisionValue = {
      label: merchantData.userDetails.businessDivision,
      value: merchantData.userDetails.businessDivision,
    };

    this.businessInfoForm.patchValue({
      businessDivision: businessDivisionValue,
    });

    return this.addressService
      .getDistrictListunderDivision(businessDivisionValue.value)
      .pipe(
        tap((response: any) => {
          const districts = response?.data || [];
          this.BusinessDistrict = districts.map((d: any) => ({
            label: d.district,
            value: d.district,
          }));

          if (merchantData.userDetails?.businessDistrict) {
            const businessDistrictValue = {
              label: merchantData.userDetails.businessDistrict,
              value: merchantData.userDetails.businessDistrict,
            };
            this.businessInfoForm.patchValue({
              businessDistrict: businessDistrictValue,
            });
          }
        }),
        switchMap(() => {
          if (merchantData.userDetails?.businessDistrict) {
            return this.addressService
              .getThanas(merchantData.userDetails.businessDistrict)
              .pipe(
                tap((response: any) => {
                  const thanas = response?.data?.data || [];
                  this.businessThanaOptions = thanas.map((t: any) => ({
                    label: t.thana,
                    value: t.thana,
                  }));

                  if (merchantData.userDetails?.businessThana) {
                    const businessThanaValue = {
                      label: merchantData.userDetails.businessThana,
                      value: merchantData.userDetails.businessThana,
                    };
                    this.businessInfoForm.patchValue({
                      businessThana: businessThanaValue,
                    });
                  }
                })
              );
          }
          return of(null);
        }),
        catchError((error) => {
          console.error('Error loading business location data:', error);
          return of(null);
        })
      );
  }

  private loadSubtypeData(merchantData: any): Observable<any> {
    if (!merchantData.userDetails?.merchantTypeId) {
      return of(null);
    }

    return this.subTypeService
      .listByTypeId(merchantData.userDetails.merchantTypeId)
      .pipe(
        tap((response: any) => {
          if (response?.data && Array.isArray(response.data)) {
            this.subTypeOptions = response.data.map((subType: any) => ({
              label: subType.subtypeName,
              value: subType.id,
              ...subType,
            }));
          } else {
            this.subTypeOptions = [];
          }
        }),
        catchError((error) => {
          console.error('Error loading subtype data:', error);
          this.subTypeOptions = [];
          return of(null);
        })
      );
  }

  private loadCategoryRelatedData(merchantData: any): Observable<any> {
    if (!merchantData.userDetails?.merchantCategory) {
      return of(null);
    }

    // Find the selected category to get its code
    const selectedCategory = this.categoryOptions.find(
      (c) => c.value === merchantData.userDetails.merchantCategory
    );
    this.selectedCategoryCode = selectedCategory?.categoryCode || '';

    // Load head office list if category code is BRANCH_OFFICE
    if (this.selectedCategoryCode === 'BRANCH_OFFICE') {
      return this.merchantService.getMerchantHeadOffice().pipe(
        tap((response: any) => {
          if (response?.data && Array.isArray(response.data)) {
            this.headOfficeOptions = response.data.map((office: any) => ({
              label: office.officeNameEn || office.name || office.officeName,
              value: office.id || office.officeId,
              ...office,
            }));

            // Patch headOffice value after options are loaded
            if (merchantData.userDetails?.merchantParentId) {
              // Ensure the value matches the format in options (could be string or number)
              const parentId = merchantData.userDetails.merchantParentId;
              const matchingOption = this.headOfficeOptions.find(
                opt => opt.value == parentId || opt.value === parentId
              );

              if (matchingOption) {
                this.basicInfoForm.patchValue({
                  headOffice: matchingOption.value,
                });
              } else {
                console.warn('Head office not found in options:', parentId);
              }
            }
          } else {
            this.headOfficeOptions = [];
          }
        }),
        catchError((error) => {
          console.error('Error loading head offices:', error);
          this.headOfficeOptions = [];
          return of(null);
        })
      );
    }
    // Load both head office and branch office if category code is COUNTER
    else if (this.selectedCategoryCode === 'COUNTER') {
      const headOffice$ = this.merchantService.getMerchantHeadOffice().pipe(
        tap((response: any) => {
          if (response?.data && Array.isArray(response.data)) {
            this.headOfficeOptions = response.data.map((office: any) => ({
              label: office.officeNameEn || office.name || office.officeName,
              value: office.id || office.officeId,
              ...office,
            }));
          } else {
            this.headOfficeOptions = [];
          }
        }),
        catchError((error) => {
          console.error('Error loading head offices:', error);
          this.headOfficeOptions = [];
          return of(null);
        })
      );

      const branchOffice$ = this.merchantService
        .getMerchantHeadBranchOffice()
        .pipe(
          tap((response: any) => {
            if (response?.data && Array.isArray(response.data)) {
              this.branchOfficeOptions = response.data.map((branch: any) => ({
                label: branch.branchNameEn || branch.name || branch.branchName,
                value: branch.id || branch.branchId,
                ...branch,
              }));

              // Patch branchOffice value after options are loaded
              if (merchantData.userDetails?.merchantParentId) {
                // Ensure the value matches the format in options (could be string or number)
                const parentId = merchantData.userDetails.merchantParentId;
                const matchingOption = this.branchOfficeOptions.find(
                  opt => opt.value == parentId || opt.value === parentId
                );

                if (matchingOption) {
                  this.basicInfoForm.patchValue({
                    branchOffice: matchingOption.value,
                  });
                } else {
                  console.warn('Branch office not found in options:', parentId);
                }
              }
            } else {
              this.branchOfficeOptions = [];
            }
          }),
          catchError((error) => {
            console.error('Error loading branch offices:', error);
            this.branchOfficeOptions = [];
            return of(null);
          })
        );

      return forkJoin({
        headOffice: headOffice$,
        branchOffice: branchOffice$,
      });
    }

    // No category-related data to load
    return of(null);
  }

  private markAllFormsAsPristine(): void {
    const forms = [
      this.registrationForm,
      this.basicInfoForm,
      this.businessInfoForm,
      this.bankInfoForm,
      this.introducerInfoForm,
      this.nomineeInfoForm,
      this.licenseInfoForm,
      this.attachmentInfoForm,
    ];

    forms.forEach((form) => {
      form.markAsPristine();
      form.markAsUntouched();
    });
  }

  getMerchantBankList(mobile: any) {
    this.merchantDetailsService.getMerchantBankList(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.bankInfo = res?.body?.data?.data[0];

          if (this.bankInfo) {
            // Store previous bank information
            this.previousBankInfo = {
              bankAccountNumber: this.bankInfo.bankAccountNumber || '',
              bankAccountName: this.bankInfo.bankAccountName || '',
              bankName: this.bankInfo.bankName || '',
              bankBranchName: this.bankInfo.bankBranchName || '',
              routingNumber: this.bankInfo.routingNumber || '',
            };

            // Patch the form with current values
            this.bankInfoForm.patchValue({
              accountNumber: this.bankInfo.bankAccountNumber,
              accountName: this.bankInfo.bankAccountName,
              routingNumber: this.bankInfo.routingNumber,
            });

            const bankName = this.bankList.find(
              (bank) => bank.label === this.bankInfo.bankName
            );

            if (bankName) {
              this.bankInfoForm.patchValue({
                bankName: bankName.value,
              });

              this.dropdownservice.getBranches(bankName.value).subscribe({
                next: (branchResponse: any) => {
                  if (
                    branchResponse.responseCode === 'S100000' &&
                    Array.isArray(branchResponse.data)
                  ) {
                    this.branchList = branchResponse.data.map((b: any) => ({
                      label: b.branchName,
                      value: b.branchName,
                      routingNumber: b.routingNumber,
                    }));

                    const branch = this.branchList.find(
                      (b) => b.label === this.bankInfo.bankBranchName
                    );

                    if (branch) {
                      this.bankInfoForm.patchValue({
                        branchName: branch.value,
                        routingNumber:
                          this.bankInfo.routingNumber || branch.routingNumber,
                      });
                    } else {
                      this.bankInfoForm.patchValue({
                        routingNumber: this.bankInfo.routingNumber,
                      });
                    }

                    this.initialFormValues.bankInfo =
                      this.bankInfoForm.getRawValue();
                    this.bankInfoForm.markAsPristine();
                  }
                },
                error: (error) => {
                  this.bankInfoForm.patchValue({
                    routingNumber: this.bankInfo.routingNumber,
                  });

                  this.initialFormValues.bankInfo =
                    this.bankInfoForm.getRawValue();
                  this.bankInfoForm.markAsPristine();
                },
              });
            } else {
              this.bankInfoForm.patchValue({
                routingNumber: this.bankInfo.routingNumber,
              });

              this.initialFormValues.bankInfo = this.bankInfoForm.getRawValue();
              this.bankInfoForm.markAsPristine();
            }
          }
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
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
      .map((key) =>
        key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())
      );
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
    if (!this.isEditMode) {
      const phoneValue = this.basicInfoForm.get('phone')?.value;
      this.walletNo = phoneValue;
      this.basicInfoForm.patchValue({
        walletNo: phoneValue,
      });
    }
  }

  onPresentDistrictChange() {
    const district = this.basicInfoForm.get('presentDistrict')?.value;
    if (district) {
      this.addressService.getThanas(district.value).subscribe(
        (response: any) => {
          const thanas = response?.data?.data;
          if (Array.isArray(thanas)) {
            this.presentThanaOptions = thanas.map((thanaObj: any) => ({
              label: thanaObj.thana,
              value: thanaObj.thana,
            }));
          }
        },
        (error) => {
          this.alertService.showErrorMessage(error);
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
          this.branchList = response.data.map((b: any) => ({
            label: b.branchName,
            value: b.branchName,
            routingNumber: b.routingNumber,
          }));
        } else {
          this.alertService.showCommonAlertMessage(
            'Failed to load branches',
            'ERROR'
          );
        }
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          'Failed to load branches',
          'ERROR'
        );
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
          }
        },
        (error) => {
          this.alertService.showErrorMessage(error);
        }
      );
    }
  }

  onPermanentDistrictChange() {
    const district = this.basicInfoForm.get('permanentDistrict')?.value;
    if (district) {
      this.addressService.getThanas(district.value).subscribe(
        (response: any) => {
          const thanas = response?.data?.data;
          if (Array.isArray(thanas)) {
            this.permanentThanaOptions = thanas.map((thanaObj: any) => ({
              label: thanaObj.thana,
              value: thanaObj.thana,
            }));
          }
        },
        (error) => {
          this.alertService.showErrorMessage(error);
        }
      );
    }
  }

  onPermanentThanaChange() {
    const thana = this.basicInfoForm.get('permanentThana')?.value;
    if (thana) {
      this.addressService.getPostOffices(thana).subscribe(
        (response: any) => {
          const postOffices = response.data?.data;
          if (Array.isArray(postOffices)) {
            this.permanentPostOfficeOptions = postOffices.map(
              (postOffice: any) => ({
                label: postOffice.postOffice,
                value: postOffice.postCode,
              })
            );
          }
        },
        (error) => {
          this.alertService.showErrorMessage(error);
        }
      );
    }
  }

  onTypeChange(typeId: any): void {
    if (!typeId) {
      this.subTypeOptions = [];
      this.basicInfoForm.get('subType')?.reset();
      return;
    }

    this.subTypeService.listByTypeId(typeId).subscribe({
      next: (response: any) => {
        if (response?.data && Array.isArray(response.data)) {
          this.subTypeOptions = response.data.map((subType: any) => ({
            label: subType.subtypeName,
            value: subType.id,
            ...subType,
          }));
        } else {
          this.subTypeOptions = [];
        }
        // Reset subType selection when type changes
        this.basicInfoForm.get('subType')?.reset();
      },
      error: (error: any) => {
        console.error('Failed to load subtypes:', error);
        // this.alertService.showErrorMessage('Failed to load subtypes');
        this.subTypeOptions = [];
      },
    });
  }

  onCategoryChange(categoryId: any): void {
    if (!categoryId) {
      this.headOfficeOptions = [];
      this.branchOfficeOptions = [];
      this.basicInfoForm.get('headOffice')?.reset();
      this.basicInfoForm.get('branchOffice')?.reset();
      this.selectedCategoryCode = '';
      return;
    }

    // Find the selected category to get its code
    const selectedCategory = this.categoryOptions.find(
      (c) => c.value === categoryId
    );
    this.selectedCategoryCode = selectedCategory?.categoryCode || '';

    // Load head office list if category code is BRANCH_OFFICE
    if (this.selectedCategoryCode === 'BRANCH_OFFICE') {
      this.merchantService.getMerchantHeadOffice().subscribe({
        next: (response: any) => {
          if (response?.data && Array.isArray(response.data)) {
            this.headOfficeOptions = response.data.map((office: any) => ({
              label: office.officeNameEn || office.name || office.officeName,
              value: office.id || office.officeId,
              ...office,
            }));
          } else {
            this.headOfficeOptions = [];
          }
          this.basicInfoForm.get('headOffice')?.reset();
        },
        error: (error: any) => {
          console.error('Failed to load head offices:', error);
          this.alertService.showErrorMessage('Failed to load head offices');
          this.headOfficeOptions = [];
        },
      });
      this.branchOfficeOptions = [];
      this.basicInfoForm.get('branchOffice')?.reset();
    }
    // Load both head office and branch office if category code is COUNTER
    else if (this.selectedCategoryCode === 'COUNTER') {
      // Load head offices
      this.merchantService.getMerchantHeadOffice().subscribe({
        next: (response: any) => {
          if (response?.data && Array.isArray(response.data)) {
            this.headOfficeOptions = response.data.map((office: any) => ({
              label: office.officeNameEn || office.name || office.officeName,
              value: office.id || office.officeId,
              ...office,
            }));
          } else {
            this.headOfficeOptions = [];
          }
          this.basicInfoForm.get('headOffice')?.reset();
        },
        error: (error: any) => {
          console.error('Failed to load head offices:', error);
          this.alertService.showErrorMessage('Failed to load head offices');
          this.headOfficeOptions = [];
        },
      });

      // Load branch offices
      this.merchantService.getMerchantHeadBranchOffice().subscribe({
        next: (response: any) => {
          if (response?.data && Array.isArray(response.data)) {
            this.branchOfficeOptions = response.data.map((branch: any) => ({
              label: branch.branchNameEn || branch.name || branch.branchName,
              value: branch.id || branch.branchId,
              ...branch,
            }));
          } else {
            this.branchOfficeOptions = [];
          }
          this.basicInfoForm.get('branchOffice')?.reset();
        },
        error: (error: any) => {
          console.error('Failed to load branch offices:', error);
          this.alertService.showErrorMessage('Failed to load branch offices');
          this.branchOfficeOptions = [];
        },
      });
    } else {
      // Reset both if category code is neither BRANCH_OFFICE nor COUNTER
      this.headOfficeOptions = [];
      this.branchOfficeOptions = [];
      this.basicInfoForm.get('headOffice')?.reset();
      this.basicInfoForm.get('branchOffice')?.reset();
    }
  }

  onBusinessDistrictChange() {
    const district = this.businessInfoForm.get('businessDistrict')?.value;
    if (district) {
      this.addressService.getThanas(district.value).subscribe(
        (response: any) => {
          const thanas = response?.data?.data;
          if (Array.isArray(thanas)) {
            this.businessThanaOptions = thanas.map((thanaObj: any) => ({
              label: thanaObj.thana,
              value: thanaObj.thana,
            }));
          }
        },
        (error) => {
          this.alertService.showErrorMessage(error);
        }
      );
    }
  }

  private trackFormChanges(): void {
    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
    }

    if (this.initialFormValues) {
      this.formChangesSubscription = merge(
        this.basicInfoForm.valueChanges,
        this.businessInfoForm.valueChanges,
        this.bankInfoForm.valueChanges,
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
  }

  private getChangedFields(originalData: any, currentData: any): any {
    const changes: any = {};

    if (!this.initialFormValues || !this.previousBankInfo) {
      return changes;
    }

    const currentFormValues = {
      basicInfo: this.basicInfoForm.getRawValue(),
      businessInfo: this.businessInfoForm.getRawValue(),
      bankInfo: this.bankInfoForm.getRawValue(),
      introducerInfo: this.introducerInfoForm.getRawValue(),
      nomineeInfo: this.nomineeInfoForm.getRawValue(),
      licenseInfo: this.licenseInfoForm.getRawValue(),
      attachmentInfo: this.attachmentInfoForm.getRawValue(),
    };

    function normalizeValue(value: any): any {
      if (value === null || value === undefined || value === '') {
        return '';
      }
      if (typeof value === 'string') {
        return value.trim();
      }
      if (typeof value === 'object' && value !== null) {
        // Handle dropdown objects with label/value
        if (value.label !== undefined) {
          return value.label;
        }
        if (value.value !== undefined) {
          return value.value;
        }
        // Fallback for unexpected objects
        return String(value);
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
      bankInfo: {},
      introducerInfo: {},
      nomineeInfo: {},
      licenseInfo: {},
      attachmentInfo: {},
    };

    // Check Basic Info (exclude read-only fields in edit mode)
    for (const key of Object.keys(currentFormValues.basicInfo)) {
      // Skip read-only fields in edit mode

      if (
        this.isEditMode &&
        !this.isReverted &&
        ['phone', 'nid', 'dob'].includes(key)
      ) {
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

    // Check Bank Info
    for (const key of Object.keys(currentFormValues.bankInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.bankInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.bankInfo[key]);
      if (initialValue !== currentValue) {
        formChanges.bankInfo[key] = currentValue;
      }
    }

    // Introducer Info Changes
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
    for (const key of Object.keys(currentFormValues.nomineeInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.nomineeInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.nomineeInfo[key]);
      if (initialValue !== currentValue) {
        formChanges.nomineeInfo[key] = currentValue;
      }
    }

    // Check License Info
    for (const key of Object.keys(currentFormValues.licenseInfo)) {
      const initialValue = normalizeValue(
        this.initialFormValues.licenseInfo?.[key]
      );
      const currentValue = normalizeValue(currentFormValues.licenseInfo[key]);
      if (key === 'tradeLicenseExpiryDate') {
        if (normalizeDate(initialValue) !== normalizeDate(currentValue)) {
          formChanges.licenseInfo[key] = {
            change: currentValue
              ? `${currentValue} (Previous: ${initialValue})`
              : `${currentValue}`,
          };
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

    // Map form changes to API payload structure
    if (
      Object.keys(formChanges.basicInfo).length > 0 ||
      Object.keys(formChanges.businessInfo).length > 0 ||
      Object.keys(formChanges.bankInfo).length > 0 ||
      Object.keys(formChanges.introducerInfo).length > 0 ||
      Object.keys(formChanges.nomineeInfo).length > 0 ||
      Object.keys(formChanges.licenseInfo).length > 0 ||
      Object.keys(formChanges.attachmentInfo).length > 0
    ) {
      const basicInfoChanges: any = {};
      const userDetailsChanges: any = {};
      const ekycDataChanges: any = {};
      const bankInfoChanges: any = {};

      // Basic Info Changes
      if (formChanges.basicInfo.phone) {
        changes.phoneNo = currentData.phoneNo;
      }
      if (formChanges.basicInfo.fullName) {
        basicInfoChanges.fullName = currentData.basicInformation.fullName;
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
        ekycDataChanges.gender = genderValue;
      }
      if (formChanges.basicInfo.occupation) {
        basicInfoChanges.occupation = currentData.basicInformation.occupation;
      }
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

      // Category, Type, SubType, HeadOffice, BranchOffice Changes
      if (formChanges.basicInfo.category) {
        userDetailsChanges.merchantCategory = currentData.userDetails.merchantCategory;
      }
      if (formChanges.basicInfo.type) {
        userDetailsChanges.merchantTypeId = currentData.userDetails.merchantTypeId;
      }
      if (formChanges.basicInfo.subType) {
        userDetailsChanges.merchantSubtypeId = currentData.userDetails.merchantSubtypeId;
      }
      if (formChanges.basicInfo.merchantParentId) {
        userDetailsChanges.merchantParentId = currentData.userDetails.merchantParentId;
      }

      // Business Info Changes
      if (formChanges.businessInfo.businessName) {
        userDetailsChanges.businessName = currentData.userDetails.businessName;
        userDetailsChanges.organizationName =
          currentData.userDetails.businessName;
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

      // Bank Info Changes
      if (formChanges.bankInfo.accountNumber) {
        bankInfoChanges.bankAccountNo =
          currentData.bankInformation.bankAccountNo;
      }
      if (formChanges.bankInfo.accountName) {
        bankInfoChanges.bankAccountName =
          currentData.bankInformation.bankAccountName;
      }
      if (formChanges.bankInfo.bankName) {
        bankInfoChanges.bankName = currentData.bankInformation.bankName;
      }
      if (formChanges.bankInfo.branchName) {
        bankInfoChanges.bankBranchName =
          currentData.bankInformation.bankBranchName;
      }
      if (formChanges.bankInfo.routingNumber) {
        bankInfoChanges.routingNumber =
          currentData.bankInformation.routingNumber;
      }

      // Introducer Info Changes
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

      // Nominee Info Changes
      if (formChanges.nomineeInfo.nomineeName) {
        basicInfoChanges.nomineeName = currentData.basicInformation.nomineeName;
      }
      if (formChanges.nomineeInfo.nomineeNID) {
        basicInfoChanges.nomineeNidNumber =
          currentData.basicInformation.nomineeNidNumber;
      }
      if (formChanges.nomineeInfo.nomineePhone) {
        basicInfoChanges.nomineePhoneNo =
          currentData.basicInformation.nomineePhoneNo;
      }
      if (formChanges.nomineeInfo.nomineeRelation) {
        basicInfoChanges.nomineeRelation =
          currentData.basicInformation.nomineeRelation;
      }

      // License Info Changes
      if (formChanges.licenseInfo.tradeLicenseNumber) {
        userDetailsChanges.tradeLicenseNumber =
          currentData.userDetails.tradeLicenseNumber;
      }
      if (formChanges.licenseInfo.tradeLicenseAuthority) {
        userDetailsChanges.tradeLicenseAuthority =
          currentData.userDetails.tradeLicenseAuthority;
      }
      if (formChanges.licenseInfo.taxIdNumber) {
        userDetailsChanges.taxIdNumber = currentData.userDetails.taxIdNumber;
      }
      if (formChanges.licenseInfo.tradeLicenseExpiryDate) {
        userDetailsChanges.tradeLicenseExpiryDate =
          currentData.userDetails.tradeLicenseExpiryDate;
      }

      // Attachment Changes
      const attachmentChanges: any = {};
      ['nidFront', 'nidBack', 'picture', 'signature', 'tradeLicense'].forEach(
        (field) => {
          const formField =
            field === 'picture'
              ? 'liveSelfieImageData'
              : field === 'signature'
              ? 'signatureImageData'
              : field === 'tradeLicense'
              ? 'tradeLicenseAttachment'
              : `${field}ImageData`;

          const originalValue = normalizeValue(
            originalData.ekycData?.[formField] ||
              originalData.userDetails?.[formField]
          );
          const currentValue = normalizeValue(
            currentData.ekycData?.[formField] ||
              currentData.userDetails?.[formField]
          );

          if (originalValue !== currentValue) {
            attachmentChanges[formField] =
              field === 'tradeLicense'
                ? currentData.userDetails[formField]
                : currentData.ekycData[formField];
          }
        }
      );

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

      // Combine changes
      if (Object.keys(basicInfoChanges).length > 0) {
        changes.basicInformation = basicInfoChanges;
      }
      if (
        Object.keys(userDetailsChanges).length > 0 ||
        Object.keys(userDetailsAttachmentChanges).length > 0
      ) {
        changes.userDetails = {
          ...userDetailsChanges,
          ...userDetailsAttachmentChanges,
        };
      }
      if (
        Object.keys(ekycDataChanges).length > 0 ||
        Object.keys(ekycAttachmentChanges).length > 0
      ) {
        changes.ekycData = { ...ekycDataChanges, ...ekycAttachmentChanges };
      }
      if (Object.keys(bankInfoChanges).length > 0) {
        changes.bankInformation = bankInfoChanges;
      }
    }

    return changes;
  }

  prepareRequestPayload(): any {
    const formValue = this.registrationForm.value;

    const basicInformation = {
      occupation: formValue.basicInfo.occupation || null,
      nomineeName: formValue.nomineeInfo.nomineeName || null,
      nomineeNidNumber: formValue.nomineeInfo.nomineeNID || null,
      nomineePhoneNo: formValue.nomineeInfo.nomineePhone || null,
      nomineeRelation: formValue.nomineeInfo.nomineeRelation || null,
      email: formValue.basicInfo.email || null,
      walletNo: formValue.basicInfo.walletNo || null,
    };
    const licenseExpiryDate = formValue.licenseInfo.tradeLicenseExpiryDate;
    const formattedExpiryDate = licenseExpiryDate
      ? moment(licenseExpiryDate).format('YYYY-MM-DD')
      : null;

    const userDetails = {
      organizationName: formValue.businessInfo.businessName || null,
      businessName: formValue.businessInfo.businessName || null,
      typeOfBusiness: formValue.businessInfo.businessType || null,
      merchantCategory: formValue.basicInfo.category || null,
      merchantTypeId: formValue.basicInfo.type || null,
      merchantSubtypeId: formValue.basicInfo.subType || null,
      merchantParentId:
        this.selectedCategoryCode === 'BRANCH_OFFICE'
          ? formValue.basicInfo.headOffice || null
          : this.selectedCategoryCode === 'COUNTER'
          ? formValue.basicInfo.branchOffice || null
          : null,
      businessDivision: formValue.businessInfo.businessDivision?.value || null,
      businessDistrict: formValue.businessInfo.businessDistrict?.value || null,
      businessThana: formValue.businessInfo.businessThana?.value || null,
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
      tradeLicenseExpiryDate: formattedExpiryDate || null,
      distributorWalletNo: formValue.basicInfo.phone,
    };

    const ekycData = {
      fullName: formValue.basicInfo.fullName || null,
      dob: formValue.basicInfo.dob
        ? moment(formValue.basicInfo.dob).format('YYYY-MM-DD')
        : null,
      nid: formValue.basicInfo.nid || null,
      presentAddress: formValue.basicInfo.presentaddress || null,
      permanentAddress: formValue.basicInfo.permanentaddress || null,
      presentDistrict: formValue.basicInfo.presentDistrict?.value || null,
      presentThana: formValue.basicInfo.presentThana || null,
      presentPostalCode: formValue.basicInfo.presentPostalcode?.value || null,
      permanentDistrict: formValue.basicInfo.permanentDistrict?.value || null,
      permanentThana: formValue.basicInfo.permanentThana || null,
      permanentPostalCode:
        formValue.basicInfo.permanentPostalcode?.value || null,
      gender: formValue.basicInfo.gender || null,
      nidFrontImageData: formValue.attachmentInfo.nidFront || null,
      nidBackImageData: formValue.attachmentInfo.nidBack || null,
      liveSelfieImageData: formValue.attachmentInfo.picture || null,
      signatureImageData: formValue.attachmentInfo.signature || null,
    };

    const bankInformation = {
      bankAccountNo: formValue.bankInfo.accountNumber || null,
      bankAccountName: formValue.bankInfo.accountName || null,
      bankName: formValue.bankInfo.bankName || null,
      bankBranchName: formValue.bankInfo.branchName || null,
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
          // Extract file id robustly (supports both string and object responses)
          let fileId = res.body.data;
          if (typeof fileId === 'object' && fileId.id) {
            fileId = fileId.id;
          }

          // Update form control and preview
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
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  hasError(controlName: string, errorName: string): boolean {
    // Check in all form groups for the control
    const forms = [
      this.basicInfoForm,
      this.businessInfoForm,
      this.bankInfoForm,
      this.introducerInfoForm,
      this.nomineeInfoForm,
      this.licenseInfoForm,
      this.attachmentInfoForm,
    ];

    for (const form of forms) {
      const control = form.get(controlName);
      if (control && control.touched && control.hasError(errorName)) {
        return true;
      }
    }
    return false;
  }

  onSubmit(): void {
    if (!this.isFormValid(this.registrationForm)) {
      this.markFormGroupTouched(this.registrationForm);
      this.logInvalidFields(this.registrationForm);
      this.alertService.showWarningMessage(
        'Please fill all required fields',
        'ERROR'
      );
      return;
    }

    // Force change detection check before submission
    this.checkForChanges();

    const formData = this.prepareRequestPayload();

    if (this.isEditMode) {
      if (!this.hasChanges) {
        this.alertService.showAlertMessage('No changes detected', 'WARNING');
        return;
      }

      const changedFields = removeNullAndUndefined(
        this.getChangedFields(this.originalData, formData)
      );

      this.merchantService
        .updateMerchant(changedFields, this.originalData)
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
      this.merchantService.onSubmit(formData).subscribe({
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
    const responseBody = res.body ? res.body : res;
    if (responseBody.responseCode.startsWith('S')) {
      this.alertService.showCommonAlertMessage(
        responseBody.responseMessage,
        responseBody.responseCode
      );
      this.router.navigate(['/admin/merchant/all']);
    } else {
      this.alertService.showCommonAlertMessage(
        responseBody.responseMessage,
        responseBody.responseCode
      );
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
        this.businessInfoForm.valid &&
        this.bankInfoForm.valid &&
        this.introducerInfoForm.valid &&
        this.nomineeInfoForm.valid &&
        this.licenseInfoForm.valid;

      // Re-disable the controls that were disabled
      Object.keys(disabledControls).forEach((key) => {
        this.basicInfoForm.get(key)?.disable();
      });

      return isValid;
    }
    return form.valid;
  }

  onBranchChange(event: any): void {
    if (event.value) {
      const selectedBranch = this.branchList.find(
        (b) => b.value === event.value
      );
      if (selectedBranch) {
        this.bankInfoForm.patchValue({
          routingNumber: selectedBranch.routingNumber,
        });
      }
    }
  }

  copyPresentToPermanent(event: any) {
    if (event.checked) {
      this.basicInfoForm.patchValue({
        permanentaddress: this.basicInfoForm.get('presentaddress')?.value,
        permanentDistrict: this.basicInfoForm.get('presentDistrict')?.value,
      });
      this.onPermanentDistrictChange();

      this.addressService
        .getThanas(this.basicInfoForm.get('permanentDistrict')?.value?.value)
        .pipe(
          take(1),
          filter((response: any) => !!response?.data?.data)
        )
        .subscribe(() => {
          this.basicInfoForm.patchValue({
            permanentThana: this.basicInfoForm.get('presentThana')?.value,
          });
          this.onPermanentThanaChange();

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
      this.basicInfoForm.patchValue({
        permanentaddress: '',
        permanentDistrict: '',
        permanentThana: '',
        permanentPostalcode: '',
      });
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

  private triggerChangeDetection(): void {
    this.checkForChanges();
  }

  public resetFormToOriginalState(): void {
    if (this.initialFormValues) {
      this.basicInfoForm.patchValue(this.initialFormValues.basicInfo);
      this.businessInfoForm.patchValue(this.initialFormValues.businessInfo);
      this.bankInfoForm.patchValue(this.initialFormValues.bankInfo);
      this.introducerInfoForm.patchValue(this.initialFormValues.introducerInfo);
      this.nomineeInfoForm.patchValue(this.initialFormValues.nomineeInfo);
      this.licenseInfoForm.patchValue(this.initialFormValues.licenseInfo);
      this.attachmentInfoForm.patchValue(this.initialFormValues.attachmentInfo);

      // Reset form states
      this.registrationForm.markAsPristine();
      this.registrationForm.markAsUntouched();
      this.basicInfoForm.markAsPristine();
      this.basicInfoForm.markAsUntouched();
      this.businessInfoForm.markAsPristine();
      this.businessInfoForm.markAsUntouched();
      this.bankInfoForm.markAsPristine();
      this.bankInfoForm.markAsUntouched();
      this.introducerInfoForm.markAsPristine();
      this.introducerInfoForm.markAsUntouched();
      this.nomineeInfoForm.markAsPristine();
      this.nomineeInfoForm.markAsUntouched();
      this.licenseInfoForm.markAsPristine();
      this.licenseInfoForm.markAsUntouched();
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
      case 'tradeLicense':
        return components[3];
      case 'signature':
        return components[4];
      default:
        return null;
    }
  }

  onTradeLicenseExpiryDateSelect(event: any): void {
    const date = event;
    this.licenseInfoForm.patchValue({
      tradeLicenseExpiryDate: date,
    });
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
            this.alertService.showErrorMessage(error);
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

  ngOnDestroy(): void {
    this.$unsubscribe.next(true);
    this.$unsubscribe.complete();
    if (this.formChangesSubscription) {
      this.formChangesSubscription.unsubscribe();
    }
  }
}
