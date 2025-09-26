import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AggregatorService } from '../aggregator.service';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
    selector: 'app-aggregator-form',
    templateUrl: './aggregator-form.component.html',
    styleUrls: ['./aggregator-form.component.scss'],
    standalone: false
})
export class AggregatorFormComponent {
  aggregatorForm: FormGroup | any;
  aggregatorDetails: any;
  isSaving = false;
  isEditMode = false;
  aggregatorCode: any;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private aggregatorService: AggregatorService
  ) {}

  ngOnInit(): void {
    this.aggregatorCode =
      this.activatedRoute.snapshot.params['aggregatorCode'] || null;
    if (this.aggregatorCode !== null) {
      this.isEditMode = true;
      this.getDetails(this.aggregatorCode);
    }
    this.init();
  }

  init() {
    this.aggregatorForm = this.fb.group({
      aggregatorCode: [''],
      aggregatorName: ['', Validators.required],
      baseUrl: ['', Validators.required],
      credentials: ['', Validators.required],
      status: [0, Validators.required],
      otherInformation: [null],
    });
  }

  getDetails(aggregatorCode: any): void {
    this.aggregatorService.find(aggregatorCode).subscribe({
      next: (res: any) => {
        this.aggregatorDetails = res.body.data;

        this.updateForm(this.aggregatorDetails);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  updateForm(aggregatorDetails: any) {
    this.aggregatorForm.patchValue(aggregatorDetails);
  }

  submit() {
    if (this.isEditMode) {
      this.aggregatorService.update(this.aggregatorForm?.value).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.router.navigate(['/admin', 'aggregator']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    } else {
      this.aggregatorService.create(this.aggregatorForm?.value).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.router.navigate(['/admin', 'aggregator']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    }
  }

  previousState(): void {
    window.history.back();
  }
}
