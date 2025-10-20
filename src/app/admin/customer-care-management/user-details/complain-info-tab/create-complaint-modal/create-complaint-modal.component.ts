import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
  selector: 'app-create-complaint-modal',
  templateUrl: './create-complaint-modal.component.html',
  styleUrls: ['./create-complaint-modal.component.scss']
})
export class CreateComplaintModalComponent implements OnInit, OnDestroy {
  @Input() visible: boolean = false;
  @Input() userIdentity: string = '';
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() complaintCreated = new EventEmitter<void>();

  complainForm: FormGroup;
  uploadedFile: File | null = null;
  filePreview: string | null = null;
  showDetailsField = false;
  services: any[] = [];
  problems: string[] = [];
  wordCount = 0;
  maxWords = 250;

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private fb: FormBuilder,
    private customerCareService: CustomerCareService,
    private alertService: AlertService
  ) {
    this.complainForm = this.fb.group({
      service: ['', Validators.required],
      transactionId: [''],
      problemType: ['', Validators.required],
      problemDetails: [''],
      file: [null],
    });
  }

  ngOnInit(): void {
    this.loadServiceCategories();
    this.loadProblemCategories();
    this.setupFormListeners();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  private setupFormListeners(): void {
    // Problem type change listener
    this.complainForm.get('problemType')?.valueChanges
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((value) => {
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

    // Problem details change listener for word count
    this.complainForm.get('problemDetails')?.valueChanges
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.updateWordCount();
      });
  }

  private loadServiceCategories(): void {
    this.customerCareService.getServiceCategories()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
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

  private loadProblemCategories(): void {
    this.customerCareService.getProblemCategories()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.problems = response.data.map((item: any) => item.categoryName);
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

  private updateWordCount(): void {
    const text = this.complainForm.get('problemDetails')?.value || '';
    this.wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

    // Truncate text if exceeds word limit
    if (this.wordCount > this.maxWords) {
      const words = text.trim().split(/\s+/).slice(0, this.maxWords);
      this.complainForm.get('problemDetails')?.setValue(words.join(' '));
      this.wordCount = this.maxWords;
    }
  }

  onFileSelected(event: any): void {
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

  removeFile(): void {
    this.uploadedFile = null;
    this.filePreview = null;
    this.complainForm.patchValue({ file: null });
  }

  onSubmitComplaint(): void {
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
        userIdentity: this.userIdentity,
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
      this.customerCareService.createComplaint(formData)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (response) => {
            this.alertService.showCommonAlertMessage(
              response.responseMessage,
              response.responseCode
            );
            if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.closeModal();
              this.complaintCreated.emit();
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

  closeModal(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.resetForm();
  }

  private resetForm(): void {
    this.complainForm.reset();
    this.removeFile();
    this.showDetailsField = false;
    this.wordCount = 0;
  }
}
