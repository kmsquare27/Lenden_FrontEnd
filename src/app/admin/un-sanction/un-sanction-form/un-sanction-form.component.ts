import { HttpResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize, Observable } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { NidlengthvalidationService } from 'src/app/shared/services/nidlengthvalidation.service';
import { WhiteSpaceValidator } from 'src/app/shared/validators/white-space.validator';
import {
  ISanctionRemarksOption,
  ISanctionStateOption,
  IUNSanctionEditPayload,
  IUNSanctionedUser,
} from '../un-sanction.model';
import { TempRequestService } from './../../../core/services/temp-request.service';
import { UnSanctionService } from './../un-sanction.service';

type UnSanctionFormGroupContent = {
  nid: FormControl<string | null>;
  phoneNumber: FormControl<string | null>;
  name: FormControl<string | null>;
  sanctionState: FormControl<number | null>;
  remarks: FormControl<string | null>;
  remarksOption: FormControl<string | null>;
};

type UnSanctionFormGroup = FormGroup<UnSanctionFormGroupContent>;

// Validators that only validate if value is provided
const optionalPatternValidator = (pattern: RegExp): ValidatorFn => {
  return (control: AbstractControl) => {
    const value = control.value;
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return null;
    }
    return Validators.pattern(pattern)(control);
  };
};

const optionalValidator = (validatorFn: ValidatorFn): ValidatorFn => {
  return (control: AbstractControl) => {
    const value = control.value;
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return null;
    }
    return validatorFn(control);
  };
};

@Component({
    selector: 'app-un-sanction-form',
    templateUrl: './un-sanction-form.component.html',
    styleUrls: ['./un-sanction-form.component.scss'],
    standalone: false
})
export class UnSanctionFormComponent implements OnInit, OnDestroy {
  unSanction!: IUNSanctionedUser;
  editForm!: UnSanctionFormGroup;
  isSaving = false;
  private nid: string = '';
  sanctionStateDescription: string | null = null;
  availableStateOptions: ISanctionStateOption[] = [];
  availableRemarksOptions: ISanctionRemarksOption[] = [];
  initialSanctionState: number | null = null;
  sanctionScreeningResponse: any = null;
  sanctionScreeningResponseRaw: string | null = null;
  isSanctionResponseRawView = false;
  displaySanctionResponseDialog = false;

  constructor(
    private unSanctionService: UnSanctionService,
    private alertService: AlertService,
    private activatedRoute: ActivatedRoute,
    private tempRequestService: TempRequestService,
    private nidlengthvalidation: NidlengthvalidationService
  ) { }

  ngOnInit(): void {
    this.editForm = this.createFormGroup();
    this.addNidValidator();
    this.setupFormSubscriptions();
    this.loadUserData();
  }

  private addNidValidator(): void {
    const nidControl = this.editForm.get('nid');
    if (nidControl) {
      const validators = nidControl.validator ? [nidControl.validator] : [];
      validators.push(
        optionalValidator(this.nidlengthvalidation.nidLengthValidator())
      );
      nidControl.setValidators(validators);
      nidControl.updateValueAndValidity();
    }
  }

  private loadUserData(): void {
    this.nid = this.activatedRoute.snapshot.params['nid'];
    if (this.nid) {
      this.getDetails(this.nid);
    } else {
      this.activatedRoute.data.subscribe(({ unSanctionUser }) => {
        if (unSanctionUser) {
          this.updateForm(unSanctionUser);
        }
      });
    }
  }

