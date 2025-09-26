import { HttpResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Observable, finalize } from 'rxjs';
import {
  ITransactionCategory,
  NewTransactionCategory,
} from '../transaction-category.model';
import { TransactionCategoryService } from '../transaction-category.service';
import { MessageService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<
  Omit<T, 'id'>
> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ITransactionCategory for edit and NewTransactionCategoryFormGroupInput for create.
 */
type TransactionCategoryFormGroupInput =
  | ITransactionCategory
  | PartialWithRequiredKeyOf<NewTransactionCategory>;

type TransactionCategoryFormDefaults = Pick<
  NewTransactionCategory,
  'id' | 'isActive'
>;

type TransactionCategoryFormGroupContent = {
  // id: FormControl<ITransactionCategory['id'] | NewTransactionCategory['id']>;
  transactionCategoryCode: FormControl<
    ITransactionCategory['transactionCategoryCode']
  >;
  transactionCategoryName: FormControl<
    ITransactionCategory['transactionCategoryName']
  >;
  transactionCategoryDescription: FormControl<
    ITransactionCategory['transactionCategoryDescription']
  >;
  transactionCountDailyLimit: FormControl<
    ITransactionCategory['transactionCountDailyLimit']
  >;
  transactionAmountDailyMaxLimit: FormControl<
    ITransactionCategory['transactionAmountDailyMaxLimit']
  >;
  transactionAmountMonthlyMaxLimit: FormControl<
    ITransactionCategory['transactionAmountMonthlyMaxLimit']
  >;
  transactionCountMonthlyLimit: FormControl<
    ITransactionCategory['transactionCountMonthlyLimit']
  >;
  isVisibleCategory: FormControl<ITransactionCategory['isVisibleCategory']>;
  isActive: FormControl<ITransactionCategory['isActive']>;
};

export type TransactionCategoryFormGroup =
  FormGroup<TransactionCategoryFormGroupContent>;

@Component({
    selector: 'app-transaction-category-form',
    templateUrl: './transaction-category-form.component.html',
    styleUrls: ['./transaction-category-form.component.scss'],
    standalone: false
})
export class TransactionCategoryFormComponent {
  transactionCategoryForm: FormGroup | null = null;
  isSaving = false;
  transactionCategory: ITransactionCategory | null = null;

  editForm: TransactionCategoryFormGroup =
    this.createTransactionCategoryFormGroup();
  transactionCategoryCode: any;
  isEditMode = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    protected transactionCategoryService: TransactionCategoryService,
    protected tempRequestService: TempRequestService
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
      transactionCategoryDescription:
        this.transactionCategory?.transactionCategoryDescription,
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
      transactionCategoryDescription:
        this.editForm?.value.transactionCategoryDescription,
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
    this.isSaving = true;
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);

    const transactionCategory = this.getTransactionCategory(this.editForm);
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
        this.isSaving = false;
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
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
    result: Observable<HttpResponse<ITransactionCategory>>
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

  createTransactionCategoryFormGroup(
    transactionCategory: TransactionCategoryFormGroupInput = { id: null }
  ): TransactionCategoryFormGroup {
    const transactionCategoryRawValue = {
      ...this.getFormDefaults(),
      ...transactionCategory,
    };
    return new FormGroup<TransactionCategoryFormGroupContent>({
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
      transactionCategoryDescription: new FormControl(
        transactionCategoryRawValue.transactionCategoryDescription,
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
      transactionAmountMonthlyMaxLimit: new FormControl(
        transactionCategoryRawValue.transactionAmountMonthlyMaxLimit ?? -1,
        { validators: [Validators.required] }
      ),
      transactionCountMonthlyLimit: new FormControl(
        transactionCategoryRawValue.transactionCountMonthlyLimit ?? -1,
        { validators: [Validators.required] }
      ),
      isVisibleCategory: new FormControl(
        transactionCategoryRawValue.isVisibleCategory ?? false
      ),
      isActive: new FormControl(transactionCategoryRawValue.isActive ?? false),
    });
  }

  getTransactionCategory(
    form: TransactionCategoryFormGroup
  ): ITransactionCategory {
    return form.getRawValue() as ITransactionCategory;
  }

  resetForm(
    form: TransactionCategoryFormGroup,
    transactionCategory: TransactionCategoryFormGroupInput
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

  private getFormDefaults(): TransactionCategoryFormDefaults {
    return {
      id: null,
      isActive: false,
    };
  }

  protected updateForm(transactionCategory: ITransactionCategory): void {
    this.transactionCategory = transactionCategory;
    this.resetForm(this.editForm, transactionCategory);
  }

  previousState(): void {
    window.history.back();
  }
}
