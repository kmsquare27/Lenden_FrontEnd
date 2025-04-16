import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { EkycService } from '../ekyc.service';
import { Observable, finalize } from 'rxjs';
import { HttpResponse } from '@angular/common/http';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-score-config',
  templateUrl: './score-config.component.html',
  styleUrls: ['./score-config.component.scss'],
})
export class ScoreConfigComponent implements OnInit {
  configForm: FormGroup = new FormGroup({});
  isLoading = false;
  displayData: any;
  remarksDetails: any = 'Adding a new scoring configuration';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private messageService: MessageService,
    private ekycService: EkycService,
    private alertService: AlertService,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.configForm = this.formBuilder.group({
      isEnable: [true, [Validators.required]],
      applicantPhotoCardEcMatchScore: [
        0.0,
        [Validators.required, Validators.min(0), Validators.max(100)],
      ],
      applicantPhotoAppEcMatchScore: [
        0.0,
        [Validators.required, Validators.min(0), Validators.max(100)],
      ],
      nidScore: [
        0.0,
        [Validators.required, Validators.min(0), Validators.max(100)],
      ],
      dobScore: [
        0.0,
        [Validators.required, Validators.min(0), Validators.max(100)],
      ],
      nameEngScore: [
        0.0,
        [Validators.required, Validators.min(0), Validators.max(100)],
      ],
      nameBnScore: [
        0.0,
        [Validators.required, Validators.min(0), Validators.max(100)],
      ],
      fatherNameScore: [
        0.0,
        [Validators.required, Validators.min(0), Validators.max(100)],
      ],
      motherNameScore: [
        0.0,
        [Validators.required, Validators.min(0), Validators.max(100)],
      ],
      spouseNameScore: [
        0.0,
        [Validators.required, Validators.min(0), Validators.max(100)],
      ],
    });
  }

  isInvalidInput(controlName: string): boolean {
    const control = this.configForm.get(controlName);
    return !!control?.invalid && (control.dirty || control.touched);
  }

  getErrorMessage(controlName: string): string {
    const control = this.configForm.get(controlName);
    if (control?.hasError('required')) {
      return 'This field is required';
    }
    if (control?.hasError('min') || control?.hasError('max')) {
      return 'Score must be between 0 and 100';
    }
    return '';
  }

  reset(): void {
    this.configForm.reset();
    this.messageService.add({
      severity: 'info',
      summary: 'Reset',
      detail: 'Form has been reset',
    });
  }
  goBack() {
    this.location.back();
  }

  save(): void {
    // 1. Enhanced form validation
    if (this.configForm.invalid) {
      this.markAllAsTouched();
      this.showValidationError();
      return;
    }

    this.isLoading = true;

    // 2. Type-safe payload construction
    const payload = this.buildPayload();

    // 3. Debug logging
    console.debug('Submitting payload:', payload);

    this.subscribeToSaveResponse(
      this.ekycService.createScoreConfig(
        payload,
        JSON.stringify(payload), // Consider if you really need both raw and stringified
        this.remarksDetails
      )
    );
  }

  // Helper Methods
  private markAllAsTouched(): void {
    Object.keys(this.configForm.controls).forEach((key) => {
      this.configForm.get(key)?.markAsTouched();
    });
  }

  private showValidationError(): void {
    this.messageService.add({
      severity: 'warn',
      summary: 'Validation Error',
      detail: 'Please fill all required fields with valid values',
      life: 5000, // Auto-close after 5 seconds
    });
  }

  private buildPayload(): any {
    const formValues = this.configForm.value;

    // Ensure numeric fields are properly typed
    return {
      ...formValues,
      applicantPhotoCardEcMatchScore: Number(
        formValues.applicantPhotoCardEcMatchScore
      ),
      applicantPhotoAppEcMatchScore: Number(
        formValues.applicantPhotoAppEcMatchScore
      ),
      nidScore: Number(formValues.nidScore),
      dobScore: Number(formValues.dobScore),
      nameEngScore: Number(formValues.nameEngScore),
      nameBnScore: Number(formValues.nameBnScore),
      fatherNameScore: Number(formValues.fatherNameScore),
      motherNameScore: Number(formValues.motherNameScore),
      spouseNameScore: Number(formValues.spouseNameScore),
    };
  }

  private handleSuccess(): void {
    this.messageService.add({
      severity: 'success',
      summary: 'Success',
      detail: 'Score configuration saved successfully',
      life: 3000,
    });
    // Optional: Reset form or navigate away
  }

  private handleError(error: any): void {
    console.error('API Error:', error);

    let errorDetail = 'An unexpected error occurred';
    if (error?.error?.message) {
      errorDetail = error.error.message;
    } else if (error?.status === 400) {
      errorDetail = 'Invalid data submitted';
    }

    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: errorDetail,
      life: 7000,
    });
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

  protected onSaveFinalize(): void {
    this.isLoading = false;
  }
  previousState(): void {
    window.history.back();
  }
}
