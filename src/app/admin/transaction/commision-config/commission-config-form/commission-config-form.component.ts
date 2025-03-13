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
    this.commissionConfigForm.patchValue(data);
  }

  ngOnInit(): void {
    // this.initForm();
    // this.loadDropDownData();
    // this.setupFormValidation();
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
      slabMinimumAmount: this.commissionConfigDetails?.slabMinimumAmount, // New field
      slabMaximumAmount: this.commissionConfigDetails?.slabMaximumAmount, // New field
      fixedCommissionValue: this.commissionConfigDetails?.fixedCommissionValue,
      commissionSelector: this.commissionConfigDetails?.commissionSelector,
      paymentType: this.commissionConfigDetails?.paymentType,
      paymentDays: this.commissionConfigDetails?.paymentDays,
      percentageCommission: this.commissionConfigDetails?.percentageCommission,
      isActive: this.commissionConfigDetails?.isActive,
    };
    this.updatedData = {
      userType: this.commissionConfigForm?.value?.userType,
      transactionFeatureCode:
        this.commissionConfigForm?.value?.transactionFeatureCode,
      slabMinimumAmount: this.commissionConfigForm?.value?.slabMinimumAmount, // New field
      slabMaximumAmount: this.commissionConfigForm?.value?.slabMaximumAmount, // New field
      fixedCommissionValue:
        this.commissionConfigForm?.value?.fixedCommissionValue,
      commissionSelector: this.commissionConfigForm?.value?.commissionSelector,
      paymentType: this.commissionConfigForm?.value?.paymentType,
      paymentDays: this.commissionConfigForm?.value?.paymentDays,
      percentageCommission:
        this.commissionConfigForm?.value?.percentageCommission,
      isActive: this.commissionConfigForm?.value?.isActive,
    };
  }

  private initForm(): void {
    this.commissionConfigForm = this.fb.group({
      userType: [UserType.Distributor, [Validators.required]],
      transactionFeatureCode: ['', [Validators.required]],
      slabMinimumAmount: [null, [Validators.required, Validators.min(0)]], // New field
      slabMaximumAmount: [null, [Validators.required, Validators.min(0)]], // New field
      fixedCommissionValue: [null, [Validators.required, Validators.min(0)]],
      commissionSelector: [CommissionSelector.Fixed, [Validators.required]],
      paymentType: [PaymentType.Instant, [Validators.required]],
      paymentDays: [null],
      percentageCommission: [
        null,
        [Validators.required, Validators.min(0), Validators.max(100)],
      ],
      isActive: [true, [Validators.required]],
    });

    // Only monitor paymentType for paymentDays dependency
    this.commissionConfigForm.get('paymentType')?.valueChanges.subscribe(() => {
      this.updatePaymentDaysValidation();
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
    // Combine all form control subscriptions
    const formControls = ['paymentType', 'commissionSelector'];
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

  private updateValidators(): void {
    this.updatePaymentDaysValidation();
    // Add any other validation updates here if needed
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
