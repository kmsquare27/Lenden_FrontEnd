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
import { FormsModule } from '@angular/forms';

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
  sendSMS: FormControl<boolean | null>;
  sendEmail: FormControl<boolean | null>;
  fraudType: FormControl<string | null>;
  isLoginActivity: FormControl<boolean | null>;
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
  fraudType: string = 'transactional';
  selectedTransactionType: string = ''; // 'ratio', 'geolocation', or ''
  transactionType: string = '';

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
    { name: 'Personal Retail A/C', code: 8 },
  ];
  fraudTypes = [
    { name: 'Transactional Fraudulence', value: 'transactional' },
    { name: 'Account Activity Fraudulence', value: 'account' },
  ];
  isActive: any;
  isSameReceiver: any;
  isSameSender: any;
  isRatio: any;
  minDate: Date = new Date();
  isSameAmount: any;
  sendSMS: boolean = false;
  sendEmail: boolean = false;
  isLoginActivity: boolean = false;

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
    } else {
      this.editForm.patchValue({ fraudType: 'transactional' });
      this.updateFormValidations();
    }
    this.updateValidationBasedOnRatio();
    this.setupFraudTypeChangeListener();
    this.setupUserTypeChangeListener(); // Add listener for userType changes
    this.setupGeolocationCheckListener(); // <-- Ensure geolocation listener is set up
  }

  onFraudTypeChange(event: any): void {
    const value = event.value;
    this.fraudType = value;
    this.editForm.get('fraudType')?.setValue(value);
    this.updateFormValidations();
  }

  onTransactionTypeChange(type: string): void {
    this.transactionType = type;
    this.selectedTransactionType = type;

    if (type === 'ratio') {
      this.isRatio = true;
      this.isGeoLocationActive = false;
      this.editForm.get('isRatio')?.setValue(true);
      this.editForm.get('isGeoLocationActive')?.setValue(false);
    } else if (type === 'geolocation') {
      this.isRatio = false;
      this.isGeoLocationActive = true;
      this.editForm.get('isRatio')?.setValue(false);
      this.editForm.get('isGeoLocationActive')?.setValue(true);
    }

    this.updateFormValidations();
  }

  setupFraudTypeChangeListener(): void {
    this.editForm.get('fraudType')?.valueChanges.subscribe((fraudType) => {
      this.fraudType = fraudType ?? 'transactional';
      this.updateFormValidations();
    });
  }

  setupUserTypeChangeListener(): void {
    this.editForm.get('userType')?.valueChanges.subscribe((userType) => {
      const transactionFeatureCodeControl = this.editForm.get(
        'transactionFeatureCode'
      );
      if (userType && this.fraudType === 'transactional') {
        transactionFeatureCodeControl?.setValidators([Validators.required]);
        this.loadTransactionFeatures(userType);
      } else {
        transactionFeatureCodeControl?.clearValidators();
        transactionFeatureCodeControl?.setValue(null);
      }
      transactionFeatureCodeControl?.updateValueAndValidity();
    });
  }

  updateFormValidations(): void {
    const userTypeControl = this.editForm.get('userType');
    const transactionFeatureCodeControl = this.editForm.get(
      'transactionFeatureCode'
    );
    const isGeoLocationActiveControl = this.editForm.get('isGeoLocationActive');
    const distanceControl = this.editForm.get('distance');
    const amountControl = this.editForm.get('amount');
    const amountConditionControl = this.editForm.get('amountCondition');
    const isRatioControl = this.editForm.get('isRatio');
    const isSameSenderControl = this.editForm.get('isSameSender');
    const isSameReceiverControl = this.editForm.get('isSameReceiver');
    const isLoginActivityControl = this.editForm.get('isLoginActivity');
    const transactionCountControl = this.editForm.get('transactionCount');
    const timeIntervalControl = this.editForm.get('timeInterval');
    const unitOfTimeControl = this.editForm.get('unitOfTime');

    if (this.fraudType === 'account') {
      userTypeControl?.clearValidators();
      userTypeControl?.setValue(null);
      userTypeControl?.updateValueAndValidity();

      transactionFeatureCodeControl?.clearValidators();
      transactionFeatureCodeControl?.setValue(null);
      transactionFeatureCodeControl?.updateValueAndValidity();

      isGeoLocationActiveControl?.clearValidators();
      isGeoLocationActiveControl?.setValue(false);
      isGeoLocationActiveControl?.updateValueAndValidity();

      distanceControl?.clearValidators();
      distanceControl?.setValue(null);
      distanceControl?.updateValueAndValidity();

      amountControl?.clearValidators();
      amountControl?.setValue(null);
      amountControl?.updateValueAndValidity();

      amountConditionControl?.clearValidators();
      amountConditionControl?.setValue(null);
      amountConditionControl?.updateValueAndValidity();

      isRatioControl?.clearValidators();
      isRatioControl?.setValue(false);
      isRatioControl?.updateValueAndValidity();

      isSameSenderControl?.clearValidators();
      isSameSenderControl?.setValue(false);
      isSameSenderControl?.updateValueAndValidity();

      isSameReceiverControl?.clearValidators();
      isSameReceiverControl?.setValue(false);
      isSameReceiverControl?.updateValueAndValidity();

      isLoginActivityControl?.setValidators([Validators.required]);
      isLoginActivityControl?.updateValueAndValidity();

      transactionCountControl?.setValidators([Validators.required]);
      transactionCountControl?.updateValueAndValidity();
      timeIntervalControl?.setValidators([]);
      timeIntervalControl?.updateValueAndValidity();
      unitOfTimeControl?.setValidators([]);
      unitOfTimeControl?.updateValueAndValidity();
    } else if (this.transactionType === 'geolocation') {
      // Only distance is required, clear others
      userTypeControl?.clearValidators();
      userTypeControl?.updateValueAndValidity();
      transactionFeatureCodeControl?.clearValidators();
      transactionFeatureCodeControl?.updateValueAndValidity();
      isGeoLocationActiveControl?.setValidators([]);
      isGeoLocationActiveControl?.updateValueAndValidity();
      distanceControl?.setValidators([Validators.required]);
      distanceControl?.updateValueAndValidity();
      amountControl?.clearValidators();
      amountControl?.setValue(null);
      amountControl?.updateValueAndValidity();
      amountConditionControl?.clearValidators();
      amountConditionControl?.setValue(null);
      amountConditionControl?.updateValueAndValidity();
      isRatioControl?.clearValidators();
      isRatioControl?.setValue(false);
      isRatioControl?.updateValueAndValidity();
      isSameSenderControl?.clearValidators();
      isSameSenderControl?.setValue(false);
      isSameSenderControl?.updateValueAndValidity();
      isSameReceiverControl?.clearValidators();
      isSameReceiverControl?.setValue(false);
      isSameReceiverControl?.updateValueAndValidity();
      isLoginActivityControl?.clearValidators();
      isLoginActivityControl?.setValue(false);
      isLoginActivityControl?.updateValueAndValidity();
      transactionCountControl?.clearValidators();
      transactionCountControl?.setValue(null);
      transactionCountControl?.updateValueAndValidity();
      timeIntervalControl?.clearValidators();
      timeIntervalControl?.setValue(null);
      timeIntervalControl?.updateValueAndValidity();
      unitOfTimeControl?.clearValidators();
      unitOfTimeControl?.setValue(null);
      unitOfTimeControl?.updateValueAndValidity();
    } else {
      userTypeControl?.clearValidators();
      userTypeControl?.updateValueAndValidity();
      // Set transactionFeatureCode validators based on userType
      if (userTypeControl?.value) {
        transactionFeatureCodeControl?.setValidators([Validators.required]);
      } else {
        transactionFeatureCodeControl?.clearValidators();
        transactionFeatureCodeControl?.setValue(null);
      }
      transactionFeatureCodeControl?.updateValueAndValidity();
      isGeoLocationActiveControl?.setValidators([]);
      isGeoLocationActiveControl?.updateValueAndValidity();
      distanceControl?.setValidators(
        this.isGeoLocationActive ? [Validators.required] : []
      );
      distanceControl?.updateValueAndValidity();
      amountControl?.setValidators(
        this.showAmountField ? [Validators.required] : []
      );
      amountControl?.updateValueAndValidity();
      amountConditionControl?.setValidators([]);
      amountConditionControl?.updateValueAndValidity();
      isRatioControl?.setValidators([]);
      isRatioControl?.updateValueAndValidity();
      isSameSenderControl?.setValidators([]);
      isSameSenderControl?.updateValueAndValidity();
      isSameReceiverControl?.setValidators([]);
      isSameReceiverControl?.updateValueAndValidity();
      isLoginActivityControl?.clearValidators();
      isLoginActivityControl?.setValue(false);
      isLoginActivityControl?.updateValueAndValidity();
      transactionCountControl?.setValidators([Validators.required]);
      transactionCountControl?.updateValueAndValidity();
      timeIntervalControl?.setValidators([]);
      timeIntervalControl?.updateValueAndValidity();
      unitOfTimeControl?.setValidators([]);
      unitOfTimeControl?.updateValueAndValidity();
    }
  }

  loadTransactionFeatures(userTypeCode: number): void {
    if (this.fraudType !== 'transactional') return;

    this.fraudService.getTransactionFeatures(userTypeCode).subscribe({
      next: (res: any) => {
        this.transactionFeatures = res.data;
      },
      error: (err: any) => console.error(err),
    });
  }

  onUserTypeChange(event: any): void {
    if (this.fraudType === 'transactional') {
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
      isGeoLocationActive: new FormControl<boolean>(false, {
        nonNullable: true,
      }),
      distance: new FormControl(null, { nonNullable: true }),
      transactionCount: new FormControl(null, { nonNullable: true }),
      transactionFeatureName: new FormControl<string>('', {
        nonNullable: true,
      }),
      transactionFeatureCode: new FormControl(null, { nonNullable: false }),
      amount: new FormControl(null, { nonNullable: true }),
      amountCondition: new FormControl(null, { nonNullable: true }),
      timeInterval: new FormControl(null, { nonNullable: true }),
      unitOfTime: new FormControl(null, { nonNullable: true }),
      isRatio: new FormControl<boolean>(false, { nonNullable: true }),
      isSameSender: new FormControl<boolean>(false, { nonNullable: true }),
      isSameReceiver: new FormControl<boolean>(false, { nonNullable: true }),
      isSameAmount: new FormControl<boolean>(false, { nonNullable: true }),
      isActive: new FormControl<boolean>(true, { nonNullable: true }),
      sendSMS: new FormControl<boolean>(false, { nonNullable: true }),
      sendEmail: new FormControl<boolean>(false, { nonNullable: true }),
      fraudType: new FormControl<string>('transactional', {
        nonNullable: true,
      }),
      isLoginActivity: new FormControl<boolean>(false, { nonNullable: true }),
    });
  }

  loadData(): void {
    this.previousData = { ...this.fraudRule };
    const formValue = this.editForm.getRawValue();

    const toBool = (val: any) => val === true || val === 'true';

    const formatAccountDate = (date: string | null, isStart: boolean) => {
      if (!date) return null;
      return date + (isStart ? 'T00:00:00' : 'T23:59:59');
    };

    let startDate = formValue.startDate ?? null;
    let endDate = formValue.endDate ?? null;

    if (formValue.fraudType === 'account') {
      startDate = formatAccountDate(formValue.startDate, true);
      endDate = formatAccountDate(formValue.endDate, false);
    }

    this.updatedData = {
      accountActivityFraud: toBool(formValue.fraudType === 'account'),
      transactionalFraud: toBool(formValue.fraudType === 'transactional'),
      ruleName: formValue.ruleName ?? null,
      description: formValue.description ?? null,
      userType: formValue.userType ?? null,
      startDate: startDate,
      endDate: endDate,
      transactionCount: formValue.transactionCount ?? null,
      transactionFeatureName: formValue.transactionFeatureName ?? null,
      transactionFeatureCode: formValue.transactionFeatureCode ?? null,
      amount: formValue.amount ?? null,
      amountCondition: formValue.amountCondition ?? null,
      timeInterval: formValue.timeInterval ?? null,
      unitOfTime: formValue.unitOfTime ?? null,
      isRatio: toBool(formValue.isRatio),
      isSameSender: toBool(formValue.isSameSender),
      isSameReceiver: toBool(formValue.isSameReceiver),
      isSameAmount: toBool(formValue.isSameAmount),
      isActive: toBool(formValue.isActive),
      sendEmail: toBool(formValue.sendEmail),
      sendSms: toBool(formValue.sendSMS),
      checkLoginActivity: toBool(formValue.isLoginActivity),
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  submit(): void {
    this.isSaving = true;
    this.loadData();

    console.log('Fraud Rule Payload:', this.updatedData);

    if (this.isEditMode) {
      // Ensure ruleId is set to the current fraudRule.id in edit mode
      if (this.fraudRule && this.fraudRule.id) {
        this.updatedData.id = this.fraudRule.id;
      }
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
          this.fraudType = this.fraudRule.fraudType ?? 'transactional';

          if (this.fraudRule.userType && this.fraudType === 'transactional') {
            this.loadTransactionFeatures(this.fraudRule.userType);
          }

          this.updateForm(this.fraudRule);
          this.updateFormValidations();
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
    this.showUnitOfTime =
      fraudRule.timeInterval !== null &&
      fraudRule.timeInterval !== undefined &&
      fraudRule.timeInterval > 0;

    if (fraudRule.startDate) {
      const startDate = new Date(fraudRule.startDate);
      fraudRule.startDate = startDate.toISOString().split('T')[0];
    }

    if (fraudRule.endDate) {
      const endDate = new Date(fraudRule.endDate);
      fraudRule.endDate = endDate.toISOString().split('T')[0];
    }

    this.isRatio = fraudRule.isRatio;
    this.isSameSender = fraudRule.isSameSender;
    this.isSameReceiver = fraudRule.isSameReceiver;
    this.isSameAmount = fraudRule.isSameAmount;
    this.isActive = fraudRule.isActive;
    this.sendSMS = fraudRule.sendSMS || false;
    this.sendEmail = fraudRule.sendEmail || false;
    this.isLoginActivity =
      fraudRule.isLoginActivity || fraudRule.checkLoginActivity || false;

    if (fraudRule.accountActivityFraud) {
      this.fraudType = 'account';
    } else if (fraudRule.transactionalFraud) {
      this.fraudType = 'transactional';
    } else {
      this.fraudType = fraudRule.fraudType ?? 'transactional';
    }

    // Set the selected transaction type based on existing values
    if (fraudRule.isGeoLocationActive) {
      this.selectedTransactionType = 'geolocation';
    } else if (fraudRule.isRatio) {
      this.selectedTransactionType = 'ratio';
    } else {
      this.selectedTransactionType = '';
    }

    this.editForm.patchValue({
      ...fraudRule,
      fraudType: this.fraudType,
      isLoginActivity:
        fraudRule.isLoginActivity || fraudRule.checkLoginActivity || false,
    });

    // Ensure amount field is shown if amountCondition is present
    this.showAmountField =
      fraudRule.amountCondition !== null &&
      fraudRule.amountCondition !== undefined;

    if (fraudRule.isRatio && fraudRule.transactionCount) {
      this.editForm
        .get('transactionCount')
        ?.setValue(fraudRule.transactionCount);
    }
  }

  previousState(): void {
    window.history.back();
  }

  showAmountField: boolean = false;
  showUnitOfTime: boolean = false;

  onAmountConditionChange(event: any) {
    this.showAmountField = event.value !== null;
    // Clear amount field when amount condition changes
    this.editForm.get('amount')?.setValue(null);
  }

  onTimeIntervalChange(event: any): void {
    const value = event.target.value;
    this.showUnitOfTime = value !== null && value !== '' && value > 0;
  }

  updateValidationBasedOnRatio(): void {
    this.editForm.get('isRatio')?.valueChanges.subscribe((isRatio) => {
      const transactionCountControl = this.editForm.get('transactionCount');
      const amountControl = this.editForm.get('amount');
      const amountConditionControl = this.editForm.get('amountCondition');

      if (isRatio) {
        transactionCountControl?.setValue(null);
        amountControl?.setValue(null);
        amountConditionControl?.setValue(null);
      }
      transactionCountControl?.setValidators([Validators.required]);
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
    // Clear amount condition and amount fields when service changes
    this.editForm.get('amountCondition')?.setValue(null);
    this.editForm.get('amount')?.setValue(null);
  }

  private setupGeolocationCheckListener(): void {
    this.editForm
      .get('isGeoLocationActive')
      ?.valueChanges.subscribe((isChecked) => {
        this.isGeoLocationActive = isChecked ?? false;
        const distanceControl = this.editForm.get('distance');
        if (isChecked) {
          distanceControl?.setValidators([Validators.required]);
          this.clearOtherFieldValidations();
        } else {
          distanceControl?.clearValidators();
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
      'amountCondition',
    ];
    controls.forEach((controlName) => {
      const control = this.editForm.get(controlName);
      if (control) {
        control.clearValidators();
        control.setValue(null);
        control.updateValueAndValidity();
      }
    });
  }

  private restoreOtherFieldValidations(): void {
    const requiredControls = [
      'ruleName',
      'description',
      'startDate',
      'endDate',
    ];
    requiredControls.forEach((controlName) => {
      const control = this.editForm.get(controlName);
      if (control) {
        control.setValidators([Validators.required]);
        control.updateValueAndValidity();
      }
    });
  }

  toggleTransactionType(type: string): void {
    if (this.transactionType === type) {
      this.transactionType = '';
      this.selectedTransactionType = '';
      this.isRatio = false;
      this.isGeoLocationActive = false;
      this.editForm.get('isRatio')?.setValue(false);
      this.editForm.get('isGeoLocationActive')?.setValue(false);
    } else {
      this.transactionType = type;
      this.selectedTransactionType = type;
      if (type === 'ratio') {
        this.isRatio = true;
        this.isGeoLocationActive = false;
        this.editForm.get('isRatio')?.setValue(true);
        this.editForm.get('isGeoLocationActive')?.setValue(false);
      } else if (type === 'geolocation') {
        this.isRatio = false;
        this.isGeoLocationActive = true;
        this.editForm.get('isRatio')?.setValue(false);
        this.editForm.get('isGeoLocationActive')?.setValue(true);
      }
    }
    this.updateFormValidations();
  }

  // Add this method to handle transaction count changes
  onTransactionCountChange(event: any): void {
    const value = event.target.value;
    this.showUnitOfTime = value !== null && value !== '' && Number(value) > 0;
  }

  logUserType(event: any): void {
    console.log('User Type selected:', event.value);
  }
}
