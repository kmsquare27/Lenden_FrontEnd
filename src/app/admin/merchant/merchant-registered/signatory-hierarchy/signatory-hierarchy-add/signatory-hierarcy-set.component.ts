import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { environment } from 'src/environments/environment';

import { MerchantService } from '../../../merchant.service';
import { IMerchantRegisteredFilter } from '../../merchant-registered.model';
import { SignatoryHierarchyService } from '../signatory-hierarchy.service';

@Component({
  selector: 'app-signatory-hierarchy-set',
  templateUrl: './signatory-hierarchy-set.component.html',
  styleUrls: ['./signatory-hierarchy-set.component.scss'],
  standalone: false,
})
export class SignatoryHierarchySetComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('fileInput') fileInput: ElementRef | undefined;

  signatoryHierarchySetForm: FormGroup;
  merchantList: any[] = [];
  displayData: any;
  remarksDetails: any;
  emoneyDetails: any;
  isEditMode = false;
  distributorList: any = [];
  maxDate: Date;
  isPurposeDisabled: boolean = true;
  disableSubmitButton: boolean = true;
  baseUrl = environment.baseUrl;

  private $unsubscribe = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private signatoryHierarchyService: SignatoryHierarchyService,
    private merchantService: MerchantService,
    private route: Router
  ) {
    this.maxDate = new Date();
    this.signatoryHierarchySetForm = this.fb.group({});
  }

  ngOnInit(): void {
    this.getRegisteredMerchantList();
    this.initializeForm();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  ngAfterViewInit(): void {
    if (this.fileInput) {
      this.fileInput.nativeElement.addEventListener('click', () => {
        if (this.fileInput) this.fileInput.nativeElement.value = '';
      });
    }
  }

  protected getRegisteredMerchantList(): void {
    const merchantQueryModel = new IMerchantRegisteredFilter(0, -1);
    this.merchantService
      .merchantRegQuery(merchantQueryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          // Add displayLabel for filtering and display
          this.merchantList = res.data.data.map((merchant: any) => ({
            ...merchant,
            displayLabel: `${merchant.phoneNumber} | ${merchant.fullName}`,
          }));
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error?.responseMessage, err.error?.responseCode);
        },
      });
  }

  initializeForm(): void {
    this.signatoryHierarchySetForm = this.fb.group({
      merchantIdentity: ['', Validators.required],
      hierarchyCount: ['', [Validators.required, Validators.min(2), Validators.max(10)]],
    });
  }

  submit(): void {
    if (this.signatoryHierarchySetForm.invalid) {
      this.markFormGroupTouched(this.signatoryHierarchySetForm);
      return;
    }

    const formData = this.signatoryHierarchySetForm.value;
    this.remarksDetails = 'New data has been created';
    this.displayData = JSON.stringify(formData);

    this.signatoryHierarchyService
      .setHierarchyConfig(formData, this.displayData, this.remarksDetails)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          const responseCode = res.responseCode || res.body?.responseCode;
          const responseMessage = res.responseMessage || res.body?.responseMessage;

          this.alertService.showCommonAlertMessage(responseMessage, responseCode);
          this.route.navigate(['/admin', 'merchant-user-management']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error?.responseMessage, err.error?.responseCode);
        },
      });
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
}
