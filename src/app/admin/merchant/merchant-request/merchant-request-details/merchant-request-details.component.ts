import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantService } from '../../merchant.service';
import {
  IMerchantRequest,
  IMerchantBankAccount,
} from '../merchant-request.model';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
    selector: 'app-merchant-request-details',
    templateUrl: './merchant-request-details.component.html',
    styleUrls: ['./merchant-request-details.component.scss'],
    standalone: false
})
export class MerchantRequestDetailsComponent {
  base64Image: string = '';
  qrUrl: string = '';

  statusForm: FormGroup | any;
  merchantReqDetails: IMerchantRequest | any = null;
  merchantBankList: IMerchantBankAccount | any = null;
  accountStatus = [
    { value: 1, name: 'Active' },
    { value: 2, name: 'Password Need To Reset' },
    { value: 3, name: 'Account Restricted' },
    { value: 4, name: 'Account Temporary Blocked' },
    { value: 5, name: 'Account Inactive' },
    { value: 6, name: 'Password Expired' },
    { value: 7, name: 'Basic Customer' },
    { value: 8, name: 'Unauthorized Customer' },
    { value: 9, name: 'Customer Pin Not Set' },
    { value: 10, name: 'Unauthorized Customer Force Password Change' },
    { value: 11, name: 'Device Binding Needed' },
    { value: 12, name: 'Customer Pin Reset' },
  ];

  eKYCStatus = [
    { value: 1, name: 'Basic' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];

  checkerMakerStatus = [
    { value: 0, name: 'Reinitiate' },
    { value: 1, name: 'Initiate' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];

  currentStatus = [
    { name: 'Approve', value: 1 },
    { name: 'Reject', value: 0 },
  ];
  currentImgPath: string = '';
  currentImgLabel: string = '';
  occupations = [];
  salarySources = [];
  genders = [];
  approximateSalaries = [];

  serviceChannelList = [
    { value: 1, name: 'Physical' },
    { value: 2, name: 'Online' },
    { value: 3, name: 'Physical & Online' },
  ];

  constructor(
    private domSanitizer: DomSanitizer,
    private fb: FormBuilder,
    private router: Router,
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    protected commonService: CommonService,
    protected merchantService: MerchantService
  ) {}

  ngOnInit(): void {
    this.getMerchantBankList();
    this.getPersonalInfo();
    this.getMerchantReqDetails();
    this.merchantQR();
    this.statusForm = this.fb.group({
      status: ['', Validators.required],
      remarks: ['', Validators.required],
      userIdentity: ['', Validators.required],
      documentRequests: [[]],
    });
  }

  getPersonalInfo() {
    this.commonService.personalInfo().subscribe({
      next: (res: any) => {
        const personalInfo = res.body.data;
        this.occupations = personalInfo.occupations;
        this.salarySources = personalInfo.salarySources;
        this.genders = personalInfo.genders;
        this.approximateSalaries = personalInfo.approximateSalary;
        if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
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

  getOccupation(val: any) {
    const arr = this.occupations as any[];
    return arr.find((el: any) => el.value === val)?.key;
  }
  getApproximateSalary(value: any) {
    const arr = this.approximateSalaries as any[];
    return arr.find((el: any) => el.value === value)?.key;
  }
  getSalarySource(value: any) {
    const arr = this.salarySources as any[];
    return arr.find((el: any) => el.value === value)?.key;
  }
  getGender(value: any) {
    const arr = this.genders as any[];
    return arr.find((el: any) => el.value === value)?.key || '';
  }

  getAccountStatus(value: any) {
    return this.accountStatus.find((el) => el.value === value)?.name;
  }
  getCheckerMakerStatus(value: any) {
    return this.checkerMakerStatus.find((el) => el.value === value)?.name;
  }

  updateImgPath(value: any, label: string) {
    this.currentImgLabel = label;
    this.currentImgPath = value;
  }

  getMerchantReqDetails() {
    const userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.merchantService.findMerchantRequest(userIdentity).subscribe({
      next: (res: any) => {
        this.merchantReqDetails = res.body.data;

        this.statusForm.patchValue({ userIdentity });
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

  getMerchantBankList() {
    const userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.merchantService.getMerchantBankAccountList(userIdentity).subscribe({
      next: (res: any) => {
        this.merchantBankList = res.body.data.data;
        this.statusForm.patchValue({ userIdentity });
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

  getServiceChannel(data: any) {
    return this.serviceChannelList.find((el: any) => el.value === data)?.name;
  }

  updateStatus() {
    if (this.merchantReqDetails.checkerMakerStatus === 1) {
      this.statusForm.patchValue({
        documentRequest: this.merchantReqDetails.documents || [],
      });
      if (this.statusForm.valid) {
        this.merchantService
          .makeMerchantRequestStatus(this.statusForm.value)
          .subscribe({
            next: (res: any) => {
              this.router.navigate(['/admin/merchant/requests']);
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
            },
            error: (err) => {
              this.alertService.showCommonAlertMessage(
                err.error.responseMessage,
                err.error.responseCode
              );
            },
          });
      }
    } else {
      if (this.statusForm.valid) {
        this.merchantService
          .checkMerchantRequestStatus(this.statusForm.value)
          .subscribe({
            next: (res: any) => {
              this.router.navigate(['/admin/merchant/requests']);
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
            },
            error: (err) => {
              this.alertService.showCommonAlertMessage(
                err.error.responseMessage,
                err.error.responseCode
              );
            },
          });
      }
    }
  }

  sanitizeImageSource(source: string | undefined): SafeUrl {
    if (source) {
      return this.domSanitizer.bypassSecurityTrustUrl(source);
    }
    return 'default-image-url';
  }

  isImage(document: any): boolean {
    if (document === null) return true;
    let ext = '';
    for (let i = document.length - 1; i >= 0; i--) {
      if (document[i] == '.') break;
      ext += document[i];
    }
    ext = ext.split('').reverse().join('');
    if (ext === 'jpeg' || ext === 'png' || ext === 'svg' || ext === 'jpg')
      return true;
    else return false;
  }

  downloadFile(document: any): void {
    if (document.path) {
      window.open(document.path, '_blank');
    }
  }

  removeTime(data: any) {
    return data.split(' ')[0];
    const userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
  }

  merchantQR() {
    const merchantIdentity =
      this.activatedRoute.snapshot.params['userIdentity'];
    this.merchantService.merchantQRDownload(merchantIdentity).subscribe({
      next: (res: any) => {
        this.base64Image = 'data:image/png;base64,' + res.body.data.qr;
        this.qrUrl = res.body.data.qrUrl;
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

  downloadQR() {
    const link = document.createElement('a');
    link.href = this.base64Image;
    link.download = 'qr_code.png';
    link.click();
  }

  copyQrUrl() {
    if (!this.qrUrl || this.qrUrl.trim() === '') {
      this.alertService.showErrorMessage('QR URL is not available.', 'Error');
      return;
    }

    const el = document.createElement('textarea');
    el.value = this.qrUrl;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);

    this.alertService.showSuccessMessage(
      'QR URL copied to clipboard!',
      'Success'
    );
  }
}
