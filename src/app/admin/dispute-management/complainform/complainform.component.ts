import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DisputeService } from '../dispute.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
    selector: 'app-complainform',
    templateUrl: './complainform.component.html',
    styleUrls: ['./complainform.component.scss'],
    standalone: false
})
export class ComplainformComponent implements OnInit {
  complainForm: FormGroup;
  uploadedFile: File | null = null;
  filePreview: string | null = null;
  showDetailsField = false;

  services: any[] = []; // Stores objects with transactionFeatureName and transactionFeatureCode
  problems: string[] = [];
  wordCount = 0;
  maxWords = 250;

  constructor(
    private fb: FormBuilder,
    private complainService: DisputeService,
    private alertService: AlertService
  ) {
    this.complainForm = this.fb.group({
      service: ['', Validators.required],
      transactionId: [''],
      userIdentity: ['', Validators.required],
      problemType: ['', Validators.required],
      problemDetails: [''],
      file: [null],
    });
  }

  ngOnInit() {
    this.loadProblemCategories();
    this.loadServiceCategories();

    this.complainForm.get('problemType')?.valueChanges.subscribe((value) => {
      this.showDetailsField = value === 'Other';
      const problemDetailsControl = this.complainForm.get('problemDetails');

      if (this.showDetailsField) {
        problemDetailsControl?.setValidators([Validators.required]);
      } else {
        problemDetailsControl?.clearValidators();
        problemDetailsControl?.reset();
      }
      problemDetailsControl?.updateValueAndValidity();
    });
    this.complainForm.get('problemDetails')?.valueChanges.subscribe(() => {
      this.updateWordCount();
    });
  }

  loadServiceCategories() {
    this.complainService.getServiceCategories().subscribe({
      next: (response) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          // Store unique services based on transactionFeatureName
          const seen = new Set();
          this.services = response.data.filter((item: any) => {
            const duplicate = seen.has(item.transactionFeatureName);
            seen.add(item.transactionFeatureName);
            return !duplicate;
          });
        } else {
          this.alertService.showCommonAlertMessage(response.responseMessage);
        }
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Failed to load service categories'
        );
        console.error('Error loading service categories:', error);
      },
    });
  }

  loadProblemCategories() {
    this.complainService.getProblemCategories().subscribe({
      next: (response) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.problems = response.data.map((item: any) => item.categoryName);
          this.alertService.showCommonAlertMessage(
            response.responseMessage,
            response.responseCode
          );
        } else {
          this.alertService.showCommonAlertMessage(response.responseMessage);
        }
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Failed to load problem categories'
        );
        console.error('Error loading problem categories:', error);
      },
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.uploadedFile = file;
      this.complainForm.patchValue({ file: file });
      const reader = new FileReader();
      reader.onload = () => {
        this.filePreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }
  updateWordCount() {
    const text = this.complainForm.get('problemDetails')?.value || '';
    this.wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

    // Truncate text if exceeds word limit
    if (this.wordCount > this.maxWords) {
      const words = text.trim().split(/\s+/).slice(0, this.maxWords);
      this.complainForm.get('problemDetails')?.setValue(words.join(' '));
      this.wordCount = this.maxWords;
    }
  }

  onSubmit() {
    if (this.complainForm.valid) {
      const formData = new FormData();

      // Get selected service details
      const selectedServiceName = this.complainForm.get('service')?.value;
      const selectedService = this.services.find(
        (s) => s.transactionFeatureName === selectedServiceName
      );

      // Prepare complainData
      const complainData = {
        transactionRefNo: this.complainForm.get('transactionId')?.value || '',
        userIdentity: this.complainForm.get('userIdentity')?.value,
        complainDetails: this.showDetailsField
          ? this.complainForm.get('problemDetails')?.value
          : this.complainForm.get('problemType')?.value,
        transactionFeatureName: selectedServiceName,
        transactionFeatureCode: selectedService?.transactionFeatureCode || '',
        uploadedDocumentList: '',
        complainParentRefNo: '',
      };

      formData.append('complainData', JSON.stringify(complainData));

      // Append file if present
      if (this.uploadedFile) {
        formData.append(
          'complainDocument',
          this.uploadedFile,
          this.uploadedFile.name
        );
      }

      // Submit the form
      this.complainService.submitComplaint(formData).subscribe({
        next: (response) => {
          this.alertService.showCommonAlertMessage(
            response.responseMessage,
            response.responseCode
          );
          if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.complainForm.reset();
            this.removeFile();
            this.showDetailsField = false;
          }
        },
        error: (error: any) => {
          this.alertService.showCommonAlertMessage(
            error.error?.responseMessage || 'Failed to submit complaint'
          );
          console.error('Error submitting complaint:', error);
        },
      });
    } else {
      this.complainForm.markAllAsTouched();
      this.alertService.showCommonAlertMessage(
        'Please fill all required fields'
      );
    }
  }
  removeFile() {
    this.uploadedFile = null;
    this.filePreview = null;
    this.complainForm.patchValue({ file: null });
  }
}
