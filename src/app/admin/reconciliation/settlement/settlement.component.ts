import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import moment from 'moment';
import { forkJoin, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ReconciliationService } from '../reconciliation.service';

@Component({
  selector: 'app-settlement',
  templateUrl: './settlement.component.html',
  styleUrls: ['./settlement.component.scss'],
})
export class SettlementComponent implements OnInit {
  settlementForm!: FormGroup;
  transactionFeatures: any[] = [];
  glAccounts: any[] = [];
  isLoadingGlAccounts = true;
  lastSettledDate: string | null = null;
  liabilityAccount: any | null = null;
  tcsAccount: any | null = null;
  formattedLastSettledDate: string | null = null;
  maxTransactionID: number = 0;
  totalAmount: number = 0;
  transactionCount: number = 0;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  constructor(
    private fb: FormBuilder,
    private reconciliationService: ReconciliationService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit() {
    this.settlementForm = this.fb.group({
      transactionFeatureCode: ['', Validators.required],
      liabilityAccountId: ['', Validators.required],
      tcsAccountId: ['', Validators.required],
      toDate: ['', Validators.required],
      hasTransactionFee: [false],
      remarks: [''],
    });

    // Dynamically add/remove transactionFee control
    this.settlementForm
      .get('hasTransactionFee')
      ?.valueChanges.subscribe((checked) => {
        if (checked) {
          this.settlementForm.addControl(
            'transactionFee',
            new FormControl(null, [
              Validators.required,
              Validators.pattern(/^\d+(\.\d+)?$/),
              Validators.max(100),
            ])
          );
        } else {
          this.settlementForm.removeControl('transactionFee');
        }
      });

    // If you want to show the input on load if hasTransactionFee is true
    if (this.settlementForm.get('hasTransactionFee')?.value) {
      this.settlementForm.addControl(
        'transactionFee',
        new FormControl(null, [
          Validators.required,
          Validators.pattern(/^\d+(\.\d+)?$/),
          Validators.max(100),
        ])
      );
    }

    this.loadDropDownData();
    this.setupTransactionFeatureListener();
    this.setupToDateListener();
  }

  private loadDropDownData(): void {
    forkJoin({
      features: this.reconciliationService
        .getFeatureCodeDropDown()
        .pipe(catchError(() => of({ data: [] }))),
      glAccounts: this.reconciliationService
        .getAllGlAccounts()
        .pipe(catchError(() => of({ data: [] }))),
    }).subscribe((response: any) => {
      this.transactionFeatures = response.features.data;
      this.glAccounts = [...response.glAccounts.data];
      this.isLoadingGlAccounts = false;
    });
  }
  onLiabilityAccountChange(event: any) {
    event.preventDefault();
    const selectedAccountId =
      this.settlementForm.get('liabilityAccountId')?.value;
    this.liabilityAccount = this.glAccounts.find(
      (account: { id: any }) => account.id === selectedAccountId
    );
  }

  onTcsAccountChange(event: any) {
    event.preventDefault();
    const selectedAccountId = this.settlementForm.get('tcsAccountId')?.value;
    this.tcsAccount = this.glAccounts.find(
      (account: { id: any }) => account.id === selectedAccountId
    );
  }

  private setupTransactionFeatureListener(): void {
    this.settlementForm
      .get('transactionFeatureCode')
      ?.valueChanges.pipe(
        switchMap((transactionFeatureCode: string) => {
          if (transactionFeatureCode) {
            return this.reconciliationService
              .getLastSettledTransactionDate(transactionFeatureCode)
              .pipe(catchError(() => of(null)));
          }
          return of(null);
        })
      )
      .subscribe((response: any) => {
        if (
          response &&
          response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
        ) {
          this.lastSettledDate = response.data;
          this.formattedLastSettledDate =
            this.lastSettledDate !== null
              ? moment(this.lastSettledDate).format('DD MMMM YYYY')
              : null;
        } else {
          this.lastSettledDate = null;
          this.formattedLastSettledDate = null;
        }
      });
  }

  private setupToDateListener(): void {
    this.settlementForm
      .get('toDate')
      ?.valueChanges.pipe(
        switchMap((toDate: any) => {
          const transactionFeatureCode = this.settlementForm.get(
            'transactionFeatureCode'
          )?.value;
          if (toDate && transactionFeatureCode) {
            const formattedDate = moment(toDate).format('YYYY-MM-DD');
            return this.reconciliationService
              .getTransactionCountWithAmount(
                transactionFeatureCode,
                formattedDate
              )
              .pipe(catchError(() => of(null)));
          }
          return of(null);
        })
      )
      .subscribe((response: any) => {
        if (
          response &&
          response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
        ) {
          this.transactionCount = response.data.transactionCount;
          this.totalAmount = response.data.totalAmount;
          this.maxTransactionID = response.data.maxTransactionID;
        }
      });
  }

  private cleanObject(obj: any): any {
    return Object.fromEntries(
      Object.entries(obj)
        .filter(([_, value]) => value !== undefined && value !== '')
        .map(([key, value]) => [
          key,
          value === null
            ? null
            : typeof value === 'object'
            ? this.cleanObject(value)
            : value,
        ])
    );
  }

  onSubmit() {
    if (this.settlementForm.invalid) {
      return;
    }
    const remarksDetails = 'Settlement has been processed';
    const formValue = this.settlementForm.value;
    const payload = {
      transactionFeatureCode: formValue.transactionFeatureCode,
      liabilityAccountId: formValue.liabilityAccountId,
      tcsAccountId: formValue.tcsAccountId,
      totalAmount: this.totalAmount, // you may want to calculate or fetch this
      maxTransactionID: this.maxTransactionID, // you may want to calculate or fetch this
      transactionCount: this.transactionCount, // you may want to calculate or fetch this
      transactionFee: formValue.hasTransactionFee
        ? formValue.transactionFee
        : 0,
      remarks: formValue.remarks,
      fromDate: this.formattedLastSettledDate
        ? moment(this.formattedLastSettledDate, 'DD MMMM YYYY').format(
            'YYYY-MM-DD'
          )
        : '',
      toDate: formValue.toDate
        ? moment(formValue.toDate).format('YYYY-MM-DD')
        : '',
    };
    const cleanedPayload = JSON.stringify(this.cleanObject(payload));
    this.reconciliationService
      .create(payload, cleanedPayload, remarksDetails)
      .subscribe({
        next: (res: any) => {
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
  }

  get toDate() {
    return moment(this.settlementForm?.get('toDate')?.value).format(
      'DD MMMM YYYY'
    );
  }
}
