import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantService } from '../../merchant.service';

@Component({
  selector: 'app-pgw-form',
  templateUrl: './pgw-form.component.html',
  styleUrls: ['./pgw-form.component.scss'],
})
export class PgwFormComponent implements OnInit {
  pgwForm!: FormGroup;
  isEditMode = false;
  pgwDetails: any = null;

  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private merchantService: MerchantService,
    private tempRequestService: TempRequestService
  ) {
    this.initiateForm();
  }

  ngOnInit(): void {
    const merchantWalletNo =
      this.activatedRoute.snapshot.params['merchantWalletNo'] || null;

    if (merchantWalletNo !== null) {
      this.isEditMode = true;
      this.getDetails(merchantWalletNo);
    }
  }

  initiateForm() {
    this.pgwForm = this.fb.group({
      username: ['', Validators.required],
      merchantCode: ['', Validators.required],
      password: ['', Validators.required],
      websiteUrl: [
        '',
        [Validators.required, Validators.pattern('https?://.+')],
      ],
      displayName: ['', Validators.required],
      logo: ['', Validators.required],
      businessAddress: ['', Validators.required],
      merchantWalletNo: ['', Validators.required],
      merchantName: ['', Validators.required],
    });
  }

  getDetails(merchantWalletNo: string): void {
    this.merchantService
      .getMerchantDetailsByWalletNo(merchantWalletNo)
      .subscribe({
        next: (res: any) => {
          if (res.body?.data) {
            this.pgwDetails = res.body.data;
            this.updateForm(this.pgwDetails);
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  updateForm(pgwDetails: any) {
    this.pgwForm.patchValue({
      username: pgwDetails.username,
      merchantCode: pgwDetails.merchantCode,
      password: pgwDetails.password,
      websiteUrl: pgwDetails.websiteUrl,
      displayName: pgwDetails.merchantDisplayName,
      logo: pgwDetails.logo,
      businessAddress: pgwDetails.businessAddress,
      merchantWalletNo: pgwDetails.merchantWalletNo,
      merchantName: pgwDetails.merchantName,
    });
  }

  loadData() {
    this.previousData = {
      username: this.pgwDetails?.username,
      merchantCode: this.pgwDetails?.merchantCode,
      websiteUrl: this.pgwDetails?.websiteUrl,
      displayName: this.pgwDetails?.merchantDisplayName,
      logo: this.pgwDetails?.logo,
      businessAddress: this.pgwDetails?.businessAddress,
      merchantWalletNo: this.pgwDetails?.merchantWalletNo,
      merchantName: this.pgwDetails?.merchantName,
    };

    this.updatedData = {
      username: this.pgwForm.value.username,
      merchantCode: this.pgwForm.value.merchantCode,
      websiteUrl: this.pgwForm.value.websiteUrl,
      displayName: this.pgwForm.value.displayName,
      logo: this.pgwForm.value.logo,
      businessAddress: this.pgwForm.value.businessAddress,
      merchantWalletNo: this.pgwForm.value.merchantWalletNo,
      merchantName: this.pgwForm.value.merchantName,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  create() {
    if (this.pgwForm.valid) {
      this.loadData();
      this.remarksDetails = 'New Payment Gateway has been created';
      console.log('Create Form Values:', this.pgwForm.value);
      console.log('Display Data:', this.displayData);
      console.log('Remarks:', this.remarksDetails);
      this.router.navigate(['/admin/merchant/payment-gateway']);
    }
  }

  edit() {
    if (this.pgwForm.valid) {
      this.loadData();
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );

      if (this.remarksDetails.startsWith('F')) {
        console.log('Edit Form Values:', this.pgwForm.value);
        console.log('Display Data:', this.displayData);
        console.log('Remarks:', this.remarksDetails);
        this.router.navigate(['/admin/merchant/payment-gateway']);
      } else {
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
      }
    }
  }

  previousState(): void {
    this.router.navigate(['/admin/merchant/payment-gateway']);
  }
}
