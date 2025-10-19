import { TempRequestService } from './../../../core/services/temp-request.service';
import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { RateCardService } from '../rate-card.service';

@Component({
  selector: 'app-rate-card-form',
  templateUrl: './rate-card-form.component.html',
  styleUrls: ['./rate-card-form.component.scss'],
})
export class RateCardFormComponent {
  rateCardForm: FormGroup | any;
  rateCardDetails: any;
  isSaving = false;
  isEditMode = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  transactionFeatureList: any[] = [];

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private rateCardService: RateCardService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute.snapshot.params['id'] || null;
    this.loadTransactionFeatures(); // Load dropdown data
    if (id !== null) {
      this.getDetails(id);
      this.isEditMode = true;
    }
    this.init();
  }

  init() {
    this.rateCardForm = this.fb.group({
      id: [''],
      name: ['', Validators.required],
      rateCardCode: ['', [Validators.required, Validators.maxLength(50)]],
      transactionFeatureCode: [
        '',
        [Validators.required, Validators.maxLength(50)],
      ],
      rateInPercentage: ['', [Validators.min(0.0), Validators.max(100.0)]],
      rateCardJson: ['', [Validators.required, this.jsonValidator]],
      active: [true, Validators.required],
    });
  }

  // Custom JSON validator
  jsonValidator(control: any) {
    if (!control.value) {
      return null; // Let required validator handle empty values
    }

    try {
      JSON.parse(control.value);
      return null; // Valid JSON
    } catch (error) {
      return { invalidJson: { message: 'Invalid JSON format' } };
    }
  }

  // Get dynamic styling for textarea based on validation state
  getTextareaStyle() {
    const baseStyle = {
      'font-family': 'monospace',
      'font-size': '12px',
      width: '100%',
      'border-radius': '4px',
      padding: '8px',
    };

    const jsonControl = this.rateCardForm?.get('rateCardJson');
    const isInvalid = jsonControl?.invalid && jsonControl?.touched;

    if (isInvalid) {
      return {
        ...baseStyle,
        border: '1px solid #dc3545', // Red border for invalid JSON
        'background-color': '#fff5f5', // Light red background
      };
    } else {
      return {
        ...baseStyle,
        border: '1px solid #ced4da', // Normal gray border
      };
    }
  }

  getDetails(id: any): void {
    this.rateCardService.find(id).subscribe({
      next: (res: any) => {
        // Check if data exists in the response
        if (res.body && res.body.data && res.body.data.id) {
          this.rateCardDetails = res.body.data;
          this.updateForm(this.rateCardDetails);
        } else {
          // Data not found - show message and redirect
          const message = res.body?.responseMessage || 'Rate card not found';
          this.alertService.showCommonAlertMessage(
            `${message}. Redirecting to list page.`,
            res.body?.responseCode || 'NOT_FOUND'
          );
          this.redirectToList();
        }
      },
      error: (err: any) => {
        // Handle API error responses
        let errorMessage = 'Rate card not found';
        let responseCode = 'ERROR';

        if (err.error?.responseMessage) {
          errorMessage = err.error.responseMessage;
          responseCode = err.error.responseCode || 'ERROR';
        } else if (err.message) {
          errorMessage = err.message;
        } else if (err.status === 404) {
          errorMessage = 'Rate card with the specified ID was not found';
          responseCode = 'NOT_FOUND';
        }

        this.alertService.showCommonAlertMessage(
          `${errorMessage}. Redirecting to list page.`,
          responseCode
        );
        this.redirectToList();
      },
    });
  }

  private redirectToList(): void {
    // Redirect to list page after a short delay to allow user to read the message
    setTimeout(() => {
      this.router.navigate(['/admin', 'rate-card']);
    }, 2000);
  }

  updateForm(rateCardDetails: any) {
    // Beautify JSON for better readability in edit mode
    if (rateCardDetails.rateCardJson) {
      try {
        const parsedJson = JSON.parse(rateCardDetails.rateCardJson);
        rateCardDetails.rateCardJson = JSON.stringify(parsedJson, null, 2); // Pretty format with 2 spaces
      } catch (error) {
        // If JSON is invalid, keep original format
        console.warn('Invalid JSON in rateCardJson, keeping original format');
      }
    }
    this.rateCardForm.patchValue(rateCardDetails);
  }

  copyJson() {
    this.alertService.showSuccessMessage(
      'Successfully Copied JSON Data',
      'Success'
    );
  }

  // Beautify JSON in the textarea for better readability
  beautifyJson() {
    const jsonControl = this.rateCardForm.get('rateCardJson');
    const jsonValue = jsonControl?.value;

    if (jsonValue && jsonValue.trim() !== '') {
      try {
        const parsedJson = JSON.parse(jsonValue);
        const beautifiedJson = JSON.stringify(parsedJson, null, 2);
        jsonControl.setValue(beautifiedJson);
        this.alertService.showSuccessMessage(
          'JSON formatted successfully',
          'Success'
        );
      } catch (error) {
        this.alertService.showCommonAlertMessage(
          'Invalid JSON format. Please check your JSON syntax.',
          'ERROR'
        );
      }
    } else {
      this.alertService.showCommonAlertMessage(
        'Please enter JSON data first',
        'INFO'
      );
    }
  }

  loadTransactionFeatures(): void {
    this.rateCardService.getTransactionFeatures(1000, 0).subscribe({
      next: (response: any) => {
        // Handle the response structure: response.body.data.data (nested data structure)
        const responseBody = response.body;
        if (responseBody && responseBody.data && responseBody.data.data) {
          this.transactionFeatureList = responseBody.data.data.map(
            (item: any) => ({
              label: item.transactionFeatureName,
              value: item.transactionFeatureCode,
              code: item.transactionFeatureCode,
              name: item.transactionFeatureName,
              description: item.transactionFeatureDescription,
              category: item.transactionCategoryName,
            })
          );
        } else {
          this.transactionFeatureList = [];
        }
      },
      error: (error: any) => {
        console.error('Error loading transaction features:', error);
        // Set empty array on error to prevent dropdown issues
        this.transactionFeatureList = [];
      },
    });
  }

  loadData() {
    this.previousData = {
      name: this.rateCardDetails?.name,
      rateCardCode: this.rateCardDetails?.rateCardCode,
      transactionFeatureCode: this.rateCardDetails?.transactionFeatureCode,
      rateInPercentage: this.rateCardDetails?.rateInPercentage,
      rateCardJson: this.rateCardDetails?.rateCardJson,
      active: this.rateCardDetails?.active,
    };

    this.updatedData = {
      name: this.rateCardForm?.value.name,
      rateCardCode: this.rateCardForm?.value.rateCardCode,
      transactionFeatureCode: this.rateCardForm?.value.transactionFeatureCode,
      rateInPercentage: this.rateCardForm?.value.rateInPercentage,
      rateCardJson: this.rateCardForm?.value.rateCardJson,
      active: this.rateCardForm?.value.active,
    };
  }

  submit() {
    // Handle rateInPercentage - convert to number only if value exists, otherwise set to null
    const percentageValue = this.rateCardForm.value.rateInPercentage;
    if (percentageValue && percentageValue.toString().trim() !== '') {
      this.rateCardForm.value.rateInPercentage =
        parseFloat(percentageValue).toFixed(2);
    } else {
      this.rateCardForm.value.rateInPercentage = null;
    }

    // Clean up JSON string - remove newlines and extra whitespace
    const jsonValue = this.rateCardForm.value.rateCardJson;
    if (jsonValue && jsonValue.trim() !== '') {
      try {
        // Parse and stringify to normalize the JSON (removes newlines and extra spaces)
        const parsedJson = JSON.parse(jsonValue);
        this.rateCardForm.value.rateCardJson = JSON.stringify(parsedJson);
      } catch (error) {
        // If JSON is invalid, just remove newlines and extra whitespace manually
        this.rateCardForm.value.rateCardJson = jsonValue
          .replace(/\n/g, '')
          .replace(/\r/g, '')
          .replace(/\s+/g, ' ')
          .trim();
      }
    }

    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);

    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );

      if (this.remarksDetails.startsWith('F')) {
        this.rateCardService
          .update(
            this.rateCardForm?.value,
            this.displayData,
            this.remarksDetails
          )
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              this.router.navigate(['/admin', 'rate-card']);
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
      this.rateCardService
        .create(this.rateCardForm?.value, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin', 'rate-card']);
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

  validateDecimalPlaces(event: any) {
    const input = event.target.value;
    const decimalPattern = /^(?:100(?:\.0{0,2})?|(?:\d{1,2})(?:\.\d{0,2})?)$/;
    if (!decimalPattern.test(input)) {
      event.target.value = input.slice(0, -1);
    }
  }
}
