import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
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

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private chargeService: ChargeService,
    private merchantDetailsService: MerchantDetailsService
  ) {
    this.chargeForm = this.fb.group({
      charges: this.fb.array([this.createChargeGroup()]),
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
      this.merchantPhone, // configurationType
      this.merchantPhone // configurationIdentity
    );

    this.merchantDetailsService.getMerchantChargeConfig(queryModel).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === 'OPERATION_SUCCESSFUL' && res.body.data) {
          // Clear existing form array
          while (this.charges.length) {
            this.charges.removeAt(0);
          }

          // Add charge configurations from API response
          res.body.data.forEach((charge: any) => {
            this.charges.push(
              this.fb.group(
                {
                  id: [charge.id], // Store the ID from API response
                  minAmount: [
                    charge.minAmount,
                    [Validators.required, Validators.min(0)],
                  ],
                  maxAmount: [
                    charge.maxAmount,
                    [Validators.required, Validators.min(0)],
                  ],
                  fixedCharge: [
                    charge.fixedCharge,
                    [Validators.required, Validators.min(0)],
                  ],
                  chargeSelector: [charge.chargeSelector, Validators.required],
                  percentageCharge: [
                    charge.percentageCharge,
                    [
                      Validators.required,
                      Validators.min(0),
                      Validators.max(100),
                    ],
                  ],
                },
                {
                  validators: [
                    this.amountRangeValidator,
                    this.fixedChargeValidator,
                    this.crossFormValidator,
                  ],
                }
              )
            );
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
    // Validate the new group against previous ones
    this.validateAmountRanges();
  }

  removeCard(index: number): void {
    this.charges.removeAt(index);
    // Revalidate remaining groups after removal
    this.validateAmountRanges();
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
    if (this.chargeForm.valid) {
      this.isSaving = true;
      const formData = this.chargeForm.value.charges;

      const payload = {
        transactionFeatureCode: 'PAYOUT_M',
        configurationType: this.merchantPhone,
        configurationIdentity: this.merchantPhone,
        chargeSlabAddRequestList: [],
        chargeSlabUpdateRequestList: [],
        chargeSlabDeleteList: [],
      };

      if (this.isEditMode) {
        // In edit mode, all existing charges go to update list
        payload.chargeSlabUpdateRequestList = formData.map((charge: any) => ({
          id: charge.id, // Assuming id is stored in the form
          transactionFeatureCode: 'PAYOUT_M',
          minAmount: charge.minAmount,
          maxAmount: charge.maxAmount,
          fixedChargeValue: charge.fixedCharge,
          percentageCharge: charge.percentageCharge,
          chargeSelector: charge.chargeSelector,
          configurationType: this.merchantPhone,
          configurationIdentity: this.merchantPhone,
        }));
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

      console.log('Payload:', payload);
      // TODO: Add API call here
      this.isSaving = false;
    } else {
      this.chargeForm.markAllAsTouched();
    }
  }
}
