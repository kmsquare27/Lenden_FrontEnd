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
import { finalize, Observable, Subscription } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { NidlengthvalidationService } from 'src/app/shared/services/nidlengthvalidation.service';
import { WhiteSpaceValidator } from 'src/app/shared/validators/white-space.validator';
import { IUNSanctionedUser } from '../un-sanction.model';
import { TempRequestService } from './../../../core/services/temp-request.service';
import { UnSanctionService } from './../un-sanction.service';

type UnSanctionFormGroupContent = {
  nid: FormControl<string | null>;
  phoneNumber: FormControl<string | null>;
  name: FormControl<string | null>;
  status: FormControl<boolean | null>;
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
})
export class UnSanctionFormComponent implements OnInit, OnDestroy {
  unSanction!: IUNSanctionedUser;
  editForm!: UnSanctionFormGroup;
  isSaving = false;
  private statusChangeSubscription: Subscription | null = null;
  private nid: string = '';

  constructor(
    private unSanctionService: UnSanctionService,
    private alertService: AlertService,
    private activatedRoute: ActivatedRoute,
    private tempRequestService: TempRequestService,
    private nidlengthvalidation: NidlengthvalidationService
  ) {}

  ngOnInit(): void {
    this.editForm = this.createFormGroup();
    this.addNidValidator();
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
    this.editForm.reset({
      nid: userData.nid ?? '',
      phoneNumber: userData.phoneNumber ?? '',
      name: userData.name ?? '',
      status: userData.status ?? false,
    });

    this.setupStatusControl(userData.status ?? false);
    this.editForm.updateValueAndValidity();
  }

  private setupStatusControl(currentStatus: boolean): void {
    const statusControl = this.editForm.get('status');
    if (!statusControl || !(statusControl instanceof FormControl)) return;

    if (currentStatus === true) {
      statusControl.enable();
      statusControl.setValue(true);
      this.subscribeToStatusChanges(statusControl);
    } else {
      statusControl.setValue(false);
      statusControl.disable();
    }
  }

  private subscribeToStatusChanges(
    statusControl: FormControl<boolean | null>
  ): void {
    if (this.statusChangeSubscription) {
      this.statusChangeSubscription.unsubscribe();
    }

    this.statusChangeSubscription = statusControl.valueChanges.subscribe(
      (newValue: boolean | null) => {
        if (!newValue) {
          statusControl.setValue(false, { emitEvent: false });
          statusControl.disable({ emitEvent: false });
          this.unsubscribeStatusChanges();
        }
      }
    );
  }

  private unsubscribeStatusChanges(): void {
    if (this.statusChangeSubscription) {
      this.statusChangeSubscription.unsubscribe();
      this.statusChangeSubscription = null;
    }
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
          WhiteSpaceValidator.cannotContainOnlySpace,
          optionalPatternValidator(/^[0-9]{11}$/),
        ],
      }),
      name: new FormControl('', {
        validators: [WhiteSpaceValidator.cannotContainOnlySpace],
      }),
      status: new FormControl<boolean>(false),
    });
  }

  private getFormData() {
    const previousData = {
      nid: this.unSanction?.nid,
      phoneNumber: this.unSanction?.phoneNumber,
      name: this.unSanction?.name,
      status: this.unSanction?.status,
    };

    const rawValue = this.editForm.getRawValue();
    const statusControl = this.editForm.get('status');
    const statusValue = statusControl?.disabled
      ? false
      : statusControl?.value === true;

    const updatedData = {
      nid: rawValue.nid,
      phoneNumber: rawValue.phoneNumber,
      name: rawValue.name,
      status: statusValue,
    };

    return { previousData, updatedData };
  }

  private isFormValid(): boolean {
    // Form is valid only when status is false (unchecked)
    const statusControl = this.editForm.get('status');
    const statusValue = statusControl?.disabled
      ? statusControl.value
      : statusControl?.value ?? this.editForm.getRawValue().status;
    return statusValue === false;
  }

  canSubmit(): boolean {
    // Submit is only allowed when status is false (not true) and not saving
    const statusControl = this.editForm.get('status');
    const statusValue = statusControl?.disabled
      ? statusControl.value
      : statusControl?.value ?? this.editForm.getRawValue().status;
    return statusValue === false && !this.isSaving;
  }

  private getSanctionData(): IUNSanctionedUser {
    const rawValue = this.editForm.getRawValue() as IUNSanctionedUser;
    const statusControl = this.editForm.get('status');

    if (statusControl?.disabled) {
      rawValue.status = false;
    } else {
      rawValue.status = statusControl?.value === true;
    }

    return rawValue;
  }

  saveFormData(): void {
    if (!this.isFormValid()) {
      this.alertService.showCommonAlertMessage(
        'Please uncheck Revoke Sanction to proceed'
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

    this.isSaving = true;
    const unsanction = this.getSanctionData();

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
          return 'Mobile number must be exactly 11 digits';
        }
      }
      if (control.errors['invalidLength']) {
        return 'NID must be 10, 13, or 17 digits';
      }
    }
    return '';
  }

  ngOnDestroy(): void {
    this.unsubscribeStatusChanges();
  }
}
