import { Component, ViewChild, ElementRef } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { FileService } from 'src/app/core/services/file.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { EmoneyService } from '../emoney.service';
import { MerchantService } from '../../merchant/merchant.service';
import { IMerchantRegisteredFilter } from '../../merchant/merchant-registered/merchant-registered.model';
import { FileUpload } from 'primeng/fileupload';
import { MessageService } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { ChargeService } from '../../charges-fees/charge.service';
const { v4: uuidv4 } = require('uuid');
import { Observable } from 'rxjs';

interface UploadEvent {
  originalEvent: Event;
  files: File[];
}

@Component({
  selector: 'app-emoney-form',
  templateUrl: './emoney-form.component.html',
  styleUrls: ['./emoney-form.component.scss'],
})
export class EmoneyFormComponent {
  @ViewChild('fileInput') fileInput: ElementRef | undefined;
  ngAfterViewInit() {
    if (this.fileInput) {
      this.fileInput.nativeElement.addEventListener('click', () => {
        if (this.fileInput) this.fileInput.nativeElement.value = '';
      });
    }
  }
  eventFiles: any[] = [];
  num = 0;
  uploaded: any;
  documentRequests: any[] = [];
  banklist: any = [];
  bank: any;
  reqDetails: any;
  reqId: any;
  emoneyForm: FormGroup | any;
  merchantIdentity: any;
  emoneyDetails: any;
  isEditMode = false;
  image: any;
  merchantList: any = [];
  maxDate: Date;
  isPurposeDisabled: boolean = true;
  purposeDefaultValue: string = 'default';
  disableSubmitButton: boolean = true;

  uploadedFiles: any[] = [];
  payloadDocuments: any[] = [];
  baseUrl = environment.baseUrl;

  purposeList = [
    { label: 'Salary', value: 'Salary' },
    { label: 'Supplier', value: 'Supplier' },
    { label: 'Stipend', value: 'Stipend' },
    { label: 'Donation', value: 'Donation' },
    { label: 'Random', value: 'Random' },
    { label: 'Mobile Recharge', value: 'Mobile Recharge' },
    { label: 'Others', value: 'Others' },
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private fileService: FileService,
    private emoneyService: EmoneyService,
    private merchantService: MerchantService,
    private messageService: MessageService,
    private chargeService: ChargeService
  ) {
    this.maxDate = new Date();
  }

  ngOnInit(): void {
    this.getRegisteredMerchantList();
    this.fetchBankList();
    this.initializeForm();
    // this.merchantIdentity = this.authService.getLoggedInuserInfo.merchantIdentity;
    this.reqId = this.activatedRoute.snapshot.params['id'] ?? null;
    if (this.reqId != null) {
      this.isEditMode = true;
      this.getDetails(this.reqId);
    }
  }

  fetchBankList() {
    this.emoneyService.bankList1().subscribe((res: any) => {
      const data = res.body.data;
      this.banklist = data.map((item: any) => ({
        ...item,
        displayName: `${item.bankName} (${item.accountNumber})`,
      }));
    });
  }

