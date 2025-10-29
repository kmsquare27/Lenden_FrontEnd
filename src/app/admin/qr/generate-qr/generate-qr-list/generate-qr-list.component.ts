import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import * as saveAs from 'file-saver';
import JSZip from 'jszip';
import { AlertService } from 'src/app/shared/services/alert.service';
import { BulkUploadResponse, QrData } from '../../../merchant/merchant.model';
import { GenerateQrService } from '../generate-qr.service';

@Component({
  selector: 'app-generate-qr-list',
  templateUrl: './generate-qr.component.html',
  styleUrls: ['./generate-qr-list.component.scss'],
  providers: [ReactiveFormsModule],
})
export class GenerateQrListComponent implements OnInit {
  qrDataList: QrData[] = [];
  qrForm!: FormGroup;

  userTypes = [
    { label: 'Customer', value: 1 },
    { label: 'Merchant', value: 2 },
    { label: 'Agent', value: 3 },
    { label: 'Distributor', value: 4 },
    { label: 'DSO', value: 5 },
    { label: 'Self', value: 6 },
    { label: 'Admin', value: 7 },
    { label: 'Personal Retail A/C', value: 8 },
    { label: 'Unregistered User', value: -1 },
  ];

  constructor(
    private merchantService: GenerateQrService,
    private alertService: AlertService,
    private fb: FormBuilder
  ) {
    this.createForm();
  }

  ngOnInit() {
    // Other initialization code...
  }

  private createForm() {
    this.qrForm = this.fb.group({
      userIdentity: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]{11}$'), // Exactly 11 digits
        ],
      ],
    });
  }

  getUserTypeLabel(userTypeValue: number): string {
    const userType = this.userTypes.find((ut) => ut.value === userTypeValue);
    return userType ? userType.label : 'Unknown';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.qrForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  exportGenerateQRCode() {
    this.merchantService.exportGenerateQRCode().subscribe({
      next: (res: any) => {
        this.downloadFile(res);
        if (res.body.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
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

  downloadFile(res: any) {
    const fileName = 'User-Generate-QR-Code';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }

  onBulkUpload(event: any): void {
    const file = event.target.files[0]; // Get the selected file
    if (!file) return; // If no file is selected, return

    // Validate file type
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      this.alertService.showWarningMessage(
        'Please upload only Excel files (.xlsx or .xls)',
        'ERROR'
      );
      return;
    }

    // Create FormData object and append the file
    const formData = new FormData();
    formData.append('file', file);

    // Call the API with the FormData object
    this.merchantService.bulkUpload(formData).subscribe({
      next: async (response: BulkUploadResponse) => {
        if (response.responseCode === 'S100000') {
          this.qrDataList = response.data; // Store the data for the table

          // Clear the file input
          event.target.value = '';
        } else {
          this.alertService.showCommonAlertMessage(
            response.responseMessage,
            response.responseCode
          );
        }
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          'An error occurred while processing the file.',
          'ERROR'
        );
      },
    });
  }

  downloadQRCode(qrData: QrData): void {
    if (!qrData?.qrImageBase64) {
      return;
    }

    const base64Data = qrData.qrImageBase64.replace(
      /^data:image\/png;base64,/,
      ''
    ); // Remove prefix
    const byteCharacters = atob(base64Data); // Decode base64
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/png' });

    // Trigger download
    saveAs(blob, `qr_code_${qrData.wallet || 'unknown'}.png`);
  }

  // Function to download all QR codes as a ZIP file
  async downloadBulkQRCode(): Promise<void> {
    // Filter out entries with valid QR images
    const validQrDataList = this.qrDataList.filter(
      (qrData) => qrData?.qrImageBase64
    );

    if (validQrDataList.length === 0) {
      this.alertService.showWarningMessage(
        'No valid QR codes available to download.',
        'WARNING'
      );
      return;
    }

    const zip = new JSZip();

    // Add each valid QR code image to the ZIP file
    validQrDataList.forEach((qrData: QrData, index: number) => {
      const base64Data = qrData.qrImageBase64!.replace(
        /^data:image\/png;base64,/,
        ''
      );

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/png' });

      zip.file(`qr_code_${qrData.wallet}_${index + 1}.png`, blob);
    });

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'qr_codes.zip');
  }

  onSingleQRSubmit() {
    if (this.qrForm.valid) {
      const formData = this.qrForm.value;
      this.merchantService.singleQRCode(formData).subscribe({
        next: (res: any) => {
          if (res.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(
              res.responseMessage,
              res.responseCode
            );
          }

          const downloadPromises: Promise<void>[] = [];

          // Download qrImage if available
          if (res.data?.qrImage) {
            const base64Data = res.data.qrImage.replace(
              /^data:image\/png;base64,/,
              ''
            );
            downloadPromises.push(
              this.downloadBase64ImageAsync(
                base64Data,
                `qr_photocard_${formData.userIdentity}.png`
              )
            );
          }

          // Download qrImageBase64 if available
          if (res.data?.qrImageBase64) {
            const base64Data = res.data.qrImageBase64.replace(
              /^data:image\/png;base64,/,
              ''
            );
            downloadPromises.push(
              this.downloadBase64ImageAsync(
                base64Data,
                `qr_image_${formData.userIdentity}.png`
              )
            );
          }

          // Reset form after all downloads are complete
          Promise.all(downloadPromises).then(() => {
            this.resetForm();
          });
        },
      });
    } else {
      // Mark all fields as touched to trigger validation display
      Object.keys(this.qrForm.controls).forEach((key) => {
        const control = this.qrForm.get(key);
        control?.markAsTouched();
      });
    }
  }

  // Modified helper method to return a Promise
  private downloadBase64ImageAsync(
    base64Data: string,
    fileName: string
  ): Promise<void> {
    return new Promise((resolve) => {
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/png' });
      saveAs(blob, fileName);
      setTimeout(resolve, 100);
    });
  }
  resetForm() {
    this.qrForm.reset();
  }
  async downloadPaymentCards() {
    // Filter out entries with valid QR images
    const validQrDataList = this.qrDataList.filter((qrData) => qrData?.qrImage);

    if (validQrDataList.length === 0) {
      this.alertService.showWarningMessage(
        'No valid QR codes available to download.',
        'WARNING'
      );
      return;
    }

    const zip = new JSZip();

    // Add each valid QR code image to the ZIP file
    validQrDataList.forEach((qrData: QrData, index: number) => {
      const base64Data = qrData.qrImage.replace(/^data:image\/png;base64,/, '');
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/png' });

      zip.file(`qr_photocard_${qrData.wallet}_${index + 1}.png`, blob);
    });

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'qr_photocard.zip');
  }
  downloadPaymentCard(qrData: QrData) {
    if (!qrData?.qrImage) {
      return; // Exit if qrImage is null/undefined
    }
    const base64Data = qrData.qrImage.replace(/^data:image\/png;base64,/, '');
    const byteCharacters = atob(base64Data); // Decode base64
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/png' });

    // Trigger download
    saveAs(blob, `qr_code_${qrData.wallet || 'unknown'}.png`);
  }
}
