import {
  Component,
  ViewChild,
  ElementRef,
  ChangeDetectorRef,
} from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { FileService } from 'src/app/core/services/file.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { environment } from 'src/environments/environment';
import { EmoneyService } from '../../emoney/emoney.service';
import { MessageService } from 'primeng/api';
import { IDistributorRegisteredFilter } from '../distributor-registered.model';
import { DistributorRegistrationService } from '../distributor-registration.service';
import { PayoutService } from '../../payout/payout.service';
const { v4: uuidv4 } = require('uuid');
// First, define an interface for the branch structure
interface Branch {
  branchName: string;
  routingNumber: string | null;
}

@Component({
  selector: 'app-create-e-money-request',
  templateUrl: './create-payout-request.component.html',
  styleUrls: ['./create-payout-request.component.scss'],
})
export class CreatePayoutRequestComponent {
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
  bankList: { label: string; value: string }[] = [];
  branchList: Branch[] = [];
  bank: any;
  reqDetails: any;
  reqId: any;
  distributorPayoutForm: FormGroup | any;
  emoneyDetails: any;
  isEditMode = false;
  image: any;
  distributorList: any = [];
  maxDate: Date;
  isPurposeDisabled: boolean = true;
  purposeDefaultValue: string = 'default';
  disableSubmitButton: boolean = true;

  uploadedFiles: any[] = [];
  payloadDocuments: any[] = [];
  baseUrl = environment.baseUrl;

  purposeList = [
    // { label: 'Salary', value: 'Salary' },
    // { label: 'Supplier', value: 'Supplier' },
    // { label: 'Stipend', value: 'Stipend' },
    // { label: 'Donation', value: 'Donation' },
    // { label: 'Random', value: 'Random' },
    // { label: 'Mobile Recharge', value: 'Mobile Recharge' },
    { label: 'Others', value: 'Others' },
  ];

