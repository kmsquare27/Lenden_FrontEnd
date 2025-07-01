import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import {
  CommissionSelector,
  ICommissionConfigFilter,
  PaymentType,
  UserType,
} from '../commission-config.model';
import { CommissionConfigService } from '../commission-config.service';

interface TransactionFeature {
  transactionFeatureCode: string;
  transactionFeatureName: string;
}

interface CommissionSelectorType {
  selectorCode: number;
  selectorType: string;
}

interface WalletType {
  key: number;
  value: string;
  code?: string;
  description?: string;
}

@Component({
  selector: 'app-commission-config-form',
  templateUrl: './commission-config-form.component.html',
  styleUrls: ['./commission-config-form.component.scss'],
})
export class CommissionConfigFormComponent implements OnInit {
  commissionConfigForm!: FormGroup;
  isSaving = false;
  isEditMode = false;
  transactionFeatures: TransactionFeature[] = [];
  commissionSelectors: CommissionSelectorType[] = [];
  walletTypes: WalletType[] = [];
  previousData: any;
  updatedData: any;
  remarksDetails: any;
  displayData: any;
  configSelectors: any = [];
  commissionConfigDetails: any;
  readonly userTypes = UserType;
  readonly paymentTypes = PaymentType;

  constructor(
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private chargeService: ChargeService,
    private commissionConfigService: CommissionConfigService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {}

  getConfigSelectors() {
    const model = new ICommissionConfigFilter(0, -1);
    this.commissionConfigService.query(model).subscribe({
      next: (res: any) => {
        this.configSelectors = [...res.data.data];
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  getDetails(id: string | any): void {
    this.commissionConfigService.find(id).subscribe({
      next: (res: any) => {
        this.initForm();
        this.previousData = res.body.data;
        this.updateForm(this.previousData);
      },
      error: (err: any) => console.log(err),
    });
  }

  updateForm(data: any) {
    // Check if userType exists in edit mode and set isWalletTransferRequired to true
    if (this.isEditMode && data.userType) {
      data.isWalletTransferRequired = true;
    }

    this.commissionConfigForm.patchValue(data);

    // Handle wallet loading for edit mode
    if (this.isEditMode && data.userType && data.multiWalletId) {
      this.loadWalletTypesForEditMode(data.userType, data.multiWalletId);
    }
  }

  ngOnInit(): void {
    this.getConfigSelectors();
    const id = this.activatedRoute.snapshot.params['id'] || null;
    if (id !== null) {
      this.getDetails(id);
      this.isEditMode = true;
    }
    this.initForm();
    this.loadDropDownData();
    this.setupFormValidation();
  }

  loadData() {
    this.previousData = {
      userType: this.commissionConfigDetails?.userType,
      transactionFeatureCode:
        this.commissionConfigDetails?.transactionFeatureCode,
      slabMinimumAmount: this.commissionConfigDetails?.slabMinimumAmount,
      slabMaximumAmount: this.commissionConfigDetails?.slabMaximumAmount,
      fixedCommissionValue: this.commissionConfigDetails?.fixedCommissionValue,
      commissionSelector: this.commissionConfigDetails?.commissionSelector,
      paymentType: this.commissionConfigDetails?.paymentType,
      paymentDays: this.commissionConfigDetails?.paymentDays,
      percentageCommission: this.commissionConfigDetails?.percentageCommission,
      isActive: this.commissionConfigDetails?.isActive,
      isWalletTransferRequired:
        this.commissionConfigDetails?.isWalletTransferRequired,
      multiWalletId: this.commissionConfigDetails?.multiWalletId,
      commissionRateCard: this.commissionConfigDetails?.commissionRateCard,
    };
    this.updatedData = {
      userType: this.commissionConfigForm?.value?.userType,
      transactionFeatureCode:
        this.commissionConfigForm?.value?.transactionFeatureCode,
      slabMinimumAmount: this.commissionConfigForm?.value?.slabMinimumAmount,
      slabMaximumAmount: this.commissionConfigForm?.value?.slabMaximumAmount,
      fixedCommissionValue:
        this.commissionConfigForm?.value?.fixedCommissionValue,
      commissionSelector: this.commissionConfigForm?.value?.commissionSelector,
      paymentType: this.commissionConfigForm?.value?.paymentType,
      paymentDays: this.commissionConfigForm?.value?.paymentDays,
      percentageCommission:
        this.commissionConfigForm?.value?.percentageCommission,
      isActive: this.commissionConfigForm?.value?.isActive,
      isWalletTransferRequired:
        this.commissionConfigForm?.value?.isWalletTransferRequired,
      multiWalletId: this.commissionConfigForm?.value?.multiWalletId,
      commissionRateCard: this.commissionConfigForm?.value?.commissionRateCard,
    };
  }

  private initForm(): void {
    this.commissionConfigForm = this.fb.group({
      transactionFeatureCode: ['', [Validators.required]],
      isWalletTransferRequired: [false],
      userType: [null],
      multiWalletId: [null],
      slabMinimumAmount: [null, [Validators.required, Validators.min(0)]],
      slabMaximumAmount: [null, [Validators.required, Validators.min(0)]],
      fixedCommissionValue: [null, [Validators.required, Validators.min(0)]],
      commissionSelector: [CommissionSelector.Fixed, [Validators.required]],
      paymentType: [PaymentType.Instant, [Validators.required]],
      paymentDays: [null],
      percentageCommission: [
        null,
        [Validators.required, Validators.min(0), Validators.max(100)],
      ],
      isActive: [true, [Validators.required]],
      commissionRateCard: [null, [this.jsonValidator()]],
    });

    // Monitor paymentType for paymentDays dependency
    this.commissionConfigForm.get('paymentType')?.valueChanges.subscribe(() => {
      this.updatePaymentDaysValidation();
    });

    // Monitor isWalletTransferRequired for wallet fields dependency
    this.commissionConfigForm
      .get('isWalletTransferRequired')
      ?.valueChanges.subscribe(() => {
        this.updateWalletFieldsValidation();
      });

    // Monitor userType for wallet type dependency
    this.commissionConfigForm.get('userType')?.valueChanges.subscribe(() => {
      this.onUserTypeChange();
    });
  }

  private loadDropDownData(): void {
    forkJoin({
      features: this.chargeService
        .getFeatureCodeDropDown()
        .pipe(catchError(() => of({ data: [] }))),
      chargeSelectors: this.chargeService
        .getChargeSelectorList()
        .pipe(catchError(() => of({ data: [] }))),
    }).subscribe((response: any) => {
      this.transactionFeatures = response.features.data;
      this.commissionSelectors = response.chargeSelectors.data;
    });
  }

  private setupFormValidation(): void {
    const formControls = [
      'paymentType',
      'commissionSelector',
      'isWalletTransferRequired',
    ];
    formControls.forEach((control) => {
      this.commissionConfigForm.get(control)?.valueChanges.subscribe(() => {
        this.updateValidators();
      });
    });
  }

  private updatePaymentDaysValidation(): void {
    const paymentType = this.commissionConfigForm.get('paymentType')?.value;
    const paymentDaysControl = this.commissionConfigForm.get('paymentDays');

    if (paymentType === PaymentType.NDays) {
      paymentDaysControl?.setValidators([
        Validators.required,
        Validators.min(1),
      ]);
    } else {
      paymentDaysControl?.clearValidators();
      paymentDaysControl?.setValue(null);
    }
    paymentDaysControl?.updateValueAndValidity();
  }

  private updateWalletFieldsValidation(): void {
    const isWalletTransferRequired = this.commissionConfigForm.get(
      'isWalletTransferRequired'
    )?.value;
    const userTypeControl = this.commissionConfigForm.get('userType');
    const multiWalletIdControl = this.commissionConfigForm.get('multiWalletId');

    if (isWalletTransferRequired) {
      userTypeControl?.setValidators([Validators.required]);
      multiWalletIdControl?.setValidators([Validators.required]);
    } else {
      userTypeControl?.clearValidators();
      multiWalletIdControl?.clearValidators();
      // Only clear values if not in edit mode
      if (!this.isEditMode) {
        userTypeControl?.setValue(null);
        multiWalletIdControl?.setValue(null);
        this.walletTypes = [];
      }
    }

    userTypeControl?.updateValueAndValidity();
    multiWalletIdControl?.updateValueAndValidity();
  }

  private updateValidators(): void {
    this.updatePaymentDaysValidation();
    this.updateWalletFieldsValidation();
  }

  onUserTypeChange(): void {
    const userType = this.commissionConfigForm.get('userType')?.value;
    const multiWalletIdControl = this.commissionConfigForm.get('multiWalletId');
    const currentMultiWalletId = multiWalletIdControl?.value;

    if (
      userType &&
      this.commissionConfigForm.get('isWalletTransferRequired')?.value
    ) {
      this.loadWalletTypes(userType);
      // Only clear multiWalletId if not in edit mode or if user type changed
      if (!this.isEditMode) {
        multiWalletIdControl?.setValue(null);
      }
    } else {
      this.walletTypes = [];
      // Only clear multiWalletId if not in edit mode
      if (!this.isEditMode) {
        multiWalletIdControl?.setValue(null);
      }
    }
  }

  loadWalletTypes(userType: number): void {
    this.commissionConfigService.getWalletListByUserType(userType).subscribe({
      next: (response: any) => {
        if (response?.data && response.data.length > 0) {
          this.walletTypes = response.data.map((item: any) => ({
            key: item.key,
            value: item.value,
            code: item.code,
            description: item.description,
          }));

          // If in edit mode and we have a multiWalletId, check if it's still valid
          if (this.isEditMode) {
            const currentMultiWalletId =
              this.commissionConfigForm.get('multiWalletId')?.value;
            if (currentMultiWalletId) {
              const walletExists = this.walletTypes.find(
                (wallet) => wallet.key === currentMultiWalletId
              );
              if (!walletExists) {
                // If the current wallet doesn't exist in the new list, clear it
                this.commissionConfigForm.patchValue({ multiWalletId: null });
              }
            }
          }
        } else {
          this.walletTypes = [];
        }
      },
      error: (error: any) => {
        console.error('Error loading wallet types:', error);
        this.walletTypes = [];
        this.alertService.showCommonAlertMessage(
          'Error loading wallet types',
          'ERROR'
        );
      },
    });
  }

  loadWalletTypesForEditMode(userType: number, multiWalletId: number): void {
    this.commissionConfigService.getWalletListByUserType(userType).subscribe({
      next: (response: any) => {
        if (response?.data && response.data.length > 0) {
          this.walletTypes = response.data.map((item: any) => ({
            key: item.key,
            value: item.value,
            code: item.code,
            description: item.description,
          }));

          // Find and select the wallet that matches the multiWalletId
          const selectedWallet = this.walletTypes.find(
            (wallet) => wallet.key === multiWalletId
          );
          if (selectedWallet) {
            this.commissionConfigForm.patchValue({
              multiWalletId: selectedWallet.key,
            });
          }
        } else {
          this.walletTypes = [];
        }
      },
      error: (error: any) => {
        console.error('Error loading wallet types for edit mode:', error);
        this.walletTypes = [];
        this.alertService.showCommonAlertMessage(
          'Error loading wallet types',
          'ERROR'
        );
      },
    });
  }

  jsonValidator() {
    return (control: any) => {
      if (!control.value) {
        return null;
      }

      try {
        JSON.parse(control.value);
        return null;
      } catch (e) {
        return { invalidJson: true };
      }
    };
  }

  onSubmit(): void {
    if (!this.commissionConfigForm.valid) {
      this.markFormGroupTouched(this.commissionConfigForm);
      return;
    }

    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);

    if (this.isEditMode) {
      this.handleUpdate();
    } else {
      this.handleCreate();
    }
  }

  private handleUpdate(): void {
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );

    if (this.remarksDetails.startsWith('F')) {
      this.commissionConfigService
        .update(
          {
            ...this.commissionConfigForm?.value,
            id: Number(this.activatedRoute.snapshot.params['id']),
          },
          this.displayData,
          this.remarksDetails
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.navigateToList();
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

  private handleCreate(): void {
    this.remarksDetails = 'New data has been created';
    const formValue = { ...this.commissionConfigForm?.value };
    delete formValue.id;

    this.commissionConfigService
      .create(formValue, this.displayData, this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          this.alertService.showSuccessMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.navigateToList();
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  private navigateToList(): void {
    this.router.navigate(['/admin', 'commission-config']);
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  hasError(controlName: string, errorName: string): boolean {
    const control = this.commissionConfigForm.get(controlName);
    return (control?.touched && control?.hasError(errorName)) || false;
  }
}
