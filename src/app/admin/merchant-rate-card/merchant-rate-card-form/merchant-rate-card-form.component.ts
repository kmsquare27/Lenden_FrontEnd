import { TempRequestService } from './../../../core/services/temp-request.service';
import { Component } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators,
  FormControl,
  FormArray,
  AbstractControl,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantRateCardService } from '../merchant-rate-card.service';
import { catchError, forkJoin, of } from 'rxjs';
import { CbsReportService } from '../../cbs-report/cbs-report.service';

@Component({
    selector: 'app-merchant-rate-card-form',
    templateUrl: './merchant-rate-card-form.component.html',
    styleUrls: ['./merchant-rate-card-form.component.scss'],
    standalone: false
})
export class MerchantRateCardFormComponent {
  formArray: FormArray | any = new FormArray([]);
  rateCardForm: FormGroup | any;
  rateCardDetails: any;
  isSaving = false;
  isEditMode = false;
  sampleJson: any =
    '[\n{\n"accountType": "GL",\n"account": "18",\n"transactionType": "C",\n"equation": "T*0+A*0+C*0+V*1"\n},\n{\n"accountType": "GL",\n"account": "17",\n"transactionType": "C",\n"equation": "T*0+A*0+C*1+V*0"\n},\n{\n"accountType": "GL",\n"account": "26",\n"transactionType": "C",\n"equation": "T*0+A*1+C*0+V*0"\n},\n{\n"accountType": "GL",\n"account": "15",\n"transactionType": "D",\n"equation": "T*1+A*0+C*0+V*0"\n}\n]';
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  items: FormArray | any;

  glAccountList: any;
  selectedAccount: any;
  rateCardJson: any;
  accountFieldValidation: boolean = false;

