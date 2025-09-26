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
    standalone: false
})
export class ScoreConfigComponent implements OnInit {
  configForm: FormGroup = new FormGroup({});
  isLoading = false;
  displayData: any; // This will be used to determine if it's edit mode
  remarksDetails: any = 'Adding a new scoring configuration';

  // Dropdown options
  enableOptions = [
    { label: 'Enable', value: true },
    { label: 'Disable', value: false },
  ];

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
      nid: [true, [Validators.required]],
      dob: [true, [Validators.required]],
      nameEng: [true, [Validators.required]],
      nameBn: [true, [Validators.required]],
      fatherName: [true, [Validators.required]],
      motherName: [true, [Validators.required]],
      spouseName: [true, [Validators.required]],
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

  goBack() {
    this.location.back();
  }

  save(): void {
    if (this.configForm.invalid) {
      this.markAllAsTouched();
      this.showValidationError();
      return;
    }
    this.isLoading = true;
    const payload = this.buildPayload();
    this.subscribeToSaveResponse(
      this.ekycService.createScoreConfig(
        payload,
        JSON.stringify(payload),
        this.remarksDetails
      )
    );
  }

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
      life: 5000,
    });
  }

  private buildPayload(): any {
    const formValues = this.configForm.value;

    return {
      isEnable: Boolean(formValues.isEnable),
      applicantPhotoCardEcMatchScore: Number(
        formValues.applicantPhotoCardEcMatchScore
      ),
      applicantPhotoAppEcMatchScore: Number(
        formValues.applicantPhotoAppEcMatchScore
      ),
      nid: Boolean(formValues.nid),
      dob: Boolean(formValues.dob),
      nameEng: Boolean(formValues.nameEng),
      nameBn: Boolean(formValues.nameBn),
      fatherName: Boolean(formValues.fatherName),
      motherName: Boolean(formValues.motherName),
      spouseName: Boolean(formValues.spouseName),
    };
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
