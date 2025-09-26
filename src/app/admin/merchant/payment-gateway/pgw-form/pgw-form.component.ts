import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { FileService } from 'src/app/core/services/file.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { IMAGE_BASE_URL } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantService } from '../../merchant.service';

@Component({
    selector: 'app-pgw-form',
    templateUrl: './pgw-form.component.html',
    styleUrls: ['./pgw-form.component.scss'],
    standalone: false
})
export class PgwFormComponent implements OnInit {
  pgwForm!: FormGroup;
  isEditMode = false;
  pgwDetails: any = null;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  merchantList: any[] = [];
  image: any;
  isImageUploaded = false;
  imageChanged = false;
  fileServer: any;
  updatedImage: any;
  previewImage: SafeUrl | null = null;
  selectedMerchantName = '';
  isImageLoading = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private merchantService: MerchantService,
    private tempRequestService: TempRequestService,
    private fileService: FileService,
    private sanitizer: DomSanitizer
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
    this.getMerchantList();
  }

  private noSpacesValidator(): any {
    return (control: any) => {
      if (control.value && control.value.includes(' ')) {
        return { containsSpaces: true };
      }
      return null;
    };
  }

  private initiateForm(): void {
    this.pgwForm = this.fb.group({
      username: ['', Validators.required],
      merchantCode: ['', [Validators.required, this.noSpacesValidator()]],
      websiteUrl: [
        '',
        [Validators.required, Validators.pattern('https?://.+')],
      ],
      displayName: ['', Validators.required],
      logo: ['', Validators.required],
      businessAddress: ['', Validators.required],
      merchantWalletNo: ['', Validators.required],
      merchantName: [''],
    });
  }

  private getDetails(merchantWalletNo: string): void {
    this.merchantService
      .getMerchantDetailsByWalletNo(merchantWalletNo)
      .subscribe({
        next: (res: any) => {
          const { basicInfo, credentials } = res.body.data;
          const pgwDetails = {
            ...basicInfo,
            ...credentials,
          };
          if (pgwDetails) {
            this.pgwDetails = pgwDetails;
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

  private updateForm(pgwDetails: any): void {
    this.pgwForm.patchValue({
      username: pgwDetails.username,
      merchantCode: pgwDetails.merchantCode,
      websiteUrl: pgwDetails.websiteUrl,
      displayName: pgwDetails.merchantDisplayName || pgwDetails.displayName,
      logo: pgwDetails.logo || pgwDetails.businessLogo,
      businessAddress: pgwDetails.businessAddress,
      merchantWalletNo: pgwDetails.merchantWalletNo,
      merchantName: pgwDetails.merchantName,
    });

    if (pgwDetails.logo || pgwDetails.businessLogo) {
      const logoUrl = pgwDetails.logo || pgwDetails.businessLogo;
      this.updatedImage = logoUrl;
      this.fileServer = logoUrl;
      this.isImageUploaded = true;
    }
  }

  private loadData(): void {
    this.previousData = {
      username: this.pgwDetails?.username,
      merchantCode: this.pgwDetails?.merchantCode?.toUpperCase(),
      websiteUrl: this.pgwDetails?.websiteUrl,
      displayName: this.pgwDetails?.merchantDisplayName,
      logo: this.pgwDetails?.logo || this.pgwDetails?.businessLogo,
      businessAddress: this.pgwDetails?.businessAddress,
      merchantWalletNo: this.pgwDetails?.merchantWalletNo,
      merchantName: this.pgwDetails?.merchantName,
    };

    const formValues = this.pgwForm.getRawValue();
    this.updatedData = {
      username: formValues.username,
      merchantCode: formValues.merchantCode?.toUpperCase(),
      websiteUrl: formValues.websiteUrl,
      displayName: formValues.displayName,
      logo: formValues.logo,
      businessAddress: formValues.businessAddress,
      merchantWalletNo: formValues.merchantWalletNo,
      merchantName: this.pgwDetails?.merchantName || formValues.merchantName,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  create(): void {
    if (!this.pgwForm.valid) return;

    this.loadData();
    this.remarksDetails = 'New Payment Gateway has been created';

    this.merchantService
      .pgwOnboard(this.updatedData, this.displayData, this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.router.navigate(['/admin/merchant/payment-gateway']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  edit(): void {
    if (!this.pgwForm.valid) return;

    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );

    if (!this.remarksDetails.startsWith('F')) {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
      return;
    }

    this.merchantService
      .editPgwOnboard(this.updatedData, this.displayData, this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.router.navigate(['/admin/merchant/payment-gateway']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  getMerchantList(): void {
    this.merchantService.getMerchantList().subscribe({
      next: (response: any) => {
        if (response.body.responseCode === 'S100000') {
          this.merchantList = response.body.data.map((merchant: any) => ({
            label: `${merchant.walletNo} | ${merchant.fullName}`,
            value: merchant.walletNo,
          }));
        }
      },
      error: (error) =>
        this.alertService.showCommonAlertMessage(
          'Error fetching merchant list',
          'error'
        ),
    });
  }

  previousState(): void {
    this.router.navigate(['/admin/merchant/payment-gateway']);
  }

  onMerchantSelect(event: any): void {
    const selectedWalletNo = event.value;
    const selectedMerchant = this.merchantList.find(
      (m) => m.value === selectedWalletNo
    );
    if (selectedMerchant) {
      const merchantName = selectedMerchant.label.split('|')[1].trim();
      this.selectedMerchantName = merchantName;
      this.pgwForm.patchValue({ merchantName });
      this.pgwForm.get('merchantName')?.markAsTouched();
      this.pgwForm.get('merchantName')?.markAsDirty();
    }
  }

  onMerchantCodeInput(event: any): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/\s/g, '').toUpperCase();
    this.pgwForm.get('merchantCode')?.setValue(input.value);
  }

  onFiledSourceChange(event: any): void {
    if (!event?.target?.files?.length) return;

    const file = event.target.files[0];
    const maxSize = 2 * 1024 * 1024; // 2MB in bytes

    if (file.size >= maxSize) {
      this.isImageUploaded = false;
      this.alertService.showCommonAlertMessage(
        'Image size exceeds maximum limit of 2MB. Please upload a smaller image.',
        'error'
      );
      const inputElement = document.getElementById('logo') as HTMLInputElement;
      if (inputElement) inputElement.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.image = e.target.result;
      this.isImageUploaded = true;
      this.isImageLoading = true;

      const formData = new FormData();
      formData.append('file', file);

      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          if (res.body.data) {
            this.pgwForm.patchValue({ logo: res.body.data });
            this.updatedImage = res.body.data;
            this.pgwForm.get('logo')?.markAsTouched();
            this.pgwForm.get('logo')?.markAsDirty();
            this.imageChanged = true;
          }
          this.isImageLoading = false;
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        },
        error: (err: any) => {
          this.isImageLoading = false;
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    };
    reader.readAsDataURL(file);
  }

  getImageUrl(path: string): string {
    if (!path) return '';
    return IMAGE_BASE_URL + path;
  }
}
