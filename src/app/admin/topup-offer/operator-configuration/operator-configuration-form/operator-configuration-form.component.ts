import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  IOperatorConfigurationFilter,
  IOperatorConfigurationFilterByOperator,
} from '../operator-configuration.model';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { OperatorConfigurationService } from '../operator-configuration.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { CommonService } from 'src/app/shared/services/common.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { OperatorTypeEnum } from 'src/app/shared/Entity/operator-type.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { catchError, tap } from 'rxjs/operators';
import { EMPTY, from } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-operator-configuration-form',
  templateUrl: './operator-configuration-form.component.html',
  styleUrls: ['./operator-configuration-form.component.css'],
})
export class OperatorConfigurationFormComponent implements OnInit {
  operatorConfigurationForm: FormGroup | any;
  isEditMode = false;
  private isSubmitting = false; // Add flag to prevent duplicate submissions
  private lastErrorTime = 0; // Add timestamp to prevent duplicate error messages
  private readonly ERROR_DEBOUNCE_TIME = 2000; // 2 seconds debounce for error messages

  operators = [
    { name: 'Grameenphone', value: 1 },
    { name: 'Banglalink', value: 2 },
    { name: 'Robi', value: 3 },
    { name: 'Teletalk', value: 5 },
    { name: 'Airtel', value: 6 },
    { name: 'Skitto', value: 13 },
  ];

  gateways = [
    { name: 'GrameenphoneGateway', value: 1 },
    { name: 'BanglalinkGateway', value: 2 },
    { name: 'RobiGateway', value: 3 },
    { name: 'TeletalkGateway', value: 4 },
    { name: 'AirtelGateway', value: 5 },
    { name: 'SkittoGateway', value: 6 },
    { name: 'SslGateway', value: 7 },
  ];

  operatorConfigurationDetails: any;
  configurationId: any;

  constructor(
    private fb: FormBuilder,
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private operatorConfigurationService: OperatorConfigurationService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.configurationId = this.activatedRoute.snapshot.params['id'] || null;
    if (this.configurationId !== null) {
      this.getDetails(this.configurationId);
      this.isEditMode = true;
    }
    this.initForm();
  }

  initForm() {
    this.operatorConfigurationForm = this.fb.group({
      id: [''],
      operatorType: ['', Validators.required],
      gateway: ['', Validators.required],
      isActive: [true, Validators.required],
    });
  }

  getDetails(id: any): void {
    // Use getAllList API and filter by ID since there's no individual get by ID endpoint
    this.operatorConfigurationService
      .findAllOperatorConfigurations()
      .subscribe({
        next: (res: any) => {
          let allConfigurations = [];

          // Extract data from response based on the structure
          if (res?.body?.data) {
            allConfigurations = res.body.data;
          } else if (res?.body) {
            allConfigurations = res.body;
          } else if (Array.isArray(res)) {
            allConfigurations = res;
          }

          // Filter by ID to find the specific configuration
          const foundConfiguration = allConfigurations.find(
            (config: any) => config.id == id || config.id === parseInt(id)
          );

          if (foundConfiguration) {
            this.operatorConfigurationDetails = foundConfiguration;
            this.updateForm(this.operatorConfigurationDetails);
          } else {
            // Optionally navigate back to list or show error message
            this.router.navigate(['/admin/topup/operator-configuration/all']);
          }
        },
        error: (err: any) => {
          // Optionally navigate back to list on error
          this.router.navigate(['/admin/topup/operator-configuration/all']);
        },
      });
  }

  updateForm(configurationDetails: any) {
    this.operatorConfigurationForm.patchValue(configurationDetails);
  }

  getOperatorName(value: any) {
    return this.operators.find((el) => el.value === value)?.name;
  }

  getGatewayName(value: any) {
    return this.gateways.find((el) => el.value === value)?.name;
  }

  submit() {
    // Prevent duplicate submissions
    if (this.isSubmitting) {
      return;
    }

    if (this.operatorConfigurationForm.valid) {
      const formData = this.operatorConfigurationForm.value;
      this.isSubmitting = true;

      if (this.isEditMode) {
        // Prepare displayData for edit mode
        const displayData = {
          operatorName: this.getOperatorName(formData.operatorType),
          gatewayName: this.getGatewayName(formData.gateway),
          isActive: formData.isActive ? 'Active' : 'Inactive',
        };

        // Prepare remarksDetails for edit mode
        const remarksDetails = `Updated operator configuration - Operator: ${displayData.operatorName}, Gateway: ${displayData.gatewayName}, Status: ${displayData.isActive}`;

        this.operatorConfigurationService
          .updateOperatorConfiguration(formData, displayData, remarksDetails)
          .subscribe({
            next: (res: any) => {
              this.isSubmitting = false;
              this.alertService.showCommonAlertMessage(
                res.body?.responseMessage ||
                  'Configuration updated successfully',
                res.body?.responseCode || 'SUCCESS'
              );
              // Navigate to the list page after successful edit
              this.router
                .navigate(['/admin/topup/operator-configuration/all'])
                .then(() => {})
                .catch((error: any) => {});
            },
            error: (err: any) => {
              this.isSubmitting = false;
              this.handleFormError(err, 'Update failed');
            },
          });
      } else {
        // Prepare displayData for create mode
        const displayData = {
          operatorName: this.getOperatorName(formData.operatorType),
          gatewayName: this.getGatewayName(formData.gateway),
          isActive: formData.isActive ? 'Active' : 'Inactive',
        };

        // Prepare remarksDetails for create mode
        const remarksDetails = `Created new operator configuration - Operator: ${displayData.operatorName}, Gateway: ${displayData.gatewayName}, Status: ${displayData.isActive}`;

        this.operatorConfigurationService
          .createOperatorConfiguration(formData, displayData, remarksDetails)
          .subscribe({
            next: (res: any) => {
              this.isSubmitting = false;
              this.alertService.showCommonAlertMessage(
                res.body?.responseMessage ||
                  'Configuration created successfully',
                res.body?.responseCode || 'SUCCESS'
              );

              // Navigate to the list page after successful create
              this.router
                .navigate(['/admin/topup/operator-configuration/all'])
                .then(() => {})
                .catch((error: any) => {});
            },
            error: (err: any) => {
              this.isSubmitting = false;
              this.handleFormError(err, 'Create failed');
            },
          });
      }
    } else {
    }
  }

  private handleFormError(err: any, defaultMessage: string) {
    // Prevent duplicate error messages using debounce
    const currentTime = Date.now();
    if (currentTime - this.lastErrorTime > this.ERROR_DEBOUNCE_TIME) {
      this.lastErrorTime = currentTime;

      const errorMessage =
        err.error?.responseMessage || err.message || defaultMessage;

      this.alertService.showCommonAlertMessage(
        errorMessage,
        err.error?.responseCode || 'ERROR'
      );
    } else {
    }
  }

  get isFormSubmitting(): boolean {
    return this.isSubmitting;
  }

  previousState(): void {
    window.history.back();
  }
}
