import { Component } from '@angular/core';
import { FormBuilder , FormGroup , Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantService } from '../../merchant.service';
import { IMerchantRegistered } from '../merchant-registered.model';
import { IMerchantRequest } from '../merchant-registered.model';
import { IMerchantBankAccount } from '../../merchant-request/merchant-request.model';
import * as saveAs from 'file-saver';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantRateCardService } from 'src/app/admin/merchant-rate-card/merchant-rate-card.service';
import { IMerchantRateCardFilter } from 'src/app/admin/merchant-rate-card/merchant-rate-card.model';
import { BankManagementService } from 'src/app/admin/bank-management/bank-management.service';
import { ILinkedBankFilter } from 'src/app/admin/bank-management/bank-management.models';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-merchant-registered-details',
  templateUrl: './merchant-registered-details.component.html',
  styleUrls: ['./merchant-registered-details.component.scss']
})
export class MerchantRegisteredDetailsComponent {
  base64Image: string = '';
  qrUrl: string = '';
  merchantDetails: IMerchantRegistered | any = null;
  merchantReqDetails: IMerchantRequest | any = null;
  statusForm: FormGroup | any;
  checkerMakerStatus = [
    { value: 0, name: 'Reinitiate' },
    { value: 1, name: 'Initiate' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];

  eKYCStatus = [
    { value: 1, name: 'Basic' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];
  occupations = [];
  salarySources = [];
  genders = [];
  approximateSalaries = [];
  currentImgPath: string = '';
  currentImgLabel: string = ''
  blob: any;
  userIdentity: any;
  rateCardList: any;
  userLinkedBankList: any[] = [];
  documents: any[] = [];
  merchantBankList: IMerchantBankAccount | any = null;

  serviceChannelList = [
    {value: 1, name: 'Physical'},
    {value: 2, name: 'Online'},
    {value: 3, name: 'Physical & Online'}
  ]

  constructor(
    private domSanitizer: DomSanitizer,
    private fb: FormBuilder,
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    protected commonService: CommonService,
    protected merchantService: MerchantService,
    private bankService: BankManagementService,
    private merchantRateCardService: MerchantRateCardService
  ) { }

  ngOnInit(): void {
    this.getMerchantBankList();
    this.getPersonalInfo();
    this.getRateCardList();
    this.getMerchantDetails();
    this.fetchDocuments();
	this.merchantQR();
    this.getMerchantReqDetails();
    this.statusForm = this.fb.group({
      status: ['', Validators.required],
      remarks: ['', Validators.required],
      userIdentity: ['', Validators.required],
      documentRequests: [[]],
    });
  }
  fetchDocuments() {
    const merchant_identity: any = this.activatedRoute.snapshot.params['userIdentity'];
    this.commonService.getDocuments(merchant_identity).subscribe({
      next: (res: any) => {
        this.documents = res.body.data;
        console.log('YO');
        console.log(this.documents);
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }
  
  getRateCardList() {
    const model = new IMerchantRateCardFilter(0, -1);
    this.merchantRateCardService.query(model)
      .subscribe({
        next: (res: any) => {
          this.rateCardList = [...res.body.data.data];
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  getPersonalInfo() {
    this.commonService.personalInfo()
      .subscribe({
        next: (res: any) => {
          console.log(res);
          const personalInfo = res.body.data;
          this.occupations = personalInfo.occupations;
          this.salarySources = personalInfo.salarySources;
          this.genders = personalInfo.genders;
          this.approximateSalaries = personalInfo.approximateSalary;
          if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });

  }
  
  getMerchantReqDetails() {
    const userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.merchantService.findMerchantRequest(userIdentity)
      .subscribe({
        next: (res: any) => {
          this.merchantReqDetails = res.body.data;
          console.log(this.merchantReqDetails);
          this.statusForm.patchValue({ userIdentity });
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });

  }

  getOccupation(val: any) {
    const arr = this.occupations as any[];
    return arr.find((el: any) => el.value === val)?.key || '';
  }
  getApproximateSalary(value: any) {
    const arr = this.approximateSalaries as any[];
    return arr.find((el: any) => el.value === value)?.key || '';
  }
  getSalarySource(value: any) {
    const arr = this.salarySources as any[];
    return arr.find((el: any) => el.value === value)?.key || '';
  }
  getGender(value: any) {
    const arr = this.genders as any[];
    return arr.find((el: any) => el.value === value)?.key || '';
  }

  getCheckerMakerStatus(value: any) {
    return this.checkerMakerStatus.find(el => el.value === value)?.name || '';
  }

  getEKYCStatus(value: any) {
    return this.eKYCStatus.find(el => el.value === value)?.name || '';
  }

  getRateCard(value: any) {    
    return this.rateCardList.find((el: any) => el.id === value)?.name || '';
  }

  getMerchantDetails() {
    this.userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.merchantService.findMerchantRegistered(this.userIdentity)
      .subscribe({
        next: (res: any) => {
          this.merchantDetails = res.body.data;
          console.log(this.merchantDetails);
          this.getLinkedBankList();
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });

  }

  getMerchantBankList() {
    const userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.merchantService.getMerchantBankAccountList(userIdentity)
      .subscribe({
        next: (res: any) => {
          console.log(res.body.data.data);
          this.merchantBankList = res.body.data.data;
          this.statusForm.patchValue({ userIdentity });
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });

  }

  getLinkedBankList() {
    const queryModel: ILinkedBankFilter = new ILinkedBankFilter(0, -1);
    queryModel.userIdentity = this.userIdentity;
    queryModel.userType = 2;
    this.bankService.getLinkedBankList(queryModel).subscribe({
      next: (res: any) => {
        console.log(res.data);
        this.userLinkedBankList = [...res.data.data]
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  getServiceChannel(data: any) {
    return this.serviceChannelList.find((el: any) => el.value === data)?.name;
  }

  openDocument(path: string): void {
    window.open(path);
  }

  exportFormPdf() {
    this.merchantService.generateFormPDF(this.userIdentity)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });
  }

  downloadFile(res: any) {
    const fileName = this.userIdentity + '-' + this.merchantDetails.fullNameEN;
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], fileName + '.pdf', { type: 'application/pdf' });
    saveAs(file);
  }

  sanitizeImageSource(source: string | undefined): SafeUrl {
    if (source) {
      return this.domSanitizer.bypassSecurityTrustUrl(source);
    }
    return 'default-image-url';
  }

  isImage(document: any): boolean {
    if(document === null) return true;
    let ext = '';
    for(let i = document.length - 1; i>=0; i--) {
      if(document[i] == '.') break;
      ext += document[i]; 
    }
    ext = ext.split("").reverse().join("");
    if(ext === 'jpeg' || ext === 'png' || ext === 'svg' || ext === 'jpg') return true;
    else return false;
  }

  viewDocument(document: any): void {
    if (document.path) {
      window.open(document.path, '_blank');
    }
  }

  removeTime(data: any) {
    return data.split(' ')[0];
  }

  merchantQR(){
    const merchantIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.merchantService.merchantQRDownload(merchantIdentity)
      .subscribe({
        next: (res: any) => {
          this.base64Image = 'data:image/png;base64,' + res.body.data.qr;        
          this.qrUrl = res.body.data.qrUrl;
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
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
  
    this.alertService.showSuccessMessage('QR URL copied to clipboard!', 'Success');
  }
}
