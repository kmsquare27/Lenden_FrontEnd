import { Location } from '@angular/common';
import { HttpResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { finalize, Observable } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { WhiteSpaceValidator } from 'src/app/shared/validators/white-space.validator';
import { IUNSanctionedUser, NewUNSanctionedUser } from '../un-sanction.model';
import { TempRequestService } from './../../../core/services/temp-request.service';
import { UnSanctionService } from './../un-sanction.service';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<
  Omit<T, 'id'>
> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ITransactionFeature for edit and NewTransactionFeatureFormGroupInput for create.
 */
type UnSanctionFormGroupInput =
  | IUNSanctionedUser
  | PartialWithRequiredKeyOf<NewUNSanctionedUser>;

type UnSanctionFormDefaults = Pick<NewUNSanctionedUser, 'id'>;

type UnSanctionFormGroupContent = {
  id: FormControl<IUNSanctionedUser['id'] | NewUNSanctionedUser['id']>;
  nid: FormControl<string | null>;
  phoneNumber: FormControl<string | null>;
  unscrStartDate: FormControl<Date | null>;
  unscrEndDate: FormControl<Date | null>;
  status: FormControl<boolean | null>;
  createDate: FormControl<Date | null>;
  updateDate: FormControl<Date | null>;
  approvedDate: FormControl<Date | null>;
};

export type UnSanctionFormGroup = FormGroup<UnSanctionFormGroupContent>;

// First, create a custom validator function to ensure at least one field is filled
export function atLeastOneFieldValidator(controlNames: string[]): ValidatorFn {
  return (formGroup: AbstractControl): { [key: string]: any } | null => {
    const controls = controlNames.map((controlName) =>
      formGroup.get(controlName)
    );

    // Check if at least one of the fields has a value
    const hasValue = controls.some(
      (control) =>
        control &&
        control.value &&
        control.value.trim &&
        control.value.trim() !== ''
    );

    // If none of the fields has a value, return an error
    return hasValue ? null : { atLeastOneRequired: true };
  };
}

@Component({
    selector: 'app-un-sanction-form',
    templateUrl: './un-sanction-form.component.html',
    styleUrls: ['./un-sanction-form.component.scss'],
    standalone: false
})
export class UnSanctionFormComponent implements OnInit {
  unSanction: IUNSanctionedUser | any;

  previousData: any;
  updatedData: any;
  remarksDetails: any;
  nid: string | any;
  isEditMode = false;
  isSaving = false;

  unSanctionUser: IUNSanctionedUser | any;
  editForm: UnSanctionFormGroup = this.createUnSanctionFormGroup();
  displayData: any;

  constructor(
    private unSanctionService: UnSanctionService,
    private location: Location,
    private alertService: AlertService,
    protected activatedRoute: ActivatedRoute,
    protected tempRequestService: TempRequestService,
    protected commonService: CommonService,
    protected messageService: MessageService
  ) {}

  ngOnInit(): void {
    // Create the form first
    this.editForm = this.createUnSanctionFormGroup();

    // Apply the validator to the form
    this.editForm.setValidators([
      atLeastOneFieldValidator(['nid', 'phoneNumber']),
    ]);
    this.editForm.updateValueAndValidity();

    // Get the NID from route params
    this.nid = this.activatedRoute.snapshot.params['nid'] || null;

    // Handle edit mode if NID is present
    if (this.nid !== null) {
      this.isEditMode = true;
      this.getDetails(this.nid);
    }

    // Handle data from route resolver
    this.activatedRoute.data.subscribe(({ unSanctionUser }) => {
      this.unSanctionUser = unSanctionUser;
      if (unSanctionUser) {
        this.updateForm(unSanctionUser);
      }
    });

    // Subscribe to field changes to update validation
    this.editForm.get('nid')?.valueChanges.subscribe(() => {
      this.editForm.updateValueAndValidity();
    });

    this.editForm.get('phoneNumber')?.valueChanges.subscribe(() => {
      this.editForm.updateValueAndValidity();
    });
  }

  getDetails(nid: string): void {
    this.unSanctionService.find(nid).subscribe({
      next: (res: any) => {
        this.unSanction = res.body.data;
        this.updateForm(this.unSanction as any);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  private getFormDefaults(): UnSanctionFormDefaults {
    return {
      id: null,
    };
  }

  protected updateForm(userData: IUNSanctionedUser): void {
    this.unSanctionUser = userData;

    if (userData.unscrStartDate) {
      this.unSanctionUser.unscrStartDate = new Date(userData.unscrStartDate);
    }

    if (userData.unscrEndDate) {
      this.unSanctionUser.unscrEndDate = new Date(userData.unscrEndDate);
    }

    this.resetForm(this.editForm, this.unSanctionUser);

    // Update form validity
    this.editForm.updateValueAndValidity();
  }

  createUnSanctionFormGroup(
    unSanction: UnSanctionFormGroupInput = { id: null }
  ): UnSanctionFormGroup {
    const unSanctionRawValue = {
      ...this.getFormDefaults(),
      ...unSanction,
    };

    return new FormGroup<UnSanctionFormGroupContent>({
      id: new FormControl(
        { value: unSanctionRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      // Remove Validators.required from nid and phoneNumber
      nid: new FormControl(unSanctionRawValue.nid ?? '', {
        validators: [WhiteSpaceValidator.cannotContainOnlySpace],
      }),
      phoneNumber: new FormControl(unSanctionRawValue.phoneNumber ?? '', {
        validators: [WhiteSpaceValidator.cannotContainOnlySpace],
      }),
      unscrStartDate: new FormControl(
        unSanctionRawValue.unscrStartDate
          ? new Date(unSanctionRawValue.unscrStartDate)
          : null
      ),
      unscrEndDate: new FormControl(
        unSanctionRawValue.unscrEndDate
          ? new Date(unSanctionRawValue.unscrEndDate)
          : null
      ),
      status: new FormControl(unSanctionRawValue.status ?? null, {
        validators: [Validators.required], // Keep status as required
      }),
      createDate: new FormControl(
        unSanctionRawValue.createDate
          ? new Date(unSanctionRawValue.createDate)
          : null
      ),
      updateDate: new FormControl(
        unSanctionRawValue.updateDate
          ? new Date(unSanctionRawValue.updateDate)
          : null
      ),
      approvedDate: new FormControl(
        unSanctionRawValue.approvedDate
          ? new Date(unSanctionRawValue.approvedDate)
          : null
      ),
    });
  }

  resetForm(
    form: UnSanctionFormGroup,
    unsanction: UnSanctionFormGroupInput
  ): void {
    const unSanctionRawValue = {
      ...this.getFormDefaults(),
      ...unsanction,
    };
    form.reset({
      ...unSanctionRawValue,
      id: { value: unSanctionRawValue.id, disabled: true },
    } as any);
  }

  loadData() {
    this.previousData = {
      nid: this.unSanction?.nid,
      phoneNumber: this.unSanction?.phoneNumber,
      unscrStartDate: this.unSanction?.unscrStartDate,
      unscrEndDate: this.unSanction?.unscrEndDate,
      status: this.unSanction?.status,
    };

    this.updatedData = {
      nid: this.editForm?.value.nid,
      phoneNumber: this.editForm?.value.phoneNumber,
      unscrStartDate: this.editForm?.value.unscrStartDate,
      unscrEndDate: this.editForm?.value.unscrEndDate,
      status: this.editForm?.value.status,
    };
  }

  // Helper method to check if form is valid for submission
  isFormValidForSubmission(): boolean {
    const nidValue = this.editForm.get('nid')?.value || '';
    const phoneValue = this.editForm.get('phoneNumber')?.value || '';
    const statusValue = this.editForm.get('status')?.value;

    // Check if at least one of NID or phone number is provided and status is selected
    const hasValidInput =
      (nidValue && typeof nidValue === 'string' && nidValue.trim() !== '') ||
      (phoneValue &&
        typeof phoneValue === 'string' &&
        phoneValue.trim() !== '');

    return Boolean(hasValidInput && statusValue !== null);
  }

  getUnSanction(form: UnSanctionFormGroup): IUNSanctionedUser {
    return form.getRawValue() as IUNSanctionedUser;
  }

  saveFormData(): void {
    // Check if form is valid for submission
    if (!this.isFormValidForSubmission()) {
      this.alertService.showCommonAlertMessage(
        'Please provide either NID Number or Mobile Number, and select a Status'
      );
      return;
    }

    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    this.isSaving = true;
    const unsanction = this.getUnSanction(this.editForm);

    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );

      if (this.remarksDetails.startsWith('F')) {
        this.subscribeToSaveResponse(
          this.unSanctionService.update(
            unsanction,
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

      this.remarksDetails = `New sanction is created for ${unsanction.phoneNumber}`;
      this.unSanctionService
        .checkUnSanctionedUser(unsanction.phoneNumber)
        .subscribe({
          next: (res: any) => {
            if (res.data.is_exist) {
              this.alertService.showCommonAlertMessage(
                'This wallet number is already in sanction, Please update from sanction list.'
              );
            } else {
              this.subscribeToSaveResponse(
                this.unSanctionService.create(
                  unsanction,
                  this.displayData,
                  this.remarksDetails
                )
              );
            }
          },
          error: (err: any) => {
            console.log('err', err);
          },
        });
    }
  }

  protected onSaveFinalize(): void {
    this.isSaving = false;
  }

  protected subscribeToSaveResponse(
    result: Observable<HttpResponse<any>>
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

  previousState(): void {
    window.history.back();
  }
}
