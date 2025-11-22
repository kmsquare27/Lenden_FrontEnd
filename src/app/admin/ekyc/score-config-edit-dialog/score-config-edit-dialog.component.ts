import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { EkycService } from '../ekyc.service';
import { ConfiguredScore } from '../ekyc.model';
import { AlertService } from '../../../shared/services/alert.service';

@Component({
    selector: 'app-score-config-edit-dialog',
    templateUrl: './score-config-edit-dialog.component.html',
    styleUrls: ['./score-config-edit-dialog.component.scss'],
    standalone: false
})
export class ScoreConfigEditDialogComponent {
  editForm!: FormGroup;
  isLoading = false;
  config: ConfiguredScore;
  remarksDetails: string = 'Updating a score configuration';
  enableOptions = [
    { label: 'Enable', value: true },
    { label: 'Disable', value: false },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private ekycService: EkycService,
    private messageService: MessageService,
    public ref: DynamicDialogRef,
    public dialogConfig: DynamicDialogConfig,
    private alertService: AlertService
  ) {
    this.config = this.dialogConfig.data.config;
    this.initForm();
  }

  initForm(): void {
    this.editForm = this.formBuilder.group({
      isEnable: [this.config.isEnable, [Validators.required]],
      // applicantPhotoCardEcMatchScore: [
      //   this.config.applicantPhotoCardEcMatchScore,
      //   [Validators.required, Validators.min(0), Validators.max(100)],
      // ],
      // applicantPhotoAppEcMatchScore: [
      //   this.config.applicantPhotoAppEcMatchScore,
      //   [Validators.required, Validators.min(0), Validators.max(100)],
      // ],
      // nid: [this.config.nid, [Validators.required]],
      // dob: [this.config.dob, [Validators.required]],
      // nameEng: [this.config.nameEng, [Validators.required]],
      // nameBn: [this.config.nameBn, [Validators.required]],
      // fatherName: [this.config.fatherName, [Validators.required]],
      // motherName: [this.config.motherName, [Validators.required]],
      // spouseName: [this.config.spouseName, [Validators.required]],
    });
  }

  save(): void {
    if (this.editForm.invalid) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Validation Error',
        detail: 'Please fill all required fields with valid values',
      });
      return;
    }

    this.isLoading = true;
    const payload = this.buildPayload();

    this.ekycService
      .updateScoreConfig(payload, JSON.stringify(payload), this.remarksDetails)
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.body.responseCode === 'S100000') {
            this.alertService.showCommonAlertMessage(
              response.body?.responseMessage,
              response.body?.responseCode
            );
          }
          this.ref.close(true);
        },
        error: (error) => {
          this.isLoading = false;
          this.alertService.showCommonAlertMessage(
            error.error.responseMessage,
            error.error.responseCode
          );
        },
      });
  }

  close(): void {
    this.ref.close();
  }

  private buildPayload(): any {
    const formValues = this.editForm.value;

    return {
      id: this.config.id,
      isEnable: Boolean(formValues.isEnable),
      // applicantPhotoCardEcMatchScore: Number(
      //   formValues.applicantPhotoCardEcMatchScore
      // ),
      // applicantPhotoAppEcMatchScore: Number(
      //   formValues.applicantPhotoAppEcMatchScore
      // ),
      // nid: Boolean(formValues.nid),
      // dob: Boolean(formValues.dob),
      // nameEng: Boolean(formValues.nameEng),
      // nameBn: Boolean(formValues.nameBn),
      // fatherName: Boolean(formValues.fatherName),
      // motherName: Boolean(formValues.motherName),
      // spouseName: Boolean(formValues.spouseName),
    };
  }
}
