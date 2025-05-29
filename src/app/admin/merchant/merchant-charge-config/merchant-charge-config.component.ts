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

interface Charge {
  id?: number;
  minAmount: number;
  maxAmount: number;
  fixedCharge: number;
  chargeSelector: string;
  percentageCharge: number;
}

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
  private originalCharges: Charge[] = [];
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

    // Subscribe to form array changes to re-validate on add/remove
    this.charges.valueChanges.subscribe(() => {
      this.checkFormChanges();
      this.validateAllForms();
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
      'INDIVIDUAL',
      this.merchantPhone
    );

    this.merchantDetailsService.getMerchantChargeConfig(queryModel).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === 'S100000' && res.body.data?.data) {
          while (this.charges.length) {
            this.charges.removeAt(0);
          }

          this.originalCharges = res.body.data.data.map((charge: any) => ({
            id: charge.id,
            minAmount: charge.minAmount,
            maxAmount: charge.maxAmount,
            fixedCharge: charge.fixedChargeValue,
            chargeSelector: charge.chargeSelector,
            percentageCharge: charge.percentageCharge,
          }));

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

          // Trigger initial validation after loading
          this.validateAllForms();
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
        id: [null],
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
    this.validateAllForms();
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
    this.validateAllForms(); // Re-validate after removal
    this.hasFormChanges = true;
  }

  validateAmountRange(index: number): void {
    this.validateAllForms();
  }

  validateFixedCharge(index: number): void {
    this.validateAllForms();
  }

  validateAmountRanges(): void {
    this.charges.controls.forEach((control) => {
      control.updateValueAndValidity();
    });
  }

  amountRangeValidator(
    control: AbstractControl
  ): { [key: string]: boolean } | null {
    const minAmount = control.get('minAmount')?.value;
    const maxAmount = control.get('maxAmount')?.value;

    if (minAmount !== null && maxAmount !== null && minAmount >= maxAmount) {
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
      return { fixedChargeExceedsMax: true };
    }

    return null;
  }

  crossFormValidator(
    control: AbstractControl
  ): { [key: string]: boolean } | null {
    const minAmount = control.get('minAmount')?.value;
    const formArray = control.parent as FormArray;

    if (!formArray || minAmount === null) return null;

    const currentIndex = formArray.controls.findIndex((c) => c === control);
    if (currentIndex === 0) return null;

    const previousForms = formArray.controls.slice(0, currentIndex);
    const hasInvalidMinAmount = previousForms.some((previousForm) => {
      const previousMaxAmount = previousForm.get('maxAmount')?.value;
      return previousMaxAmount !== null && minAmount <= previousMaxAmount;
    });

    if (hasInvalidMinAmount) {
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
        const existingCharges = this.charges.controls.map(
          (control) => control.value
        );

        const currentIds = existingCharges
          .filter((charge) => charge.id)
          .map((charge) => charge.id);

        payload.chargeSlabDeleteList = [...this.deletedChargeIds];

        existingCharges.forEach((charge) => {
          if (charge.id) {
            payload.chargeSlabUpdateRequestList.push({
              id: charge.id,
              transactionFeatureCode: 'PAYOUT_M',
              minAmount: charge.minAmount,
              maxAmount: charge.maxAmount,
              fixedChargeValue: charge.fixedCharge,
              percentageCharge: charge.percentageCharge,
              chargeSelector: charge.chargeSelector,
              configurationType: 'INDIVIDUAL',
              configurationIdentity: this.merchantPhone,
            });
          } else {
            payload.chargeSlabAddRequestList.push({
              transactionFeatureCode: 'PAYOUT_M',
              minAmount: charge.minAmount,
              maxAmount: charge.maxAmount,
              fixedChargeValue: charge.fixedCharge,
              percentageCharge: charge.percentageCharge,
              chargeSelector: charge.chargeSelector,
              configurationType: 'INDIVIDUAL',
              configurationIdentity: this.merchantPhone,
            });
          }
        });
      } else {
        payload.chargeSlabAddRequestList = formData.map((charge: any) => ({
          transactionFeatureCode: 'PAYOUT_M',
          minAmount: charge.minAmount,
          maxAmount: charge.maxAmount,
          fixedChargeValue: charge.fixedCharge,
          percentageCharge: charge.percentageCharge,
          chargeSelector: charge.chargeSelector,
          configurationType: 'INDIVIDUAL',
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
      this.validateAllForms();
    }
  }

  private resetForm(): void {
    while (this.charges.length) {
      this.charges.removeAt(0);
    }
    this.charges.push(this.createChargeGroup());
    this.validateAllForms();
  }

  private checkFormChanges(): void {
    if (!this.isEditMode) {
      this.hasFormChanges = this.charges.length > 0;
      return;
    }

    if (this.deletedChargeIds.length > 0) {
      this.hasFormChanges = true;
      return;
    }

    const currentCharges = this.charges.controls.map(
      (control) => control.value as Charge
    );
    const hasModifiedCharges = currentCharges.some((charge: Charge) => {
      if (!charge.id) return true; // New charge added

      const originalCharge = this.originalCharges.find(
        (c: Charge) => c.id === charge.id
      );
      if (!originalCharge) return true;

      // Compare each field
      const fieldsChanged =
        charge.minAmount !== originalCharge.minAmount ||
        charge.maxAmount !== originalCharge.maxAmount ||
        charge.fixedCharge !== originalCharge.fixedCharge ||
        charge.chargeSelector !== originalCharge.chargeSelector ||
        charge.percentageCharge !== originalCharge.percentageCharge;

      return fieldsChanged;
    });

    this.hasFormChanges = hasModifiedCharges;
  }

  isFormValidAndChanged(): boolean {
    const isValid = this.chargeForm.valid;
    const hasChanges = this.hasFormChanges;
    console.log('Form valid:', isValid, 'Has changes:', hasChanges);
    return isValid && hasChanges;
  }

  private validateAllForms(): void {
    this.charges.controls.forEach((control, index) => {
      // Clear existing errors
      ['minAmount', 'maxAmount', 'fixedCharge'].forEach((field) => {
        const fieldControl = control.get(field);
        if (fieldControl) {
          fieldControl.setErrors(null);
          fieldControl.markAsTouched();
        }
      });

      // Validate min amount against previous forms
      const minAmount = control.get('minAmount')?.value;
      if (minAmount !== null && index > 0) {
        const previousForms = this.charges.controls.slice(0, index);
        const hasInvalidMinAmount = previousForms.some((previousForm) => {
          const previousMaxAmount = previousForm.get('maxAmount')?.value;
          return previousMaxAmount !== null && minAmount <= previousMaxAmount;
        });

        if (hasInvalidMinAmount) {
          control.get('minAmount')?.setErrors({ invalidMinAmount: true });
        }
      }

      // Validate max amount against min amount
      const maxAmount = control.get('maxAmount')?.value;
      if (maxAmount !== null && minAmount !== null && maxAmount <= minAmount) {
        control.get('maxAmount')?.setErrors({ invalidMaxAmount: true });
      }

      // Validate fixed charge
      const fixedCharge = control.get('fixedCharge')?.value;
      if (
        fixedCharge !== null &&
        maxAmount !== null &&
        fixedCharge > maxAmount
      ) {
        control.get('fixedCharge')?.setErrors({ fixedChargeExceedsMax: true });
      }

      // Re-run all validators for the form group
      control.updateValueAndValidity({ onlySelf: true, emitEvent: false });
    });

    // Update validity of the entire form array
    this.charges.updateValueAndValidity({ emitEvent: false });
  }
}
