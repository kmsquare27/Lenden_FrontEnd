import { HttpResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable, finalize } from 'rxjs';
import { IAutoPayPolicy, NewAutoPayPolicy } from '../auto-pay-policy.model';
import { AutoPayPolicyService } from '../auto-pay-policy.service';
import { MessageService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { TransactionCategoryService } from '../../transaction-category/transaction-category.service';
import { TransactionFeatureService } from '../../transaction-feature/transaction-feature.service';

type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<
  Omit<T, 'id'>
> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IAutoPayPolicy for edit and NewAutoPayPolicyFormGroupInput for create.
 */
type AutoPayPolicyFormGroupInput =
  | IAutoPayPolicy
  | PartialWithRequiredKeyOf<NewAutoPayPolicy>;

type AutoPayPolicyFormDefaults = Pick<
  NewAutoPayPolicy,
  'id' | 'isAutoPayEnabled' | 'isLowBalanceNotificationEnabled'
>;

type AutoPayPolicyFormGroupContent = {
  transactionCategoryCode: FormControl<
    IAutoPayPolicy['transactionCategoryCode']
  >;
  transactionFeatureCode: FormControl<IAutoPayPolicy['transactionFeatureCode']>;
  transactionFeatureName: FormControl<IAutoPayPolicy['transactionFeatureName']>;
  isAutoPayEnabled: FormControl<IAutoPayPolicy['isAutoPayEnabled']>;
  maxUsersAllowedToAutoPay: FormControl<
    IAutoPayPolicy['maxUsersAllowedToAutoPay']
  >;
  isLowBalanceNotificationEnabled: FormControl<
    IAutoPayPolicy['isLowBalanceNotificationEnabled']
  >;
  notifyBeforeMinutes: FormControl<IAutoPayPolicy['notifyBeforeMinutes']>;
};

export type AutoPayPolicyFormGroup = FormGroup<AutoPayPolicyFormGroupContent>;

@Component({
  selector: 'app-auto-pay-policy-form',
  templateUrl: './auto-pay-policy-form.component.html',
  styleUrls: ['./auto-pay-policy-form.component.scss'],
})
export class AutoPayPolicyFormComponent {
  autoPayPolicyForm: FormGroup | null = null;
  isSaving = false;
  autoPayPolicy: IAutoPayPolicy | null = null;

  editForm: AutoPayPolicyFormGroup = this.createAutoPayPolicyFormGroup();
  autoPayPolicyId: any;
  isEditMode = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  // Dropdown options
  transactionCategories: any[] = [];
  transactionFeatures: any[] = [];
  selectedFeature: any = null;

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    protected autoPayPolicyService: AutoPayPolicyService,
    protected tempRequestService: TempRequestService,
    protected transactionCategoryService: TransactionCategoryService,
    protected transactionFeatureService: TransactionFeatureService
  ) {}

  ngOnInit(): void {
    this.autoPayPolicyId = this.activatedRoute.snapshot.params['id'] || null;
    this.loadTransactionCategories();

    if (this.autoPayPolicyId !== null) {
      this.getDetails(this.autoPayPolicyId);
      this.isEditMode = true;
    }

    // Listen for transaction category changes
    this.editForm
      .get('transactionCategoryCode')
      ?.valueChanges.subscribe((categoryCode) => {
        if (categoryCode) {
          this.loadTransactionFeatures(categoryCode);
          // Reset transaction feature when category changes
          this.editForm.patchValue({
            transactionFeatureCode: null,
            transactionFeatureName: null,
          });
        }
      });

    // Listen for transaction feature changes
    this.editForm
      .get('transactionFeatureCode')
      ?.valueChanges.subscribe((featureCode) => {
        if (featureCode) {
          this.selectedFeature = this.transactionFeatures.find(
            (f) => f.transactionFeatureCode === featureCode
          );
          if (this.selectedFeature) {
            this.editForm.patchValue({
              transactionFeatureName:
                this.selectedFeature.transactionFeatureName,
            });
          }
        }
      });
  }

  loadTransactionCategories(): void {
    this.transactionCategoryService.query().subscribe({
      next: (res: any) => {
        this.transactionCategories = res.data?.data || res.data || res;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  loadTransactionFeatures(categoryCode: string): void {
    this.transactionFeatureService
      .query({ transactionCategoryCode: categoryCode } as any)
      .subscribe({
        next: (res: any) => {
          this.transactionFeatures = res.data?.data || res.data || res;
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
        },
      });
  }

  loadData() {
    this.previousData = {
      transactionCategoryCode: this.autoPayPolicy?.transactionCategoryCode,
      transactionFeatureCode: this.autoPayPolicy?.transactionFeatureCode,
      transactionFeatureName: this.autoPayPolicy?.transactionFeatureName,
      isAutoPayEnabled: this.autoPayPolicy?.isAutoPayEnabled,
      maxUsersAllowedToAutoPay: this.autoPayPolicy?.maxUsersAllowedToAutoPay,
      isLowBalanceNotificationEnabled:
        this.autoPayPolicy?.isLowBalanceNotificationEnabled,
      notifyBeforeMinutes: this.autoPayPolicy?.notifyBeforeMinutes,
    };

    this.updatedData = {
      transactionCategoryCode: this.editForm?.value.transactionCategoryCode,
      transactionFeatureCode: this.editForm?.value.transactionFeatureCode,
      transactionFeatureName: this.editForm?.value.transactionFeatureName,
      isAutoPayEnabled: this.editForm?.value.isAutoPayEnabled,
      maxUsersAllowedToAutoPay: this.editForm?.value.maxUsersAllowedToAutoPay,
      isLowBalanceNotificationEnabled:
        this.editForm?.value.isLowBalanceNotificationEnabled,
      notifyBeforeMinutes: this.editForm?.value.notifyBeforeMinutes,
    };
  }

  submit(): void {
    this.isSaving = true;
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);

    const autoPayPolicy = this.getAutoPayPolicy(this.editForm);
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      if (this.remarksDetails.startsWith('F')) {
        this.subscribeToSaveResponse(
          this.autoPayPolicyService.update(
            autoPayPolicy,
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
      this.remarksDetails = 'New data has been created';
      this.subscribeToSaveResponse(
        this.autoPayPolicyService.create(
          autoPayPolicy,
          this.displayData,
          this.remarksDetails
        )
      );
    }
  }

  getDetails(id: string): void {
    this.autoPayPolicyService.find(id).subscribe({
      next: (res: any) => {
        this.autoPayPolicy = res.body.data;
        this.updateForm(this.autoPayPolicy as any);
        // Load features for the selected category
        if (this.autoPayPolicy?.transactionCategoryCode) {
          this.loadTransactionFeatures(
            this.autoPayPolicy.transactionCategoryCode
          );
          // Set selected feature after features are loaded
          setTimeout(() => {
            this.selectedFeature = this.transactionFeatures.find(
              (f) =>
                f.transactionFeatureCode ===
                this.autoPayPolicy?.transactionFeatureCode
            );
          }, 500);
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected subscribeToSaveResponse(
    result: Observable<HttpResponse<IAutoPayPolicy>>
  ): void {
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

  createAutoPayPolicyFormGroup(
    autoPayPolicy: AutoPayPolicyFormGroupInput = { id: null }
  ): AutoPayPolicyFormGroup {
    const autoPayPolicyRawValue = {
      ...this.getFormDefaults(),
      ...autoPayPolicy,
    };
    return new FormGroup<AutoPayPolicyFormGroupContent>({
      transactionCategoryCode: new FormControl(
        autoPayPolicyRawValue.transactionCategoryCode,
        { validators: [Validators.required] }
      ),
      transactionFeatureCode: new FormControl(
        autoPayPolicyRawValue.transactionFeatureCode,
        { validators: [Validators.required] }
      ),
      transactionFeatureName: new FormControl(
        autoPayPolicyRawValue.transactionFeatureName,
        { validators: [Validators.required] }
      ),
      isAutoPayEnabled: new FormControl(
        autoPayPolicyRawValue.isAutoPayEnabled ?? false,
        { validators: [Validators.required] }
      ),
      maxUsersAllowedToAutoPay: new FormControl(
        autoPayPolicyRawValue.maxUsersAllowedToAutoPay,
        { validators: [Validators.required, Validators.min(0)] }
      ),
      isLowBalanceNotificationEnabled: new FormControl(
        autoPayPolicyRawValue.isLowBalanceNotificationEnabled ?? false,
        { validators: [Validators.required] }
      ),
      notifyBeforeMinutes: new FormControl(
        autoPayPolicyRawValue.notifyBeforeMinutes,
        { validators: [Validators.required, Validators.min(0)] }
      ),
    });
  }

  getAutoPayPolicy(
    form: AutoPayPolicyFormGroup
  ): IAutoPayPolicy | NewAutoPayPolicy {
    const formValue = form.getRawValue();
    if (this.isEditMode && this.autoPayPolicy?.id) {
      return { ...formValue, id: this.autoPayPolicy.id } as IAutoPayPolicy;
    }
    return formValue as NewAutoPayPolicy;
  }

  resetForm(
    form: AutoPayPolicyFormGroup,
    autoPayPolicy: AutoPayPolicyFormGroupInput
  ): void {
    const autoPayPolicyRawValue = {
      ...this.getFormDefaults(),
      ...autoPayPolicy,
    };
    form.reset(
      {
        ...autoPayPolicyRawValue,
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): AutoPayPolicyFormDefaults {
    return {
      id: null,
      isAutoPayEnabled: false,
      isLowBalanceNotificationEnabled: false,
    };
  }

  protected updateForm(autoPayPolicy: IAutoPayPolicy): void {
    this.autoPayPolicy = autoPayPolicy;
    this.resetForm(this.editForm, autoPayPolicy);
  }

  previousState(): void {
    window.history.back();
  }
}
