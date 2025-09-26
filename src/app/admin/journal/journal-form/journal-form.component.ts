import { Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CbsReportService } from '../../cbs-report/cbs-report.service';
import { JournalService } from '../journal.service';
import { ErrorMessage } from '../../../shared/Entity/error-message.enum';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { CommonService } from 'src/app/shared/services/common.service';

@Component({
    selector: 'app-transaction-refund-form',
    templateUrl: './journal-form.component.html',
    styleUrls: ['./journal-form.component.scss'],
    standalone: false
})
export class JournalFormComponent {
  journalForm: FormGroup | any;
  glAccountList: any[] | any;
  selectedAccount: string | any;

  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  maxDate: any = new Date();

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private cbsReportService: CbsReportService,
    private journalService: JournalService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.getDropDowns();
    this.initForm();
  }

  initForm() {
    this.journalForm = this.fb.group({
      credits: this.fb.array([this.createDebitCreditFormGroup()]),
      debits: this.fb.array([this.createDebitCreditFormGroup()]),
      referenceNumber: [''],
      submittedDate: [null, Validators.required],
    });
  }

  createDebitCreditFormGroup() {
    return this.fb.group({
      glAccountId: ['', Validators.required],
      glAccountName: [''],
      amount: ['', Validators.required],
    });
  }

  validateFloatInput(event: any) {
    let inputValue = event.target.value;
    inputValue = inputValue.replace(/,/g, '');

    const floatRegex = /^\d+(\.\d{0,4})?$/;

    if (!floatRegex.test(inputValue)) {
      event.target.value = inputValue
        .replace(/[^\d.]/g, '')
        .replace(/(\.\d{4})\d+$/, '$1');
    } else {
      event.target.value = inputValue;
    }
  }

  convertAmountsToFloat(formArray: FormArray) {
    formArray.controls.forEach((controlGroup) => {
      const amountControl = controlGroup.get('amount');
      if (amountControl) {
        let amountValue = amountControl.value;
        if (typeof amountValue === 'string') {
          amountValue = amountValue.replace(/,/g, '');
        }

        if (
          typeof amountValue === 'string' ||
          typeof amountValue === 'number'
        ) {
          const numericValue = parseFloat(amountValue.toString());
          if (!isNaN(numericValue)) {
            amountControl.setValue(numericValue.toFixed(4));
          }
        }
      }
    });
  }

  onDebitIconClick(index: number) {
    const debitsFormArray = this.journalForm.get('debits') as FormArray;

    if (index === 0) {
      debitsFormArray.push(this.createDebitCreditFormGroup());
    } else {
      debitsFormArray.removeAt(index);
    }
  }

  onCreditIconClick(index: number) {
    const creditsFormArray = this.journalForm.get('credits') as FormArray;

    if (index === 0) {
      creditsFormArray.push(this.createDebitCreditFormGroup());
    } else {
      creditsFormArray.removeAt(index);
    }
  }

  onGlAccountChange(event: any) {
    const selectedAccountId = this.journalForm.get('glAccountId').value;
    this.selectedAccount = this.glAccountList.find(
      (account: { id: any }) => account.id === selectedAccountId
    );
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

  loadData() {
    this.convertAmountsToFloat(this.journalForm.get('debits') as FormArray);
    this.convertAmountsToFloat(this.journalForm.get('credits') as FormArray);

    this.updatedData = {
      credits: this.journalForm?.value.credits,
      debits: this.journalForm?.value.debits,
      referenceNumber: this.journalForm?.value.referenceNumber,
      submittedDate: this.journalForm.value.submittedDate,
    };

    const processedCredits = this.journalForm.value.credits.map(
      (credit: any) => ({
        ...credit,
        glAccountName: this.getGlAccountName(credit.glAccountId),
      })
    );

    const processedDebits = this.journalForm.value.debits.map((debit: any) => ({
      ...debit,
      glAccountName: this.getGlAccountName(debit.glAccountId),
    }));

    this.updatedData.credits = processedCredits;
    this.updatedData.debits = processedDebits;

    this.displayData = JSON.stringify({
      credits: JSON.stringify(processedCredits),
      debits: JSON.stringify(processedDebits),
      referenceNumber: this.journalForm.value.referenceNumber,
      submittedDate: this.journalForm.value.submittedDate,
    });
  }

  getGlAccountName(id: any) {
    return this.glAccountList.find((data: any) => data.id == id).name;
  }

  submit() {
    const submitDate = this.commonService
      .getUTCDate(this.journalForm?.get('submittedDate')?.value)
      .toISOString()
      .split('T')[0];
    this.journalForm?.get('submittedDate').setValue(submitDate);

    this.checkDebitCreditAmountValidity();

    if (this.journalForm?.invalid) {
      return;
    }

    this.convertAmountsToFloat(this.journalForm.get('debits') as FormArray);
    this.convertAmountsToFloat(this.journalForm.get('credits') as FormArray);

    this.loadData();
    this.remarksDetails = 'New journal Entry has been created';
    this.journalService
      .createJournalEntries(
        this.journalForm?.value,
        this.displayData,
        this.remarksDetails
      )
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.previousState();
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  checkDebitCreditAmountValidity() {
    const debits = this.journalForm.get('debits') as FormArray;
    const credits = this.journalForm.get('credits') as FormArray;

    const totalDebit = debits.controls.reduce((total, debitGroup) => {
      let amount = debitGroup.get('amount')!.value || 0;
      if (typeof amount === 'string') {
        amount = amount.replace(/,/g, '');
      }

      return total + parseFloat(amount);
    }, 0);

    const totalCredit = credits.controls.reduce((total, creditGroup) => {
      let amount = creditGroup.get('amount')!.value || 0;

      if (typeof amount === 'string') {
        amount = amount.replace(/,/g, '');
      }

      return total + parseFloat(amount);
    }, 0);

    if (totalDebit !== totalCredit) {
      this.journalForm.setErrors({ debitCreditMismatch: true });

      this.alertService.showCommonAlertMessage(
        ErrorMessage.DEBIT_CREDIT_MISMATCH,
        ResponseCodeEnum.DATE_ERROR
      );
    }
  }

  previousState(): void {
    window.history.back();
  }
}