  protected getRegisteredMerchantList() {
    const merchantQueryModel = new IMerchantRegisteredFilter(0, -1);
    this.merchantService.merchantRegQuery(merchantQueryModel).subscribe({
      next: (res: any) => {
        this.merchantList = res.data.data.map((merchant: any) => ({
          ...merchant,
          displayLabel: `${merchant.phoneNumber} (${merchant.fullName})`,
        }));
        console.log(this.merchantList);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getDetails(id: any) {
    this.emoneyService.find(id).subscribe({
      next: (res: any) => {
        this.emoneyDetails = res.body.data;
        this.emoneyForm.patchValue(this.emoneyDetails);
        this.purposeDefaultValue = this.emoneyDetails.purposeList;
      },
      error: (err: any) => {
        this.alertService.showAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  initializeForm() {
    this.emoneyForm = this.fb.group({
      id: [''],
      bankName: ['', Validators.required],
      branchName: ['', Validators.required],
      toAccountNumber: ['', Validators.required],
      accountName: ['', Validators.required],
      routingNumber: ['', Validators.required],
      fromAccountNumber: [''],
      depositBranchName: [''],
      depositeDate: [
        new Date().toISOString().split('T')[0],
        Validators.required,
      ],
      requestedChannel: ['WEB', Validators.required],
      transactionNumber: [uuidv4() as string],
      referenceNo: [''],
      amount: ['', Validators.required],
      remarks: [''],
      uploadedDocumentList: [],
      transactionCode: ['E_MONEY', Validators.required],
      featureCode: ['', Validators.required],
      userIdentity: ['', Validators.required],
      merchantName: ['', Validators.required],
      status: [''],
      instituteCode: ['', Validators.required],
      isEditable: [''],
      requestId: [''],
      isDeleted: [''],
      approvedBy: [''],
      approvedDate: [''],
      tnxRefNo: [''],
      makerComments: [''],
      checkerComments: [''],
      fromBankName: [''],
      portalIdentity: [''],
      purposeList: [[], Validators.required],
    });
  }

  setBankData(bank: any) {
    this.emoneyForm.patchValue({
      bankName:
        bank.bankName +
        ' - ' +
        bank.branchName +
        ' - ' +
        bank.accountName +
        ' - ' +
        bank.accountNumber,
      branchName: bank.branchName,
      routingNumber: bank.routingNumber,
      accountName: bank.accountName,
      toAccountNumber: bank.accountNumber,
      // featureCode: bank.transactionFeatureCode,
      instituteCode: bank.instituteCode,
    });
  }

  setMerchantName(selectedPhoneNumber: string) {
    const selectedMerchant = this.merchantList.find(
      (merchant: any) => merchant.phoneNumber === selectedPhoneNumber
    );
    if (selectedMerchant) {
      this.emoneyForm.patchValue({
        merchantName: selectedMerchant.fullName,
      });
    }
  }

  featureCodeOnBankNameChange(bank: any) {
    const bankId = bank.id;
    const userType = 2;
    console.log('Selected bank:', bankId);
    if (bankId) {
      this.chargeService
        .getFeatureCodeByBankId(userType, bankId, 'IN')
        .subscribe(
          (response: any) => {
            console.log('Received response:', response);

            if (response?.data) {
              // Directly assign the data array
              this.emoneyForm.patchValue({
                featureCode: response.data.featureCode,
              });
              console.log('Feature Code:', response.data);
            }
          },
          (error) => {
            console.error('Error fetching branches:', error);
          }
        );
    }
  }

  onFiledSourceChange(event: any) {
    let flag = true;
    for (let value of this.uploadedFiles) {
      if (value.type === event.target.files[0].name) {
        flag = false;
        break;
      }
    }
    if (flag && event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.image = e.target.result;
        // this.isImageUploaded = true;
      };
      reader.readAsDataURL(file);

      this.image = file;
      const formData = new FormData();
      formData.append('file', this.image);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.uploadedFiles.push({
            type: file.name,
            image: this.image,
          });
          this.payloadDocuments.push({
            path: res.body.data,
            type: file.name,
          });
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
      event.target.value = '';
    }
  }

  submit() {
    this.logInvalidFields(this.emoneyForm);
    if (this.emoneyForm.valid) {
      if (this.isEditMode) {
        this.emoneyService.updateRequest(this.emoneyForm.value).subscribe(
          (res) => {
            if (res?.responseCode.startsWith('S')) {
              this.router.navigate(['/admin', 'emoney']);
              this.alertService.showSuccessMessage(
                res.responseMessage,
                res.responseCode
              );
            } else {
              this.router.navigate(['/admin', 'emoney']);
              this.alertService.showAlertMessage(
                res?.responseMessage,
                res.responseCode
              );
            }
          },
          (err) => {
            this.alertService.showAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          }
        );
      } else {
        this.emoneyForm.patchValue({
          uploadedDocumentList: this.payloadDocuments,
        });
        this.emoneyService.createRequest(this.emoneyForm.value).subscribe(
          (res) => {
            if (res.responseCode.startsWith('S')) {
              this.router.navigate(['/admin', 'emoney']);
              this.alertService.showSuccessMessage(res.responseMessage);
            } else {
              this.alertService.showAlertMessage(
                res.responseMessage,
                res.responseCode
              );
            }
          },
          (err) => {
            this.alertService.showAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          }
        );
      }
    }
  }

  isImage(document: any): boolean {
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

  downloadFile(index: any): void {
    if (this.payloadDocuments[index].path) {
      window.open(
        (this.baseUrl =
          environment.baseUrl + this.payloadDocuments[index].path),
        '_blank'
      );
    }
  }

  triggerFileInput() {
    document.getElementById('billerCategoryIcon')?.click();
  }

  cancelDocument() {
    this.uploadedFiles = [];
    this.payloadDocuments = [];
  }

  cancelThisDocument(index: any) {
    this.uploadedFiles.splice(index, 1);
    this.payloadDocuments.splice(index, 1);
  }
  logInvalidFields(form: any): void {
    Object.keys(form.controls).forEach((controlName) => {
      const control = form.get(controlName);
      if (control?.invalid) {
        console.log(
          'Field' + controlName + 'is invalid. Errors:',
          control.errors
        );
      }
    });
  }
}
