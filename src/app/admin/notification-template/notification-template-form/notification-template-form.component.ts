import { TempRequestService } from './../../../core/services/temp-request.service';
import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { NotificationTemplateService } from '../notification-template.service';

@Component({
    selector: 'app-notification-template-form',
    templateUrl: './notification-template-form.component.html',
    styleUrls: ['./notification-template-form.component.scss'],
    standalone: false
})
export class NotificationTemplateFormComponent {
  notificationTemplateForm: FormGroup | any;
  notificationTemplateDetails: any;
  isSaving = false;
  isEditMode = false;
  type: any;
  templates = [
    { name: 'General', value: 1 },
    { name: 'Push', value: 2 },
    { name: 'Instant', value: 3 },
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
    private notificationTemplateService: NotificationTemplateService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.type = this.activatedRoute.snapshot.params['type'] || null;
    const id = this.activatedRoute.snapshot.params['id'] || null;
    if (id !== null) {
      this.getDetails(id);
      this.isEditMode = true;
    }
    this.init();
  }

  init() {
    this.notificationTemplateForm = this.fb.group({
      id: [''],
      name: ['', Validators.required],
      templateString: ['', Validators.required],
      templateType: [parseInt(this.type)],
      notificationCode: ['', Validators.required],
      isActive: [true, Validators.required],
    });
  }

  getDetails(id: any): void {
    this.notificationTemplateService.find(id, this.type).subscribe({
      next: (res: any) => {
        this.notificationTemplateDetails = res.body.data;
        this.updateForm(this.notificationTemplateDetails);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }
  updateForm(notificationTemplateDetails: any) {
    this.notificationTemplateForm.patchValue(notificationTemplateDetails);
  }

  getTemplateType(value: any) {
    return this.templates.find((el: any) => el.value === value)?.name;
  }

  loadData() {
    this.previousData = {
      name: this.notificationTemplateDetails?.name,
      templateType: this.getTemplateType(
        this.notificationTemplateDetails?.templateType
      ),
      templateString: this.notificationTemplateDetails?.templateString,
      isActive: this.notificationTemplateDetails?.isActive,
    };

    this.updatedData = {
      name: this.notificationTemplateForm?.value.name,
      templateType: this.getTemplateType(
        this.notificationTemplateForm?.value.templateType
      ),
      templateString: this.notificationTemplateForm?.value.templateString,
      isActive: this.notificationTemplateForm?.value.isActive,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  submit() {
    this.loadData();
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      if (this.remarksDetails.startsWith('F')) {
        this.notificationTemplateService
          .update(
            this.notificationTemplateForm?.value,
            this.displayData,
            this.remarksDetails
          )
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              this.router.navigate([
                '/admin',
                'notification-template',
                'type',
                this.type,
              ]);
            },
            error: (err: any) => {
              this.alertService.showCommonAlertMessage(
                err.error.responseMessage,
                err.error.responseCode
              );
            },
          });
      } else {
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
      }
    } else {
      this.remarksDetails = 'New data has been created';

      this.notificationTemplateService
        .create(
          this.notificationTemplateForm?.value,
          this.displayData,
          this.remarksDetails
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate([
              '/admin',
              'notification-template',
              'type',
              this.type,
            ]);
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
