import { TempRequestService } from './../../../core/services/temp-request.service';
import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TfaConfigService } from '../tfa-config.service';

@Component({
    selector: 'app-tfa-config-form',
    templateUrl: './tfa-config-form.component.html',
    styleUrls: ['./tfa-config-form.component.scss'],
    standalone: false
})
export class TfaConfigFormComponent {
  tfaConfigForm: FormGroup | any;
  tfaConfig: any;
  isSaving = false;
  isEditMode = false;
  image: any;
  tfaTypes = [
    { name: 'OTP', value: '10' },
    { name: 'PIN Verification', value: '11' },
    // { name: 'Google Authenticator', value: '12' },
    // { name: 'Authy', value: '13' },
  ];
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private tfaConfigService: TfaConfigService,
    private tempRequestService: TempRequestService
  ) { }

  ngOnInit(): void {
    const tfaFeatureCode = this.activatedRoute.snapshot.params['code'] || null;
    if (tfaFeatureCode !== null) {
      this.getDetails(tfaFeatureCode);
      this.isEditMode = true;
    }
    this.init();
  }

  init() {
    this.tfaConfigForm = this.fb.group({
      tfaFeatureCode: ['', Validators.required],
      tfaTypeCode: ['', Validators.required],
      isActive: ['', Validators.required],
      generatedOtpLimit: ['', Validators.required],
    });
  }

  getDetails(tfaFeatureCode: string | any): void {
    this.tfaConfigService.find(tfaFeatureCode)
      .subscribe({
        next: (res: any) => {
          console.log(res);

          this.tfaConfig = res.body.data;
          console.log(this.tfaConfig);

          this.updateForm(this.tfaConfig);
        },
        error: (err: any) => console.log(err)
      })
  }
  updateForm(language: any) {
    this.tfaConfigForm.patchValue(language);
  }

  getTfaType (value: any) {
    return this.tfaTypes.find((el: any) => el.value === value)?.name;
  }

  loadData() {
    this.previousData = {
      tfaFeatureName: this.tfaConfig?.tfaFeatureName,
      tfaType: this.getTfaType(this.tfaConfig?.tfaTypeCode),
      isActive: this.tfaConfig?.isActive,
      // generatedOtpLimit: this.tfaConfig?.generatedOtpLimit,
    };

    this.updatedData = {
      tfaFeatureName: this.tfaConfig?.tfaFeatureName,
      tfaType: this.getTfaType(this.tfaConfigForm?.value.tfaTypeCode),
      isActive: this.tfaConfigForm?.value.isActive,
      // generatedOtpLimit: this.tfaConfigForm?.value.generatedOtpLimit,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  submit() {
    this.loadData();
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);
     
      if(this.remarksDetails.startsWith('F')) {
        this.tfaConfigService.update(this.tfaConfigForm?.value, this.displayData, this.remarksDetails).subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            this.router.navigate(['/admin', 'tfa-config'])
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          }
        })
      } else {
        this.alertService.showCommonAlertMessage("You haven't made any changes");
      }
    } else {
      this.remarksDetails = "New data has been created";
      delete this.tfaConfigForm?.value.id;
      this.tfaConfigService.create(this.tfaConfigForm?.value, this.displayData, this.remarksDetails).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          this.router.navigate(['/admin', 'tfa-config'])
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }
  }

  previousState(): void {
    window.history.back();
  }
}
