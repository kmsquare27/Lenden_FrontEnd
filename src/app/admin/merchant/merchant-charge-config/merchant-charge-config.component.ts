import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ReactiveFormsModule,
  Validators,
  FormBuilder,
  FormArray,
  FormGroup,
  AbstractControl,
} from '@angular/forms';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CommissionSelectorType } from '../charge.model';
import { MerchantDetailsService } from '../merchant-details/merchant-details.service';
import { MerchantChargeQueryModel } from 'src/app/shared/common/merchant-charge-query.model';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-merchant-charge-config',
  templateUrl: './merchant-charge-config.component.html',
  styleUrls: ['./merchant-charge-config.component.scss'],
})
export class MerchantChargeConfigComponent implements OnInit {
  merchantPhone: string = '';
  businessName: string = '';
  organizationName: string = '';
  chargeForm!: FormGroup;
  commissionSelectors: CommissionSelectorType[] = [];
  isSaving = false;
  isEditMode = false;
  private originalCharges: number[] = [];
  private deletedChargeIds: number[] = [];
  hasFormChanges = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private chargeService: ChargeService,
    private merchantDetailsService: MerchantDetailsService,
    private alertService: AlertService
  ) {
    this.chargeForm = this.fb.group({
      charges: this.fb.array([this.createChargeGroup()]),
    });

    // Subscribe to form value changes
    this.chargeForm.valueChanges.subscribe(() => {
      this.checkFormChanges();
    });
  }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      this.merchantPhone = params['mobile'];
    });

    this.route.queryParams.subscribe((params) => {
      this.businessName = params['businessName'] || '';
      this.organizationName = params['organizationName'] || '';
      this.isEditMode = params['mode'] === 'edit';

      if (this.isEditMode) {
        this.loadExistingChargeConfig();
      }
    });

    this.loadDropDownData();
  }

  private loadExistingChargeConfig(): void {
    const queryModel = new MerchantChargeQueryModel(
      'INDIVIDUAL', // configurationType
      this.merchantPhone // configurationIdentity
    );

    this.merchantDetailsService.getMerchantChargeConfig(queryModel).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === 'S100000' && res.body.data?.data) {
          // Clear existing form array
          while (this.charges.length) {
            this.charges.removeAt(0);
          }

          // Store original charge IDs
          this.originalCharges = res.body.data.data.map(
            (charge: any) => charge.id
          );

          // Add charge configurations from API response
          res.body.data.data.forEach((charge: any) => {
            const chargeGroup = this.fb.group(
              {
                id: [charge.id],
                minAmount: [
                  charge.minAmount,
                  [Validators.required, Validators.min(0)],
                ],
                maxAmount: [
                  charge.maxAmount,
                  [Validators.required, Validators.min(0)],
                ],
                fixedCharge: [
                  charge.fixedChargeValue,
                  [Validators.required, Validators.min(0)],
                ],
                chargeSelector: [charge.chargeSelector, Validators.required],
                percentageCharge: [
                  charge.percentageCharge,
                  [Validators.required, Validators.min(0), Validators.max(100)],
                ],
              },
              {
                validators: [
                  this.amountRangeValidator,
                  this.fixedChargeValidator,
                  this.crossFormValidator,
                ],
              }
            );
            this.charges.push(chargeGroup);
          });
        }
      },
      error: (err: any) => {
        console.error('Error loading charge configuration:', err);
      },
    });
  }

  private loadDropDownData(): void {
    forkJoin({
      chargeSelectors: this.chargeService
        .getChargeSelectorList()
        .pipe(catchError(() => of({ data: [] }))),
    }).subscribe((response: any) => {
      this.commissionSelectors = response.chargeSelectors.data;
    });
  }

  get charges(): FormArray {
    return this.chargeForm.get('charges') as FormArray;
  }

  createChargeGroup(): FormGroup {
    return this.fb.group(
      {
        id: [null], // Add ID field for edit mode
        minAmount: [null, [Validators.required, Validators.min(0)]],
        maxAmount: [null, [Validators.required, Validators.min(0)]],
        fixedCharge: [null, [Validators.required, Validators.min(0)]],
        chargeSelector: [null, Validators.required],
        percentageCharge: [
          null,
          [Validators.required, Validators.min(0), Validators.max(100)],
        ],
      },
      {
        validators: [
          this.amountRangeValidator,
          this.fixedChargeValidator,
          this.crossFormValidator,
        ],
      }
    );
  }

  addNewCard(): void {
    this.charges.push(this.createChargeGroup());
    this.validateAmountRanges();
    this.hasFormChanges = true;
  }

  removeCard(index: number): void {
    if (this.isEditMode) {
      const chargeToRemove = this.charges.at(index);
      const chargeId = chargeToRemove.get('id')?.value;

      if (chargeId) {
        this.deletedChargeIds.push(chargeId);
      }
    }

    this.charges.removeAt(index);
    this.validateAmountRanges();
    this.hasFormChanges = true;
  }

  validateAmountRange(index: number): void {
    const currentGroup = this.charges.at(index);
    currentGroup.updateValueAndValidity();

    // Validate next group if it exists
    if (index < this.charges.length - 1) {
      const nextGroup = this.charges.at(index + 1);
      nextGroup.updateValueAndValidity();
    }

    // Validate current group against previous group
    if (index > 0) {
      const previousGroup = this.charges.at(index - 1);
      const currentMinAmount = currentGroup.get('minAmount')?.value;
      const previousMaxAmount = previousGroup.get('maxAmount')?.value;

      if (
        currentMinAmount !== null &&
        previousMaxAmount !== null &&
        currentMinAmount <= previousMaxAmount
      ) {
        currentGroup.get('minAmount')?.setErrors({ invalidMinAmount: true });
      }
    }
  }

  validateFixedCharge(index: number): void {
    const currentGroup = this.charges.at(index);
    currentGroup.updateValueAndValidity();
  }

  validateAmountRanges(): void {
    for (let i = 0; i < this.charges.length; i++) {
      this.charges.at(i).updateValueAndValidity();
    }
  }

  amountRangeValidator(
    control: AbstractControl
  ): { [key: string]: boolean } | null {
    const minAmount = control.get('minAmount')?.value;
    const maxAmount = control.get('maxAmount')?.value;

    if (minAmount !== null && maxAmount !== null && minAmount >= maxAmount) {
      control.get('maxAmount')?.setErrors({ invalidMaxAmount: true });
      return { invalidRange: true };
    }

    return null;
  }

  fixedChargeValidator(
    control: AbstractControl
  ): { [key: string]: boolean } | null {
    const fixedCharge = control.get('fixedCharge')?.value;
    const maxAmount = control.get('maxAmount')?.value;

    if (fixedCharge !== null && maxAmount !== null && fixedCharge > maxAmount) {
      control.get('fixedCharge')?.setErrors({ fixedChargeExceedsMax: true });
      return { fixedChargeExceedsMax: true };
    }

    return null;
  }

  crossFormValidator(
    control: AbstractControl
  ): { [key: string]: boolean } | null {
    const minAmount = control.get('minAmount')?.value;
    const formArray = control.parent as FormArray;

    if (!formArray || !minAmount) return null;

    const currentIndex = formArray.controls.findIndex((c) => c === control);
    if (currentIndex === 0) return null; // Skip validation for first form

    const previousGroup = formArray.at(currentIndex - 1) as FormGroup;
    const previousMaxAmount = previousGroup.get('maxAmount')?.value;

    if (previousMaxAmount !== null && minAmount <= previousMaxAmount) {
      control.get('minAmount')?.setErrors({ invalidMinAmount: true });
      return { invalidMinAmount: true };
    }

    return null;
  }

  hasError(controlName: string, errorName: string, index: number): boolean {
    const control = this.charges.at(index).get(controlName);
    return (control?.touched && control?.hasError(errorName)) || false;
  }

  onSubmit(): void {
    if (!this.hasFormChanges) {
      this.alertService.showWarningMessage(
        'No changes have been made to save.'
      );
      return;
    }

    if (this.chargeForm.valid) {
      this.isSaving = true;
      const formData = this.chargeForm.value.charges;

      interface ChargePayload {
        transactionFeatureCode: string;
        configurationType: string;
        configurationIdentity: string;
        chargeSlabAddRequestList: Array<{
          transactionFeatureCode: string;
          minAmount: number;
          maxAmount: number;
          fixedChargeValue: number;
          percentageCharge: number;
          chargeSelector: number;
          configurationType: string;
          configurationIdentity: string;
        }>;
        chargeSlabUpdateRequestList: Array<{
          id: number;
          transactionFeatureCode: string;
          minAmount: number;
          maxAmount: number;
          fixedChargeValue: number;
          percentageCharge: number;
          chargeSelector: number;
          configurationType: string;
          configurationIdentity: string;
        }>;
        chargeSlabDeleteList: number[];
      }

      const payload: ChargePayload = {
        transactionFeatureCode: 'PAYOUT_M',
        configurationType: 'INDIVIDUAL',
        configurationIdentity: this.merchantPhone,
        chargeSlabAddRequestList: [],
        chargeSlabUpdateRequestList: [],
        chargeSlabDeleteList: [],
      };

      if (this.isEditMode) {
        // Get all existing charges from the form array
        const existingCharges = this.charges.controls.map(
          (control) => control.value
        );

        // Get IDs of charges that are still in the form
        const currentIds = existingCharges
          .filter((charge) => charge.id)
          .map((charge) => charge.id);

        // Add manually deleted charges to the delete list
        payload.chargeSlabDeleteList = [...this.deletedChargeIds];

        // Process existing charges
        existingCharges.forEach((charge) => {
          if (charge.id) {
            // This is an existing charge that was modified
            payload.chargeSlabUpdateRequestList.push({
              id: charge.id,
              transactionFeatureCode: 'PAYOUT_M',
              minAmount: charge.minAmount,
              maxAmount: charge.maxAmount,
              fixedChargeValue: charge.fixedCharge,
              percentageCharge: charge.percentageCharge,
              chargeSelector: charge.chargeSelector,
              configurationType: this.merchantPhone,
              configurationIdentity: this.merchantPhone,
            });
          } else {
            // This is a new charge
            payload.chargeSlabAddRequestList.push({
              transactionFeatureCode: 'PAYOUT_M',
              minAmount: charge.minAmount,
              maxAmount: charge.maxAmount,
              fixedChargeValue: charge.fixedCharge,
              percentageCharge: charge.percentageCharge,
              chargeSelector: charge.chargeSelector,
              configurationType: this.merchantPhone,
              configurationIdentity: this.merchantPhone,
            });
          }
        });
      } else {
        // In create mode, all charges go to add list
        payload.chargeSlabAddRequestList = formData.map((charge: any) => ({
          transactionFeatureCode: 'PAYOUT_M',
          minAmount: charge.minAmount,
          maxAmount: charge.maxAmount,
          fixedChargeValue: charge.fixedCharge,
          percentageCharge: charge.percentageCharge,
          chargeSelector: charge.chargeSelector,
          configurationType: this.merchantPhone,
          configurationIdentity: this.merchantPhone,
        }));
      }

      this.merchantDetailsService
        .updateMerchantChargeConfig(payload)
        .subscribe({
          next: (response) => {
            if (response.body.responseCode === 'S100000') {
              this.alertService.showSuccessMessage(
                response.body.responseMessage
              );
              this.router.navigate(['/admin/merchant/all']);
            } else {
              this.alertService.showErrorMessage(response.body.responseMessage);
            }
            this.isSaving = false;
          },
          error: (error) => {
            this.alertService.showErrorMessage(
              error.error?.responseMessage ||
                'An error occurred while saving charge configuration'
            );
            this.isSaving = false;
          },
        });
    } else {
      this.chargeForm.markAllAsTouched();
    }
  }

  private resetForm(): void {
    while (this.charges.length) {
      this.charges.removeAt(0);
    }
    this.charges.push(this.createChargeGroup());
  }

  // Add new method to check if form has changes
  private checkFormChanges(): void {
    if (!this.isEditMode) {
      this.hasFormChanges = this.charges.length > 0;
      return;
    }

    // Check if any charges were deleted
    if (this.deletedChargeIds.length > 0) {
      this.hasFormChanges = true;
      return;
    }

    // Check if any existing charges were modified
    const currentCharges = this.charges.controls.map(
      (control) => control.value
    );
    const hasModifiedCharges = currentCharges.some((charge) => {
      if (!charge.id) return true; // New charge added

      // Find original charge data
      const originalCharge = this.originalCharges.find(
        (id) => id === charge.id
      );
      if (!originalCharge) return true; // Charge not found in original list

      return false; // No changes
    });

    this.hasFormChanges = hasModifiedCharges;
  }

  // Add method to check if form is valid and has changes
  isFormValidAndChanged(): boolean {
    return this.chargeForm.valid && this.hasFormChanges;
  }
}
