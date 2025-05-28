import { HttpResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable, finalize } from 'rxjs';
import { MessageService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { FraudService } from '../fraud.service';
import { IFraudRule } from '../fraud.model';

type FraudRuleFormGroupContent = {
  id: FormControl<number | null>;
  ruleName: FormControl<string | null>;
  description: FormControl<string | null>;
  userType: FormControl<number | null>;
  startDate: FormControl<string | null>;
  endDate: FormControl<string | null>;
  isGeoLocationActive: FormControl<boolean | null>;
  distance: FormControl<number | null>;
  transactionCount: FormControl<number | null>;
  transactionFeatureName: FormControl<string | null>;
  transactionFeatureCode: FormControl<string | null>;
  amount: FormControl<number | null>;
  amountCondition: FormControl<number | null>;
  timeInterval: FormControl<number | null>;
  unitOfTime: FormControl<number | null>;
  isRatio: FormControl<boolean | null>;
  isSameSender: FormControl<boolean | null>;
  isSameReceiver: FormControl<boolean | null>;
  isSameAmount: FormControl<boolean | null>;
  isActive: FormControl<boolean | null>;
  accountActivityFraud: FormControl<boolean | null>;
  transactionalFraud: FormControl<boolean | null>;
  checkLoginActivity: FormControl<boolean | null>;
  sendSms: FormControl<boolean | null>;
  sendEmail: FormControl<boolean | null>;
};

export type FraudRuleFormGroup = FormGroup<FraudRuleFormGroupContent>;

@Component({
  selector: 'app-config-fraud-rule',
  templateUrl: './config-fraud-rule.component.html',
  styleUrls: ['./config-fraud-rule.component.scss'],
})
export class ConfigFraudRuleComponent implements OnInit {
  isSaving = false;
  fraudRule: IFraudRule | null = null;
  editForm: FraudRuleFormGroup = this.createFraudRuleFormGroup();
  isEditMode = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  isGeoLocationActive = false;
  isActive: any;
  isSameReceiver: any;
  isSameSender: any;
  isRatio: any;
  isSameAmount: any;
  accountActivityFraud: boolean = false;
  transactionalFraud: boolean = false;
  checkLoginActivity: boolean = false;
  sendSms: boolean = false;
  sendEmail: boolean = false;
  minDate: Date = new Date();
  showAmountField: boolean = false;
  showUnitOfTime: boolean = false;

  transactionFeatures: any[] = [];
  timeUnits = [
    { name: 'Second', value: 0 },
    { name: 'Minute', value: 1 },
    { name: 'Hour', value: 2 },
    { name: 'Day', value: 3 },
    { name: 'Week', value: 4 },
    { name: 'Month', value: 5 },
    { name: 'Year', value: 6 },
  ];
  amountConditions = [
    { name: 'Transaction amount less than', value: 1 },
    { name: 'Transaction amount equals', value: 2 },
    { name: 'Transaction amount greater than', value: 3 },
  ];
  userTypes = [
    { name: 'Customer', code: 1 },
    { name: 'Merchant', code: 2 },
    { name: 'Agent', code: 3 },
    { name: 'Distributor', code: 4 },
    { name: 'Dsr', code: 5 },
    { name: 'Self', code: 6 },
    { name: 'Admin', code: 7 },
    { name: 'Personal Retail A/C', code: 8 },
  ];

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    protected fraudService: FraudService,
    protected tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute.snapshot.params['id'];
    if (id) {
      this.getDetails(id);
      this.isEditMode = true;
    }
    // this.loadTransactionFeatures();
    this.updateValidationBasedOnRatio();
    this.setupGeolocationCheckListener();
  }

  loadTransactionFeatures(userTypeCode: number): void {
    this.fraudService.getTransactionFeatures(userTypeCode).subscribe({
      next: (res: any) => {
        this.transactionFeatures = res.data;
      },
      error: (err: any) => console.error(err),
    });
  }

  onUserTypeChange(event: any): void {
    if (event.value) {
      this.loadTransactionFeatures(event.value);
    }
  }

  createFraudRuleFormGroup(): FraudRuleFormGroup {
    return new FormGroup<FraudRuleFormGroupContent>({
      id: new FormControl(null),
      ruleName: new FormControl<string>('', {
        validators: [Validators.required],
        nonNullable: true,
      }),
      description: new FormControl<string>('', {
        validators: [Validators.required],
        nonNullable: true,
      }),
      userType: new FormControl(null, { nonNullable: false }),
      startDate: new FormControl('', {
        validators: [Validators.required],
        nonNullable: true,
      }),
      endDate: new FormControl('', {
        validators: [Validators.required],
        nonNullable: true,
      }),
      isGeoLocationActive: new FormControl<boolean>(false, { nonNullable: true }),
      distance: new FormControl(null, { nonNullable: true }),
      transactionCount: new FormControl(null, { nonNullable: true }),
      transactionFeatureName: new FormControl<string>('', {
        nonNullable: true,
      }),
      transactionFeatureCode: new FormControl(null, { nonNullable: false }),
      amount: new FormControl(null, { nonNullable: true }),
      amountCondition: new FormControl(null, { nonNullable: true }),
      timeInterval: new FormControl(null, { nonNullable: true }),
      unitOfTime: new FormControl(null, {
        nonNullable: true,
      }),
      isRatio: new FormControl<boolean>(false, { nonNullable: true }),
      isSameSender: new FormControl<boolean>(false, { nonNullable: true }),
      isSameReceiver: new FormControl<boolean>(false, { nonNullable: true }),
      isSameAmount: new FormControl<boolean>(false, { nonNullable: true }),
      isActive: new FormControl<boolean>(true, { nonNullable: true }),
      accountActivityFraud: new FormControl<boolean>(false, { nonNullable: true }),
      transactionalFraud: new FormControl<boolean>(false, { nonNullable: true }),
      checkLoginActivity: new FormControl<boolean>(false, { nonNullable: true }),
      sendSms: new FormControl<boolean>(false, { nonNullable: true }),
      sendEmail: new FormControl<boolean>(false, { nonNullable: true }),
    });
  }

  loadData(): void {
    this.previousData = { ...this.fraudRule };
    this.updatedData = this.editForm.getRawValue();
  }

  submit(): void {
    this.isSaving = true;
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);

    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      if (this.remarksDetails.startsWith('F')) {
        this.subscribeToSaveResponse(
          this.fraudService.update(
            this.updatedData,
            this.displayData,
            this.remarksDetails
          )
        );
      } else {
        this.isSaving = false;
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
      }
    } else {
      this.remarksDetails = 'New fraud rule has been created';
      this.subscribeToSaveResponse(
        this.fraudService.create(
          this.updatedData,
          this.displayData,
          this.remarksDetails
        )
      );
    }
  }

  getDetails(id: string): void {
    this.fraudService.find(id).subscribe({
      next: (res: any) => {
        this.fraudRule = res.body.data;
        if (this.fraudRule) {
          // First load transaction features for the user type
          if (this.fraudRule.userType) {
            this.loadTransactionFeatures(this.fraudRule.userType);
          }
          // Then update the form
          this.updateForm(this.fraudRule);
        }
      },
      error: (err: any) => console.error(err),
    });
  }

  protected subscribeToSaveResponse(result: Observable<any>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: (res: any) =>
        this.onSaveSuccess(res.body.responseMessage, res.body.responseCode),
      error: (err) =>
        this.onSaveError(err.error.responseMessage, err.error.responseCode),
    });
  }

  protected onSaveSuccess(message: string, code: string): void {
    this.alertService.showCommonAlertMessage(message, code);
    this.previousState();
  }

  protected onSaveError(message: string, code: string): void {
    this.alertService.showCommonAlertMessage(message, code);
  }

  protected onSaveFinalize(): void {
    this.isSaving = false;
  }

  protected updateForm(fraudRule: IFraudRule): void {
    this.fraudRule = fraudRule;
    this.showUnitOfTime = fraudRule.timeInterval !== null && fraudRule.timeInterval !== undefined && fraudRule.timeInterval > 0;
    // Format dates properly before patching the form
    if (fraudRule.startDate) {
      // Convert ISO string to Date object
      const startDate = new Date(fraudRule.startDate);
      fraudRule.startDate = startDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    }

    if (fraudRule.endDate) {
      // Convert ISO string to Date object
      const endDate = new Date(fraudRule.endDate);
      fraudRule.endDate = endDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    }

    // Set isRatio value to component property to trigger UI updates
    this.isRatio = fraudRule.isRatio;
    this.isSameSender = fraudRule.isSameSender;
    this.isSameReceiver = fraudRule.isSameReceiver;
    this.isSameAmount = fraudRule.isSameAmount;
    this.isActive = fraudRule.isActive;

    // Now patch the form with the formatted data
    this.editForm.patchValue(fraudRule);

    // If it's a ratio rule, make sure to set the transaction volume
    if (fraudRule.isRatio && fraudRule.transactionCount) {
      this.editForm
        .get('transactionCount')
        ?.setValue(fraudRule.transactionCount);
    }

    // Log the form values for debugging
    console.log('Form values after patch:', this.editForm.value);
  }

  previousState(): void {
    window.history.back();
  }

  onAmountConditionChange(event: any) {
    // Show amount field when any amount condition is selected
    this.showAmountField = event.value !== null;
  }

  onTimeIntervalChange(event: any): void {
    const value = event.target.value;
    this.showUnitOfTime = value !== null && value !== '' && value > 0;
  }

  updateValidationBasedOnRatio(): void {
    this.editForm.get('isRatio')?.valueChanges.subscribe(isRatio => {
      const transactionCountControl = this.editForm.get('transactionCount');
      
      if (isRatio) {
        // If Transaction Ratio Check is checked, keep transactionCount required
        transactionCountControl?.setValidators([Validators.required]);
      } else {
        // If Transaction Ratio Check is not checked, keep transactionCount required
        transactionCountControl?.setValidators([Validators.required]);
      }
      
      transactionCountControl?.updateValueAndValidity();
    });
  }

  onServiceChange(event: any): void {
    const selectedCode = event.value;
    const selectedFeature = this.transactionFeatures.find(
      (item) => item.transactionFeatureCode === selectedCode
    );

    if (selectedFeature) {
      this.editForm
        .get('transactionFeatureName')
        ?.setValue(selectedFeature.transactionFeatureName);
    }
  }

  private setupGeolocationCheckListener(): void {
    this.editForm.get('isGeoLocationActive')?.valueChanges.subscribe(isChecked => {
      this.isGeoLocationActive = isChecked ?? false;
      const distanceControl = this.editForm.get('distance');
      
      if (isChecked) {
        // Make distance required when geolocation check is enabled
        distanceControl?.setValidators([Validators.required]);
        // Clear other field validations
        this.clearOtherFieldValidations();
      } else {
        // Remove distance validation when geolocation check is disabled
        distanceControl?.clearValidators();
        // Restore other field validations
        this.restoreOtherFieldValidations();
      }
      
      distanceControl?.updateValueAndValidity();
      this.editForm.updateValueAndValidity();
    });
  }

  private clearOtherFieldValidations(): void {
    const controls = [
      'timeInterval',
      'unitOfTime',
      'transactionCount',
      'amount',
      'amountCondition'
    ];
    
    controls.forEach(controlName => {
      const control = this.editForm.get(controlName);
      if (control) {
        control.clearValidators();
        control.updateValueAndValidity();
      }
    });
  }

  private restoreOtherFieldValidations(): void {
    // Restore required validations for essential fields
    const requiredControls = ['ruleName', 'description', 'startDate', 'endDate'];
    requiredControls.forEach(controlName => {
      const control = this.editForm.get(controlName);
      if (control) {
        control.setValidators([Validators.required]);
        control.updateValueAndValidity();
      }
    });
  }
}
