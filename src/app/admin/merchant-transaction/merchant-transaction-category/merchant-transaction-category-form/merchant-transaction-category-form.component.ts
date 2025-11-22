import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { HttpResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable, finalize } from 'rxjs';
import { MessageService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import {
  IMerchantTransactionCategory,
  NewMerchantTransactionCategory,
} from '../merchant-transaction-category.model';
import { MerchantTransactionCategoryService } from '../merchant-transaction-category.service';

type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<
  Omit<T, 'id'>
> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IMerchantTransactionCategory for edit and NewMerchantTransactionCategoryFormGroupInput for create.
 */
type MerchantTransactionCategoryFormGroupInput =
  | IMerchantTransactionCategory
  | PartialWithRequiredKeyOf<NewMerchantTransactionCategory>;

type MerchantTransactionCategoryFormDefaults = Pick<
  NewMerchantTransactionCategory,
  'id' | 'isActive'
>;

type MerchantTransactionCategoryFormGroupContent = {
  // id: FormControl<IMerchantTransactionCategory['id'] | NewMerchantTransactionCategory['id']>;
  transactionCategoryCode: FormControl<
    IMerchantTransactionCategory['transactionCategoryCode']
  >;
  transactionCategoryName: FormControl<
    IMerchantTransactionCategory['transactionCategoryName']
  >;
  transactionCountMonthlyLimit: FormControl<
    IMerchantTransactionCategory['transactionCountMonthlyLimit']
  >;
  transactionAmountMonthlyMaxLimit: FormControl<
    IMerchantTransactionCategory['transactionAmountMonthlyMaxLimit']
  >;
  transactionCountDailyLimit: FormControl<
    IMerchantTransactionCategory['transactionCountDailyLimit']
  >;
  transactionAmountDailyMaxLimit: FormControl<
    IMerchantTransactionCategory['transactionAmountDailyMaxLimit']
  >;
  isVisibleCategory: FormControl<
    IMerchantTransactionCategory['isVisibleCategory']
  >;
  isActive: FormControl<IMerchantTransactionCategory['isActive']>;
};

export type MerchantTransactionCategoryFormGroup =
  FormGroup<MerchantTransactionCategoryFormGroupContent>;

@Component({
    selector: 'app-merchant-transaction-category-form',
    templateUrl: './merchant-transaction-category-form.component.html',
    styleUrls: ['./merchant-transaction-category-form.component.scss'],
    standalone: false
})
export class MerchantTransactionCategoryFormComponent {
  transactionCategoryForm: FormGroup | null = null;
  isSaving = false;
  transactionCategory: IMerchantTransactionCategory | null = null;

  editForm: MerchantTransactionCategoryFormGroup =
    this.createMerchantTransactionCategoryFormGroup();
  transactionCategoryCode: any;
  isEditMode = false;
  previousData: any;
  updatedData: any;
  remarksDetails: any;
  displayData: any;

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    protected transactionCategoryService: MerchantTransactionCategoryService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.transactionCategoryCode =
      this.activatedRoute.snapshot.params['code'] || null;
    if (this.transactionCategoryCode !== null) {
      this.getDetails(this.transactionCategoryCode);
      this.isEditMode = true;
    }
  }

  loadData() {
    this.previousData = {
      transactionCategoryName:
        this.transactionCategory?.transactionCategoryName,
      transactionCountDailyLimit:
        this.transactionCategory?.transactionCountDailyLimit,
      transactionAmountDailyMaxLimit:
        this.transactionCategory?.transactionAmountDailyMaxLimit,
      transactionAmountMonthlyMaxLimit:
        this.transactionCategory?.transactionAmountMonthlyMaxLimit,
      transactionCountMonthlyLimit:
        this.transactionCategory?.transactionCountMonthlyLimit,
      isVisibleCategory: this.transactionCategory?.isVisibleCategory,
      isActive: this.transactionCategory?.isActive,
    };

    this.updatedData = {
      transactionCategoryName: this.editForm?.value.transactionCategoryName,
      transactionCountDailyLimit:
        this.editForm?.value.transactionCountDailyLimit,
      transactionAmountDailyMaxLimit:
        this.editForm?.value.transactionAmountDailyMaxLimit,
      transactionAmountMonthlyMaxLimit:
        this.editForm?.value.transactionAmountMonthlyMaxLimit,
      transactionCountMonthlyLimit:
        this.editForm?.value.transactionCountMonthlyLimit,
      isVisibleCategory: this.editForm?.value.isVisibleCategory,
      isActive: this.editForm?.value.isActive,
    };
  }

  submit(): void {
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    this.isSaving = true;
    const transactionCategory = this.getMerchantTransactionCategory(
      this.editForm
    );
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      if (this.remarksDetails.startsWith('F')) {
        this.subscribeToSaveResponse(
          this.transactionCategoryService.update(
            transactionCategory,
            this.displayData,
            this.remarksDetails
          )
        );
      } else {
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
        this.isSaving = false;
      }
    } else {
      this.remarksDetails = 'New data has been created';
      this.subscribeToSaveResponse(
        this.transactionCategoryService.create(
          transactionCategory,
          this.displayData,
          this.remarksDetails
        )
      );
    }
  }

  getDetails(code: string): void {
    this.transactionCategoryService.find(code).subscribe({
      next: (res: any) => {
        this.transactionCategory = res.body.data;
        this.updateForm(this.transactionCategory as any);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected subscribeToSaveResponse(
    result: Observable<HttpResponse<IMerchantTransactionCategory>>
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

  createMerchantTransactionCategoryFormGroup(
    transactionCategory: MerchantTransactionCategoryFormGroupInput = {
      id: null,
    }
  ): MerchantTransactionCategoryFormGroup {
    const transactionCategoryRawValue = {
      ...this.getFormDefaults(),
      ...transactionCategory,
    };
    return new FormGroup<MerchantTransactionCategoryFormGroupContent>({
      // id: new FormControl(
      //   { value: transactionCategoryRawValue.id, disabled: true },
      //   {
      //     nonNullable: true,
      //     validators: [Validators.required],
      //   }
      // ),
      transactionCategoryCode: new FormControl(
        transactionCategoryRawValue.transactionCategoryCode,
        { validators: [Validators.required] }
      ),
      transactionCategoryName: new FormControl(
        transactionCategoryRawValue.transactionCategoryName,
        { validators: [Validators.required] }
      ),
      transactionAmountMonthlyMaxLimit: new FormControl(
        transactionCategoryRawValue.transactionAmountMonthlyMaxLimit ?? -1,
        { validators: [Validators.required] }
      ),
      transactionAmountDailyMaxLimit: new FormControl(
        transactionCategoryRawValue.transactionAmountDailyMaxLimit ?? -1,
        { validators: [Validators.required] }
      ),
      transactionCountDailyLimit: new FormControl(
        transactionCategoryRawValue.transactionCountDailyLimit ?? -1,
        { validators: [Validators.required] }
      ),
      transactionCountMonthlyLimit: new FormControl(
        transactionCategoryRawValue.transactionCountMonthlyLimit ?? -1
      ),
      isVisibleCategory: new FormControl(
        transactionCategoryRawValue.isVisibleCategory
      ),
      isActive: new FormControl(transactionCategoryRawValue.isActive),
    });
  }

  getMerchantTransactionCategory(
    form: MerchantTransactionCategoryFormGroup
  ): IMerchantTransactionCategory {
    return form.getRawValue() as IMerchantTransactionCategory;
  }

  resetForm(
    form: MerchantTransactionCategoryFormGroup,
    transactionCategory: MerchantTransactionCategoryFormGroupInput
  ): void {
    const transactionCategoryRawValue = {
      ...this.getFormDefaults(),
      ...transactionCategory,
    };
    form.reset(
      {
        ...transactionCategoryRawValue,
        id: { value: transactionCategoryRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): MerchantTransactionCategoryFormDefaults {
    return {
      id: null,
      isActive: false,
    };
  }

  protected updateForm(
    transactionCategory: IMerchantTransactionCategory
  ): void {
    this.transactionCategory = transactionCategory;
    this.resetForm(this.editForm, transactionCategory);
  }

  previousState(): void {
    window.history.back();
  }
}