  accountTypeList = [
    { id: 'GL', value: 'GL' },
    { id: 'ACC', value: 'Account' },
  ];
  transactionTypeList = [
    { id: 'D', value: 'Debit' },
    { id: 'C', value: 'Credit' },
  ];

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private merchantRateCardService: MerchantRateCardService,
    private tempRequestService: TempRequestService,
    private cbsReportService: CbsReportService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute.snapshot.params['id'] || null;
    this.getDropDowns();
    if (id !== null) {
      this.getDetails(id);
      this.isEditMode = true;
    }
    this.init();
    if (
      !this.isEditMode &&
      this.rateCardForm.get('dynamicRateCardFields').length === 0
    ) {
      this.addItem();
    }
  }

  private getDropDowns() {
    forkJoin({
      glAccount: this.cbsReportService
        .getAllGlAccounts()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.glAccountList = [...res.glAccount.data];
    });
  }

  onGlAccountChange(event: any) {
    this.addValidation();
    const selectedAccountId = this.rateCardForm.get('account').value;
    this.selectedAccount = this.glAccountList.find(
      (account: { id: any }) => account.id === selectedAccountId
    );
  }

  init() {
    this.rateCardForm = this.fb.group({
      id: [''],
      name: ['', Validators.required],
      rateInPercentage: [
        '',
        [Validators.required, Validators.min(0.0), Validators.max(100.0)],
      ],
      rateCardJson: [''],
      active: [true, Validators.required],
      dynamicRateCardFields: new FormArray([]),
    });
  }

  getDetails(id: any): void {
    this.merchantRateCardService.find(id).subscribe({
      next: (res: any) => {
        this.rateCardDetails = res.body.data;
        this.rateCardJson = JSON.parse(this.rateCardDetails?.rateCardJson);
        this.updateForm(this.rateCardDetails);
        if (this.rateCardJson.length > 0) {
          this.items = this.rateCardForm.get(
            'dynamicRateCardFields'
          ) as FormArray;

          this.rateCardJson.forEach((field: any) => {
            this.items.push(
              this.fb.group({
                accountType: field?.accountType,
                account: Number(field?.account),
                transactionType: field?.transactionType,
                equation: field?.equation,
              })
            );
          });
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }
  updateForm(rateCardDetails: any) {
    this.rateCardForm.patchValue(rateCardDetails);
  }

  copyJson() {
    this.alertService.showSuccessMessage(
      'Successfully Copied JSON Data',
      'Success'
    );
  }

  loadData() {
    let tempRateCard;
    if (this.rateCardJson) {
      tempRateCard = this.rateCardJson;
      tempRateCard.forEach((field: any) => {
        if (!field?.account) delete field.account;
      });
    }
    this.previousData = {
      name: this.rateCardDetails?.name,
      rateInPercentage: this.rateCardDetails?.rateInPercentage,
      rateCardJson: JSON.stringify(tempRateCard),
      active: this.rateCardDetails?.active,
    };
    let tempRateCard2 = this.items?.value;
    tempRateCard2.forEach((field: any) => {
      if (!field?.account) delete field.account;
    });
    this.updatedData = {
      name: this.rateCardForm?.value.name,
      rateInPercentage: this.rateCardForm?.value.rateInPercentage,
      rateCardJson: JSON.stringify(tempRateCard2),
      active: this.rateCardForm?.value.active,
    };
  }

  submit() {
    for (
      let i = 0;
      i < this.rateCardForm?.value.dynamicRateCardFields.length;
      i++
    ) {
      const accountValue =
        this.rateCardForm?.value.dynamicRateCardFields[i].account;
      const accountTypeValue =
        this.rateCardForm?.value.dynamicRateCardFields[i].accountType;
      if (accountTypeValue === 'ACC' && accountValue) {
        this.rateCardForm.value.dynamicRateCardFields[i].account = null;
      }
    }
    this.rateCardForm.value.rateCardJson = JSON.stringify(this.items?.value);
    this.rateCardForm.value.rateInPercentage = parseFloat(
      this.rateCardForm.value.rateInPercentage
    ).toFixed(2);
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );

      if (this.remarksDetails.startsWith('F')) {
        this.merchantRateCardService
          .update(
            this.rateCardForm?.value,
            this.displayData,
            this.remarksDetails
          )
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              this.router.navigate(['/admin', 'merchant-rate-card']);
            },
            error: (err: any) => {
              this.alertService.showCommonAlertMessage(
                err.error.responseMessage,
                err.error.responseCode
              );
            },
          });
      } else {
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
      }
    } else {
      this.remarksDetails = 'New data has been created';
      this.merchantRateCardService
        .create(this.rateCardForm?.value, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin', 'merchant-rate-card']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    }
  }

  createItem(): FormGroup {
    return this.fb.group({
      accountType: new FormControl(null, [Validators.required]),
      account: new FormControl(null),
      transactionType: new FormControl(null, [Validators.required]),
      equation: new FormControl(null, [Validators.required]),
    });
  }

  addItem(): void {
    this.items = this.rateCardForm.controls[
      'dynamicRateCardFields'
    ] as FormArray;
    this.items.push(this.createItem());
  }

  removeItem(i: number): void {
    this.items.removeAt(i);
  }

  isGLAccountType(index: number): boolean {
    const accountTypeControl = this.items.controls[index].get('accountType');
    return accountTypeControl.value === 'GL';
  }

  addValidation() {
    let flag = false;
    for (
      let i = 0;
      i < this.rateCardForm?.value.dynamicRateCardFields.length;
      i++
    ) {
      const accountValue =
        this.rateCardForm?.value.dynamicRateCardFields[i].account;
      const accountTypeValue =
        this.rateCardForm?.value.dynamicRateCardFields[i].accountType;
      const equationValue =
        this.rateCardForm?.value.dynamicRateCardFields[i].equation;
      if (
        (accountTypeValue === 'GL' &&
          (accountValue === null || accountValue == 0)) ||
        !equationValue
      ) {
        flag = true;
        break;
      }
    }

    if (flag) this.accountFieldValidation = true;
    else this.accountFieldValidation = false;
  }

  validateDecimalPlaces(event: any) {
    const input = event.target.value;
    const decimalPattern = /^(?:100(?:\.0{0,2})?|(?:\d{1,2})(?:\.\d{0,2})?)$/;
    if (!decimalPattern.test(input)) {
      event.target.value = input.slice(0, -1);
    }
  }
}