  getDetails(nid: string): void {
    this.unSanctionService.find(nid).subscribe({
      next: (res: any) => {
        this.unSanction = res.body?.data;
        if (this.unSanction) {
          this.updateForm(this.unSanction);
        }
      },
      error: (err) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  private updateForm(userData: IUNSanctionedUser): void {
    this.unSanction = userData;
    this.availableStateOptions = this.getAllowedStateOptions(
      userData.sanctionState,
      userData.availableStateOptions
    );
    this.availableRemarksOptions = userData.availableRemarksOptions || [];
    this.sanctionStateDescription = userData.sanctionStateDescription || null;
    this.initialSanctionState =
      userData.sanctionState !== undefined && userData.sanctionState !== null
        ? Number(userData.sanctionState)
        : null;
    this.sanctionScreeningResponse = this.parseSanctionScreeningResponse(
      userData.sanctionScreeningResponse
    );
    this.sanctionScreeningResponseRaw = this.getSanctionScreeningResponseRaw(
      userData.sanctionScreeningResponse
    );
    this.isSanctionResponseRawView = false;
    this.displaySanctionResponseDialog = false;

    const remarksOptionKey = this.getRemarksOptionKey(userData.remarks);
    const initialSanctionState = this.getInitialSanctionStateValue(
      userData.sanctionState,
      this.availableStateOptions
    );

    this.editForm.reset({
      nid: userData.nid ?? '',
      phoneNumber: userData.phoneNumber ?? '',
      name: userData.name ?? '',
      sanctionState: initialSanctionState,
      remarks: userData.remarks ?? this.getDefaultRemarksValue(),
      remarksOption: remarksOptionKey,
    });

    const sanctionStateValue =
      this.editForm.get('sanctionState')?.value ?? null;
    this.updateRemarksValidators(sanctionStateValue);
    this.editForm.updateValueAndValidity();
  }

  private createFormGroup(): UnSanctionFormGroup {
    return new FormGroup<UnSanctionFormGroupContent>({
      nid: new FormControl('', {
        validators: [
          WhiteSpaceValidator.cannotContainOnlySpace,
          optionalPatternValidator(/^[0-9]+$/),
        ],
      }),
      phoneNumber: new FormControl('', {
        validators: [
          Validators.required,
          WhiteSpaceValidator.cannotContainOnlySpace,
          Validators.pattern(/^(01)[0-9]{9}$/),
        ],
      }),
      name: new FormControl('', {
        validators: [WhiteSpaceValidator.cannotContainOnlySpace],
      }),
      sanctionState: new FormControl<number | null>(null, {
        validators: [Validators.required],
      }),
      remarks: new FormControl<string | null>(null, {
        validators: [Validators.maxLength(500)],
      }),
      remarksOption: new FormControl<string | null>(null),
    });
  }

  private getFormData() {
    const previousData = {
      nid: this.unSanction?.nid,
      phoneNumber: this.unSanction?.phoneNumber,
      name: this.unSanction?.name,
      sanctionState: this.unSanction?.sanctionState,
      remarks: this.unSanction?.remarks,
    };

    const rawValue = this.editForm.getRawValue();

    const updatedData = {
      nid: rawValue.nid,
      phoneNumber: rawValue.phoneNumber,
      name: rawValue.name,
      sanctionState: rawValue.sanctionState,
      sanctionStateDescription: this.getSanctionStateDescription(
        rawValue.sanctionState
      ),
      remarks: rawValue.remarks,
    };

    return { previousData, updatedData };
  }

  private isFormValid(): boolean {
    return this.editForm.valid;
  }

  canSubmit(): boolean {
    return this.editForm.valid && !this.isSaving;
  }

  private getSanctionData(): IUNSanctionEditPayload {
    const rawValue = this.editForm.getRawValue();
    return {
      phoneNumber: rawValue.phoneNumber || '',
      sanctionState: rawValue.sanctionState as number,
      remarks: this.sanitizeRemarks(rawValue.remarks),
    };
  }

  saveFormData(): void {
    if (!this.isFormValid()) {
      this.alertService.showCommonAlertMessage(
        'Please resolve the validation errors before submitting.'
      );
      return;
    }

    const { previousData, updatedData } = this.getFormData();
    const displayData = JSON.stringify(updatedData);
    const remarksDetails = this.tempRequestService.compareChanges(
      previousData,
      updatedData
    );

    if (!remarksDetails.startsWith('F')) {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
      return;
    }

    const unsanction = this.getSanctionData();
    if (!this.isTransitionAllowed(this.initialSanctionState, unsanction.sanctionState)) {
      const message =
        this.initialSanctionState === 2 && unsanction.sanctionState === 3
          ? 'FALSE_POSITIVE state cannot be changed. Only remarks can be updated.'
          : 'Selected sanction state transition is not allowed.';
      this.alertService.showCommonAlertMessage(message);
      return;
    }

    this.isSaving = true;

    this.subscribeToSaveResponse(
      this.unSanctionService.update(unsanction, displayData, remarksDetails)
    );
  }

  private subscribeToSaveResponse(result: Observable<HttpResponse<any>>): void {
    result.pipe(finalize(() => (this.isSaving = false))).subscribe({
      next: (res) => {
        this.alertService.showCommonAlertMessage(
          res.body.responseMessage,
          res.body.responseCode
        );
        this.previousState();
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  previousState(): void {
    window.history.back();
  }

  getFieldError(fieldName: string): string {
    const control = this.editForm.get(fieldName);
    if (control?.errors && control.touched && control.value) {
      if (control.errors['pattern']) {
        if (fieldName === 'nid') {
          return 'NID must contain only numbers';
        } else if (fieldName === 'phoneNumber') {
          return 'Invalid mobile number format. Expected: 01XXXXXXXXX';
        }
      }
      if (control.errors['invalidLength']) {
        return 'NID must be 10, 13, or 17 digits';
      }
      if (control.errors['maxlength'] && fieldName === 'remarks') {
        return 'Remarks cannot exceed 500 characters';
      }
      if (control.errors['required'] && fieldName === 'remarks') {
        return 'Remarks are required for the selected sanction state';
      }
      if (control.errors['required'] && fieldName === 'sanctionState') {
        return 'Please select a sanction state';
      }
    }
    return '';
  }

  ngOnDestroy(): void {
    this.availableStateOptions = [];
    this.availableRemarksOptions = [];
    this.sanctionScreeningResponse = null;
    this.sanctionScreeningResponseRaw = null;
    this.isSanctionResponseRawView = false;
    this.displaySanctionResponseDialog = false;
  }

  getSanctionStateDescription(code: number | null): string {
    if (code === null || code === undefined) {
      return '';
    }
    const option = this.availableStateOptions.find(
      (item) => item.code === Number(code)
    );
    return option?.description || '';
  }

  onSanctionStateChange(value: number | null) {
    this.updateRemarksValidators(value);
    const remarksControl = this.editForm.get('remarks');

    if (!remarksControl) {
      return;
    }

    if (value === 2) {
      if (this.initialSanctionState === 3) {
        remarksControl.enable({ emitEvent: false });
        remarksControl.setValue('', { emitEvent: false });
        remarksControl.markAsPristine();
        this.editForm
          .get('remarksOption')
          ?.setValue(null, { emitEvent: false });
      } else if (!remarksControl.value) {
        const defaultRemarks = this.getDefaultRemarksValue();
        remarksControl.setValue(defaultRemarks, { emitEvent: false });
        const defaultOption = this.getRemarksOptionKey(defaultRemarks);
        this.editForm
          .get('remarksOption')
          ?.setValue(defaultOption, { emitEvent: false });
      }
    }

    if (value === 3) {
      this.editForm.get('remarksOption')?.setValue(null, { emitEvent: false });
    }
  }

  onRemarksOptionChange(key: string | null) {
    const remarksControl = this.editForm.get('remarks');
    if (!remarksControl) {
      return;
    }

    if (!key) {
      remarksControl.enable({ emitEvent: false });
      return;
    }

    const option = this.availableRemarksOptions.find(
      (item) => item.key === key
    );

    if (!option) {
      remarksControl.enable({ emitEvent: false });
      return;
    }

    if (option.key === 'OTHER') {
      remarksControl.enable({ emitEvent: false });
      remarksControl.setValue('', { emitEvent: false });
      remarksControl.markAsPristine();
    } else {
      remarksControl.setValue(option.value, { emitEvent: false });
      remarksControl.markAsDirty();
      remarksControl.enable({ emitEvent: false });
    }
  }

  showRemarksOptions(): boolean {
    const sanctionState = this.editForm.get('sanctionState')?.value;
    return (
      sanctionState === 2 &&
      this.initialSanctionState !== 3 &&
      (this.availableRemarksOptions?.length || 0) > 0
    );
  }

  hasRemarksHint(): boolean {
    const sanctionState = this.editForm.get('sanctionState')?.value;
    return (
      sanctionState === 3 ||
      (sanctionState === 2 && this.initialSanctionState === 3)
    );
  }

  isSanctionStateReadOnly(): boolean {
    const optionsCount = this.availableStateOptions?.length || 0;
    const currentValue = this.editForm.get('sanctionState')?.value;
    return optionsCount <= 1 && currentValue === this.initialSanctionState;
  }

  getDecisionHint(): string | null {
    if (this.initialSanctionState === 2) {
      return 'State is locked to False Positive. You can update remarks';
    }

    if (this.initialSanctionState === 3) {
      return 'You can keep the customer as True Match or re-evaluate to False Positive with mandatory remarks.';
    }

    if (this.initialSanctionState === 1) {
      return 'Decide whether the customer is False Positive or True Match.';
    }

    return null;
  }

  private setupFormSubscriptions(): void {
    this.editForm
      .get('sanctionState')
      ?.valueChanges.subscribe((value: number | null) =>
        this.onSanctionStateChange(value)
      );

    this.editForm
      .get('remarksOption')
      ?.valueChanges.subscribe((key: string | null) =>
        this.onRemarksOptionChange(key)
      );
  }

  private updateRemarksValidators(sanctionState: number | null): void {
    const remarksControl = this.editForm.get('remarks');
    if (!remarksControl) {
      return;
    }

    const validators = [WhiteSpaceValidator.cannotContainOnlySpace].filter(
      Boolean
    ) as ValidatorFn[];
    validators.push(Validators.maxLength(500));

    const requiresManualRemarks =
      sanctionState === 3 ||
      (sanctionState === 2 && this.initialSanctionState === 3);

    if (requiresManualRemarks) {
      validators.push(Validators.required);
    }

    remarksControl.setValidators(validators);
    remarksControl.updateValueAndValidity({ emitEvent: false });
  }

  toggleSanctionResponseView(): void {
    this.isSanctionResponseRawView = !this.isSanctionResponseRawView;
  }

  openSanctionResponseDialog(): void {
    if (!this.hasSanctionResponse()) {
      return;
    }
    this.isSanctionResponseRawView = false;
    this.displaySanctionResponseDialog = true;
  }

  closeSanctionResponseDialog(): void {
    this.displaySanctionResponseDialog = false;
  }

  hasSanctionResponse(): boolean {
    return !!this.getSanctionResponseRows().length;
  }

  getSanctionResponseRows(): any[] {
    if (!this.sanctionScreeningResponse) {
      return [];
    }

    if (Array.isArray(this.sanctionScreeningResponse)) {
      return this.sanctionScreeningResponse;
    }

    if (Array.isArray(this.sanctionScreeningResponse?.data)) {
      return this.sanctionScreeningResponse.data;
    }

    return [];
  }

  getMatchBadgeClass(matched: string | number | null | undefined): string {
    const numericMatch = Number(matched);
    if (Number.isNaN(numericMatch)) {
      return 'match-badge';
    }
    if (numericMatch >= 90) {
      return 'match-badge match-badge-high';
    }
    if (numericMatch >= 85) {
      return 'match-badge match-badge-medium';
    }
    return 'match-badge match-badge-low';
  }

  formatMatchedValue(matched: string | number | null | undefined): string {
    if (matched === null || matched === undefined) {
      return '-';
    }
    const numericMatch = Number(matched);
    if (!Number.isNaN(numericMatch)) {
      return `${numericMatch}%`;
    }
    const value = String(matched).trim();
    return value ? (value.includes('%') ? value : `${value}%`) : '-';
  }

  private parseSanctionScreeningResponse(response: any): any {
    if (!response) {
      return null;
    }

    if (typeof response === 'string') {
      const trimmed = response.trim();
      if (!trimmed) {
        return null;
      }

      try {
        const parsed = JSON.parse(trimmed);
        if (typeof parsed === 'string' && parsed !== response) {
          return this.parseSanctionScreeningResponse(parsed);
        }
        return parsed;
      } catch (error) {
        try {
          const sanitized = trimmed.replace(/\\u0000/g, '');
          const parsed = JSON.parse(sanitized);
          if (typeof parsed === 'string' && parsed !== response) {
            return this.parseSanctionScreeningResponse(parsed);
          }
          return parsed;
        } catch (innerError) {
          return response;
        }
      }
    }

    return response;
  }

  private getSanctionScreeningResponseRaw(response: any): string | null {
    if (!response) {
      return null;
    }

    if (typeof response === 'string') {
      return response;
    }

    try {
      return JSON.stringify(response, null, 2);
    } catch (error) {
      return null;
    }
  }

  private getDefaultRemarksValue(): string | null {
    if (!this.availableRemarksOptions || !this.availableRemarksOptions.length) {
      return null;
    }
    const defaultOption = this.availableRemarksOptions.find(
      (option) => option.key !== 'OTHER'
    );
    return defaultOption?.value ?? null;
  }

  private getAllowedStateOptions(
    currentState: number | null | undefined,
    options: ISanctionStateOption[] | null | undefined
  ): ISanctionStateOption[] {
    if (!options || !options.length) {
      return [];
    }

    const state = currentState !== null && currentState !== undefined
      ? Number(currentState)
      : null;

    return options.filter((option) =>
      this.isTransitionAllowed(state, Number(option.code))
    );
  }

  private getInitialSanctionStateValue(
    currentState: number | null | undefined,
    options: ISanctionStateOption[]
  ): number | null {
    if (
      currentState === null ||
      currentState === undefined ||
      !options?.length
    ) {
      return null;
    }

    const numericCurrentState = Number(currentState);
    return options.some((option) => Number(option.code) === numericCurrentState)
      ? numericCurrentState
      : null;
  }

  private isTransitionAllowed(
    currentState: number | null,
    targetState: number
  ): boolean {
    switch (currentState) {
      case 1:
        return targetState === 2 || targetState === 3;
      case 2:
        return targetState === 2;
      case 3:
        return targetState === 2 || targetState === 3;
      default:
        return targetState === 2 || targetState === 3;
    }
  }

  private getRemarksOptionKey(remarks: string | null | undefined): string | null {
    if (!remarks || !this.availableRemarksOptions?.length) {
      return null;
    }

    const matchedOption = this.availableRemarksOptions.find(
      (option) => option.value === remarks
    );
    return matchedOption?.key || null;
  }

  private sanitizeRemarks(value: string | null | undefined): string | null {
    if (value === null || value === undefined) {
      return null;
    }
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
  }
}