  bankInfo: string | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private fileService: FileService,
    private eMoneyService: EmoneyService,
    private distributorRegService: DistributorRegistrationService,
    private messageService: MessageService,
    private cd: ChangeDetectorRef
  ) {
    this.maxDate = new Date();
  }

  ngOnInit(): void {
    this.getRegisteredDistributorList();
    this.fetchBankList();
    this.initializeForm();
    // this.merchantIdentity = this.authService.getLoggedInuserInfo.merchantIdentity;
    this.reqId = this.activatedRoute.snapshot.params['id'] ?? null;
    if (this.reqId != null) {
      this.isEditMode = true;
      this.getDetails(this.reqId);
    }
  }

  onPayoutOtherBankToggle(): void {
    const isOtherBank =
      this.distributorPayoutForm.get('payoutOtherBank')?.value;
    if (!isOtherBank) {
      this.distributorPayoutForm.patchValue({
        bankName: '',
        branchName: '',
        routingNumber: '',
        accountName: '',
        accountNumber: '',
      });
    }

    // Trigger Angular change detection
    this.cd.detectChanges();
  }

  fetchBankList() {
    this.distributorRegService.getBankList().subscribe(
      (response: any) => {
        if (response.responseCode === 'S100000') {
          this.bankList = response.data.map((bankObj: any) => ({
            label: bankObj.bankName,
            value: bankObj.bankName,
          }));

          console.log('Bank list loaded:', this.bankList);
        } else {
          console.error('Error: Failed to fetch bank list');
        }
      },
      (error) => {
        console.error('Error fetching bank list:', error);
      }
    );
  }

  protected getRegisteredDistributorList() {
    const distributorQueryModel = new IDistributorRegisteredFilter(0, -1);
    this.distributorRegService
      .getDistributorList(distributorQueryModel)
      .subscribe({
        next: (res: any) => {
          if (res && res.data) {
            this.distributorList = res.data;
            this.distributorList = res.data.map((item: any) => ({
              ...item,
              displayName: `${item.walletNo} (${item.fullName})`, // Combine name and wallet number
            }));
            console.log('Distributor List:', this.distributorList);
          } else {
            console.error('Unexpected response structure:', res);
            this.distributorList = [];
          }
        },
        error: (err: any) => {
          console.error('Error fetching distributor list:', err);
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'An error occurred',
            err.error?.responseCode || 'Error'
          );
        },
      });
  }

  getDetails(id: any) {
    this.eMoneyService.find(id).subscribe({
      next: (res: any) => {
        this.emoneyDetails = res.body.data;
        this.distributorPayoutForm.patchValue(this.emoneyDetails);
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
    this.distributorPayoutForm = this.fb.group({
      id: [''],
      payoutOtherBank: [false],
      bankName: [''],
      // tobBankName: [''],
      branchName: [''],
      accountNumber: [''],
      accountName: [''],
      routingNumber: [''],
      fromAccountNumber: [''],
      withdrawalBranchName: [''],
      withdrawalDate: [new Date().toISOString().split('T')[0]],
      requestedChannel: ['WEB', Validators.required],
      transactionNumber: [uuidv4() as string],
      referenceNo: [''],
      amount: ['', Validators.required],
      remarks: [''],
      transactionCode: ['PAYOUT', Validators.required],
      featureCode: ['PAYOUT_DI', Validators.required],
      userIdentity: [''],
      status: [''],
      instituteCode: ['INST-001'],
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
      // purposeList: [[], Validators.required],
    });
    this.logInvalidFields(this.distributorPayoutForm);
  }

  setBankData(bank: any): void {
    if (bank) {
      console.log(bank);
      this.distributorPayoutForm.patchValue({
        bankName:
          bank.bankName +
          ' - ' +
          bank.bankBranchName +
          ' - ' +
          bank.bankAccountName +
          ' - ' +
          bank.bankAccountNo,
        branchName: bank.bankBranchName,
        routingNumber: bank.routingNumber,
        accountName: bank.bankAccountName,
        toAccountNumber: bank.bankAccountNo,
        // featureCode: bank.transactionFeatureCode, // Uncomment if needed and the key exists
        // instituteCode: bank.instituteCode, // Uncomment if needed and the key exists
      });
    } else {
      this.clearBankData();
    }
    this.logInvalidFields(this.distributorPayoutForm);
  }

  setDistributorName(userIdentity: any) {
    const distributorName = this.distributorList.find(
      (el: any) => el.walletNo == userIdentity
    );
    this.distributorPayoutForm.patchValue({
      distributorName: distributorName?.fullName || '',
      fromAccountNumber: distributorName?.walletNo || '',
      userIdentity: distributorName?.walletNo || '',
    });
  }

  onUserChange() {
    this.clearBankData();
    const selectedUserId =
      this.distributorPayoutForm.get('userIdentity')?.value;
    if (selectedUserId) {
      // Call your service to get bank info
      this.distributorRegService.getUserBank(selectedUserId).subscribe({
        next: (response: any) => {
          console.log('Received Bank response:', response);

          if (response?.data) {
            // Directly assign the data array
            if (
              response.data.bankInfo.bankName == null ||
              response.data.bankInfo.bankName == ''
            ) {
              this.alertService.showAlertMessage(
                'E000122R',
                'No bank info found'
              );
            } else {
              this.setBankData(response.data.bankInfo);
              console.log('Mapped branches for dropdown:', this.branchList);
            }
          }
        },
        error: (error) => {
          console.error('Error fetching branches:', error);
        },
      });
    }
  }

  clearBankData(): void {
    this.bankInfo = null;
    this.distributorPayoutForm.patchValue({
      bankName: '',
      branchName: '',
      routingNumber: '',
      accountName: '',
      toAccountNumber: '',
      withdrawalBranchName: '',
    });
  }

  onBankNameChange() {
    const bank = this.distributorPayoutForm.get('bankName')?.value;
    console.log('Selected bank:', bank);

    if (bank) {
      this.distributorRegService.getBranches(bank).subscribe(
        (response: any) => {
          console.log('Received branches response:', response);

          if (response?.data) {
            // Directly assign the data array
            this.branchList = response.data;
            console.log('Mapped branches for dropdown:', this.branchList);
          }
        },
        (error) => {
          console.error('Error fetching branches:', error);
        }
      );
    }
  }

  onBranchChange(event: any) {
    if (event.value) {
      const selectedBranch = event.value;
      this.distributorPayoutForm.patchValue({
        withdrawalBranchName: selectedBranch.branchName,
        routingNumber: selectedBranch.routingNumber,
      });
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
    this.logInvalidFields(this.distributorPayoutForm);
    if (this.distributorPayoutForm.valid) {
      if (this.isEditMode) {
        this.eMoneyService
          .updateRequest(this.distributorPayoutForm.value)
          .subscribe(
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
        this.distributorPayoutForm.patchValue({
          uploadedDocumentList: this.payloadDocuments,
        });
        this.eMoneyService
          .createDistributorPayoutRequest(this.distributorPayoutForm.value)
          .subscribe(
            (res) => {
              if (res.responseCode.startsWith('S')) {
                this.router.navigate([
                  '/admin/distributor',
                  'payout',
                  'all-request-list',
                ]);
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

  checkSubmit() {
    if (this.distributorPayoutForm.valid) {
      console.log('Form is valid and ready to submit');
    } else {
      console.log('Check log Form is invalid');
      this.logInvalidFields(this.distributorPayoutForm);
    }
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
