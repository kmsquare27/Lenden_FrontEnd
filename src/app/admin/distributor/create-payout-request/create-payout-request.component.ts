import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { combineLatest, Observable, Subject } from 'rxjs';
import {
  distinctUntilChanged,
  filter,
  map,
  startWith,
  takeUntil,
} from 'rxjs/operators';
import { FileService } from 'src/app/core/services/file.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { environment } from 'src/environments/environment';
import { EmoneyService } from '../../emoney/emoney.service';
import { IDistributorRegisteredFilter } from '../distributor-registered.model';
import { DistributorRegistrationService } from '../distributor-registration.service';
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
export class CreatePayoutRequestComponent implements OnDestroy {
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
  distributorPayoutForm: FormGroup | any;
  image: any;
  distributorList: any = [];
  maxDate: Date;

  uploadedFiles: any[] = [];
  payloadDocuments: any[] = [];
  baseUrl = environment.baseUrl;

  bankInfo: string | null = null;
  userBanklist: any = null;
  isLoading = false;
  prevPayoutOtherBank = false;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private alertService: AlertService,
    private fileService: FileService,
    private eMoneyService: EmoneyService,
    private distributorRegService: DistributorRegistrationService,
    private cd: ChangeDetectorRef
  ) {
    this.maxDate = new Date();
  }

  ngOnInit(): void {
    this.getRegisteredDistributorList();
    this.initializeForm();
    this.setupReactiveEffects();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onPayoutOtherBankToggle(): void {
    const isOtherBank =
      this.distributorPayoutForm.get('payoutOtherBank')?.value;
    this.updateOtherBankValidators(isOtherBank);
    // Trigger Angular change detection
    this.cd.detectChanges();
  }

  // Setup reactive effects for form value changes
  private setupReactiveEffects(): void {
    // Watch payoutOtherBank
    this.distributorPayoutForm
      .get('payoutOtherBank')
      ?.valueChanges.pipe(distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((payoutOtherBank: boolean) => {
        // Effect: When toggling from false -> true, clear bank fields
        if (payoutOtherBank && !this.prevPayoutOtherBank) {
          this.distributorPayoutForm.patchValue(
            {
              bankName: '',
              branchName: '',
              withdrawalBranchName: '',
              routingNumber: '',
              accountNumber: '',
              accountName: '',
            },
            { emitEvent: false }
          );
          this.branchList = [];
        }
        // Effect: When payoutOtherBank is false and user has bank info, populate it
        else if (!payoutOtherBank && this.userBanklist?.bankInfo) {
          const info = this.userBanklist.bankInfo;
          this.distributorPayoutForm.patchValue(
            {
              bankName: info.bankName || '',
              branchName: info.bankBranchName || '',
              withdrawalBranchName: info.bankBranchName || '',
              routingNumber: info.routingNumber || '',
              accountNumber: info.bankAccountNo || '',
              accountName: info.bankAccountName || '',
            },
            { emitEvent: false }
          );
        }

        // Fetch bank list only when payoutOtherBank is true
        if (payoutOtherBank && this.bankList.length === 0) {
          this.fetchBankList();
        }

        this.prevPayoutOtherBank = payoutOtherBank;
      });

    // Watch bankName changes when payoutOtherBank is true
    const payoutOtherBank$: Observable<boolean> = this.distributorPayoutForm
      .get('payoutOtherBank')
      ?.valueChanges.pipe(
        startWith(
          this.distributorPayoutForm.get('payoutOtherBank')?.value ?? false
        ),
        map((val) => val ?? false)
      )!;

    const bankName$: Observable<string> = this.distributorPayoutForm
      .get('bankName')
      ?.valueChanges.pipe(
        startWith(this.distributorPayoutForm.get('bankName')?.value ?? ''),
        map((val) => val ?? '')
      )!;

    combineLatest([payoutOtherBank$, bankName$])
      .pipe(
        filter((values) => values[0] === true),
        map((values) => values[1]),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe((selectedBankName: string) => {
        // Effect: When bank changes, clear branch and routing
        if (selectedBankName) {
          this.distributorPayoutForm.patchValue(
            {
              branchName: '',
              withdrawalBranchName: '',
              routingNumber: '',
            },
            { emitEvent: false }
          );
          this.fetchBranchList(selectedBankName);
        } else {
          this.branchList = [];
        }
      });

    // Watch branchName to compute routingNumber
    const withdrawalBranchName$: Observable<string> = this.distributorPayoutForm
      .get('withdrawalBranchName')
      ?.valueChanges.pipe(
        startWith(
          this.distributorPayoutForm.get('withdrawalBranchName')?.value ?? ''
        ),
        map((val) => val ?? '')
      )!;

    combineLatest([payoutOtherBank$, withdrawalBranchName$])
      .pipe(
        filter((values) => values[0] === true),
        map((values) => values[1]),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe((selectedBranchName: string) => {
        if (selectedBranchName && this.branchList.length > 0) {
          const branch = this.branchList.find(
            (b: Branch) => b.branchName === selectedBranchName
          );
          if (branch?.routingNumber) {
            this.distributorPayoutForm.patchValue(
              {
                routingNumber: branch.routingNumber,
              },
              { emitEvent: false }
            );
          }
        }
      });
  }

  fetchBankList() {
    // Only fetch if bankList is empty
    if (this.bankList.length > 0) {
      return;
    }
    this.distributorRegService.getBankList().subscribe(
      (response: any) => {
        if (response.responseCode === 'S100000') {
          this.bankList = response.data.map((bankObj: any) => ({
            label: bankObj.bankName,
            value: bankObj.bankName,
          }));
        } else {
        }
      },
      (error) => {
        this.alertService.showErrorMessage(error);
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
          } else {
            this.distributorList = [];
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'An error occurred',
            err.error?.responseCode || 'Error'
          );
        },
      });
  }

  initializeForm() {
    this.distributorPayoutForm = this.fb.group({
      id: [''],
      payoutOtherBank: [false],
      bankName: [''],
      branchName: [''],
      withdrawalBranchName: [''],
      routingNumber: [''],
      accountNumber: [''],
      accountName: [''],
      fromAccountNumber: [''],
      withdrawalDate: [null, Validators.required],
      requestedChannel: ['WEB', Validators.required],
      transactionNumber: [uuidv4() as string],
      referenceNo: [''],
      amount: ['', [Validators.required, Validators.min(1)]],
      remarks: [''],
      transactionCode: ['PAYOUT', Validators.required],
      featureCode: ['PAYOUT_DI', Validators.required],
      userIdentity: ['', Validators.required],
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
    });
    this.updateOtherBankValidators(false);
  }

  private updateOtherBankValidators(isOtherBank: boolean): void {
    const bankNameControl = this.distributorPayoutForm.get('bankName');
    const branchControl = this.distributorPayoutForm.get(
      'withdrawalBranchName'
    );
    const routingControl = this.distributorPayoutForm.get('routingNumber');
    const accountNameControl = this.distributorPayoutForm.get('accountName');
    const accountNumberControl =
      this.distributorPayoutForm.get('accountNumber');

    const controls = [
      bankNameControl,
      branchControl,
      routingControl,
      accountNameControl,
      accountNumberControl,
    ];

    controls.forEach((control) => {
      if (!control) {
        return;
      }
      if (isOtherBank) {
        if (control === accountNumberControl) {
          control.setValidators([Validators.required]);
        } else {
          control.setValidators([Validators.required]);
        }
      } else {
        control.clearValidators();
      }
      control.updateValueAndValidity({ emitEvent: false });
    });
  }

  setBankData(bank: any): void {
    if (bank) {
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
        accountNumber: bank.bankAccountNo,
        // featureCode: bank.transactionFeatureCode, // Uncomment if needed and the key exists
        // instituteCode: bank.instituteCode, // Uncomment if needed and the key exists
      });
    } else {
      this.clearBankData();
    }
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
    const payoutOtherBank =
      this.distributorPayoutForm.get('payoutOtherBank')?.value;

    // Clear bank data appropriately based on payoutOtherBank status
    if (payoutOtherBank) {
      // If payout to other bank is selected, clear all bank fields and keep them empty
      this.distributorPayoutForm.patchValue(
        {
          bankName: '',
          branchName: '',
          withdrawalBranchName: '',
          routingNumber: '',
          accountNumber: '',
          accountName: '',
        },
        { emitEvent: false }
      );
      this.branchList = [];
    } else {
      // Clear for fresh population
      this.clearBankData();
    }

    const selectedUserId =
      this.distributorPayoutForm.get('userIdentity')?.value;
    if (selectedUserId) {
      // Fetch user bank info
      this.distributorRegService.getUserBank(selectedUserId).subscribe({
        next: (response: any) => {
          if (response?.data) {
            this.userBanklist = response.data;
            const bankInfo = response.data.bankInfo;

            // Only auto-populate if payoutOtherBank is false
            if (!payoutOtherBank && bankInfo?.bankName) {
              this.distributorPayoutForm.patchValue(
                {
                  bankName: bankInfo.bankName || '',
                  branchName: bankInfo.bankBranchName || '',
                  withdrawalBranchName: bankInfo.bankBranchName || '',
                  routingNumber: bankInfo.routingNumber || '',
                  accountNumber: bankInfo.bankAccountNo || '',
                  accountName: bankInfo.bankAccountName || '',
                },
                { emitEvent: false }
              );
            } else if (!payoutOtherBank && !bankInfo?.bankName) {
              this.alertService.showAlertMessage(
                'E000122R',
                'No bank info found'
              );
            }
            // If payoutOtherBank is true, we don't show any message or populate anything
          }
        },
        error: (error) => {
          this.alertService.showErrorMessage(error);
        },
      });
    }
  }

  clearBankData(): void {
    this.bankInfo = null;
    this.branchList = [];
    this.distributorPayoutForm.patchValue(
      {
        bankName: '',
        branchName: '',
        routingNumber: '',
        accountName: '',
        accountNumber: '',
        withdrawalBranchName: '',
      },
      { emitEvent: false }
    );
  }

  onBankNameChange() {
    // This is handled by reactive effects now, but keeping for template compatibility
    const bank = this.distributorPayoutForm.get('bankName')?.value;
    if (bank) {
      this.fetchBranchList(bank);
    }
  }

  private fetchBranchList(bankName: string) {
    if (!bankName) {
      this.branchList = [];
      return;
    }
    this.distributorRegService.getBranches(bankName).subscribe(
      (response: any) => {
        if (response?.data) {
          this.branchList = response.data;
        } else {
          this.branchList = [];
        }
      },
      (error) => {
        this.alertService.showErrorMessage(error);
        this.branchList = [];
      }
    );
  }

  onBranchChange(event: any) {
    if (event?.value) {
      const selectedBranch = this.branchList.find(
        (branch) => branch.branchName === event.value
      );
      this.distributorPayoutForm.patchValue({
        withdrawalBranchName: event.value,
        routingNumber: selectedBranch?.routingNumber || '',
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
    this.distributorPayoutForm.markAllAsTouched();
    if (this.distributorPayoutForm.valid) {
      const formData = this.distributorPayoutForm.value;
      const isOtherBank = formData.payoutOtherBank;
      const bankName = formData.bankName;
      const branchName = formData.withdrawalBranchName || formData.branchName;

      // Validation: If payoutOtherBank is true, bankName and branchName must be provided
      if (isOtherBank && (!bankName || !branchName)) {
        this.alertService.showWarningMessage(
          "If you don't have personal bank info, please use payout with another bank."
        );
        return;
      }

      // Validation: If payoutOtherBank is false, bankName must exist
      if (!isOtherBank && !bankName) {
        this.alertService.showWarningMessage(
          "If you don't have personal bank info, please use payout with another bank."
        );
        return;
      }

      // Format bankName for submission when payoutOtherBank is true
      let formattedData = { ...formData };
      if (isOtherBank && bankName && branchName) {
        formattedData.bankName =
          bankName +
          ' - ' +
          branchName +
          ' - ' +
          (formData.accountName || '') +
          ' - ' +
          (formData.accountNumber || '');
      }

      formattedData.uploadedDocumentList = this.payloadDocuments;
      this.isLoading = true;

      this.eMoneyService
        .createDistributorPayoutRequest(formattedData)
        .subscribe(
          (res) => {
            this.isLoading = false;
            if (res.responseCode.startsWith('S')) {
              // Reset form to defaults
              this.distributorPayoutForm.reset();
              this.initializeForm();
              this.alertService.showSuccessMessage(res.responseMessage);
              this.router.navigate([
                '/admin/distributor',
                'payout',
                'all-request-list',
              ]);
            } else {
              this.alertService.showAlertMessage(
                res.responseMessage,
                res.responseCode
              );
            }
          },
          (err) => {
            this.isLoading = false;
            this.alertService.showAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          }
        );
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
}
