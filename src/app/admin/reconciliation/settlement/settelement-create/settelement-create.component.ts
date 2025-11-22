import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  FormControl,
  AbstractControl,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { format, isAfter, endOfDay, parseISO, parse } from 'date-fns';
import {
  forkJoin,
  catchError,
  of,
  switchMap,
  takeUntil,
  Subject,
  debounceTime,
  distinctUntilChanged,
} from 'rxjs';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ReconciliationService } from '../../reconciliation.service';
import { SettlementConfigurationService } from 'src/app/admin/transaction/settlement-configuration/settlement-configuration.service';

@Component({
    selector: 'app-settelement-create',
    templateUrl: './settelement-create.component.html',
    styleUrls: ['./settelement-create.component.scss'],
    standalone: false
})
export class SettelementCreateComponent implements OnInit, OnDestroy {
  settlementForm!: FormGroup;
  settlementConfigList: any[] = [];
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
  displayConfirmationDialog = false;
  isProcessing = false;
  today: Date = new Date();
  Validators = Validators;

  unsubscribr$ = new Subject<boolean>();
  private configSearchSubject$ = new Subject<string>();
  private initialConfigList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private reconciliationService: ReconciliationService,
    private alertService: AlertService,
    private settlementConfigService: SettlementConfigurationService
  ) {}

  ngOnInit() {
    this.initForm();
    this.getSubscriptionData();

    // Dynamically add/remove transactionFee control
    this.settlementForm
      .get('hasTransactionFee')
      ?.valueChanges.pipe(takeUntil(this.unsubscribr$))
      .subscribe((checked) => {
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
    this.setupConfigSearchListener();
  }

  ngOnDestroy(): void {
    this.unsubscribr$.next(true);
    this.unsubscribr$.complete();
  }

  isRequiredValidation(controlName: string): boolean {
    const control = this.settlementForm.get(controlName);
    if (!control) return false;
    return control.hasValidator(Validators.required);
  }

  private initForm() {
    this.settlementForm = this.fb.group({
      configurationId: ['', Validators.required],
      transactionFeatureCode: [''],
      liabilityAccountId: [{ value: '', disabled: true }],
      tcsAccountId: [{ value: '', disabled: true }],
      toDate: ['', [Validators.required, this.noFutureDateValidator]],
      hasTransactionFee: [false],
      remarks: ['', Validators.required],
    });
  }

  private getSubscriptionData() {
    this.settlementConfigService.transactionFeatures$
      .pipe(takeUntil(this.unsubscribr$))
      .subscribe((features) => {
        this.transactionFeatures = features;
      });

    this.settlementConfigService.glAccounts$
      .pipe(takeUntil(this.unsubscribr$))
      .subscribe((accounts) => {
        this.glAccounts = accounts;
      });
  }

  private loadDropDownData(): void {
    const apiCalls: any = {
      list: this.settlementConfigService
        .getSettlementConfigurationList()
        .pipe(catchError(() => of({ responseCode: 'ERROR', data: {} }))),
    };

    // Only add features API call if no data exists
    if (!this.transactionFeatures?.length) {
      apiCalls.features = this.reconciliationService
        .getFeatureCodeDropDown()
        .pipe(catchError(() => of({ data: [] })));
    }

    // Only add glAccounts API call if no data exists
    if (!this.glAccounts?.length) {
      apiCalls.glAccounts = this.reconciliationService
        .getAllGlAccounts()
        .pipe(catchError(() => of({ data: [] })));
    }

    forkJoin(apiCalls).subscribe((response: any) => {
      this.settlementConfigList = response.list.data.data || [];
      this.initialConfigList = [...this.settlementConfigList];

      // Update features only if we made the API call
      if (response.features) {
        this.transactionFeatures = response.features.data;
      }

      // Update glAccounts only if we made the API call
      if (response.glAccounts) {
        this.glAccounts = [...response.glAccounts.data];
      }

      this.isLoadingGlAccounts = false;
    });
  }

  onConfigChange(event: any) {
    // console.log(event);
    const settlementDetails = this.settlementConfigList.find(
      (config) => config.id === event.value
    );
    if (settlementDetails) {
      this.settlementForm.patchValue({
        transactionFeatureCode: settlementDetails.transactionFeatureCode,
        liabilityAccountId: settlementDetails.fromGlAccountId,
        tcsAccountId: settlementDetails.toGlAccountId,
      });
    }
    // const configDetails = res.data as any;
    // this.settlementForm.patchValue({
    //   transactionFeatureCode: configDetails.transactionFeatureCode,
    //   liabilityAccountId: configDetails.liabilityAccountId,
    //   tcsAccountId: configDetails.tcsAccountId,
    // });
    // this.settlementConfigService
    //   .getSettlementConfigDetailsById(event.value)
    //   .pipe(takeUntil(this.unsubscribr$))
    //   .subscribe({
    //     next: (res: any) => {
    //       if (
    //         res &&
    //         res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
    //       ) {
    //         const configDetails = res.data as any;
    //         this.settlementForm.patchValue({
    //           transactionFeatureCode: configDetails.transactionFeatureCode,
    //           liabilityAccountId: configDetails.liabilityAccountId,
    //           tcsAccountId: configDetails.tcsAccountId,
    //         });
    //       } else {
    //         this.alertService.showCommonAlertMessage(
    //           'Failed to load settlement configuration details',
    //           'ERROR'
    //         );
    //         this.settlementForm.patchValue({
    //           transactionFeatureCode: '',
    //           liabilityAccountId: '',
    //           tcsAccountId: '',
    //         });
    //         this.liabilityAccount = null;
    //         this.tcsAccount = null;
    //       }
    //     },
    //     error: () => {
    //       this.alertService.showCommonAlertMessage(
    //         'Failed to load settlement configuration details',
    //         'ERROR'
    //       );
    //       this.settlementForm.patchValue({
    //         transactionFeatureCode: '',
    //         liabilityAccountId: '',
    //         tcsAccountId: '',
    //       });
    //       this.liabilityAccount = null;
    //       this.tcsAccount = null;
    //     },
    //   });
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
              ? format(new Date(this.lastSettledDate), 'dd MMMM yyyy')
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
            const formattedDate = format(new Date(toDate), 'yyyy-MM-dd');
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

  showConfirmationDialog() {
    if (this.settlementForm.invalid) {
      return;
    }
    this.displayConfirmationDialog = true;
  }

  onConfirmSettlement() {
    this.displayConfirmationDialog = false;
    this.processSettlement();
  }

  onCancelSettlement() {
    this.displayConfirmationDialog = false;
    this.resetForm();
  }

  private processSettlement() {
    this.isProcessing = true;
    const remarksDetails = 'Settlement has been processed';
    const formValue = this.settlementForm.getRawValue();
    const userInfo = localStorage.getItem('userInfo');
    const userIdentity = userInfo ? JSON.parse(userInfo).phoneNo : '';
    if (!userIdentity) {
      this.alertService.showCommonAlertMessage(
        'User identity not found. Please log in again.',
        'ERROR'
      );
      this.isProcessing = false;
      return;
    }

    const payload = {
      transactionFeatureCode: formValue.transactionFeatureCode,
      liabilityAccountId: formValue.liabilityAccountId,
      tcsAccountId: formValue.tcsAccountId,
      configurationId: formValue.configurationId,
      totalAmount: this.totalAmount,
      maxTransactionID: this.maxTransactionID,
      transactionCount: this.transactionCount,
      transactionFee: formValue.hasTransactionFee
        ? formValue.transactionFee
        : 0,
      remarks: formValue.remarks,
      fromDate: this.formattedLastSettledDate
        ? format(
            parse(this.formattedLastSettledDate, 'dd MMMM yyyy', new Date()),
            'yyyy-MM-dd'
          )
        : '',
      toDate: formValue.toDate
        ? format(new Date(formValue.toDate), 'yyyy-MM-dd')
        : '',
      createdBy: userIdentity,
      createdDate: new Date().toISOString(),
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
          this.resetForm();
          this.isProcessing = false;
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
          this.isProcessing = false;
        },
      });
  }

  private resetForm() {
    this.settlementForm.reset();
    this.lastSettledDate = null;
    this.formattedLastSettledDate = null;
    this.liabilityAccount = null;
    this.tcsAccount = null;
    this.maxTransactionID = 0;
    this.totalAmount = 0;
    this.transactionCount = 0;

    // Reset the hasTransactionFee checkbox
    this.settlementForm.patchValue({
      hasTransactionFee: false,
    });
  }

  get toDate(): string | null {
    const toDateValue = this.settlementForm?.get('toDate')?.value;
    if (!toDateValue) {
      return null;
    }
    return format(new Date(toDateValue), 'dd MMMM yyyy');
  }

  get selectedTransactionFeatureDescription(): string {
    const code = this.settlementForm.get('transactionFeatureCode')?.value;
    if (!code) return 'N/A';
    const feature = this.transactionFeatures.find(
      (f) => f.transactionFeatureCode === code
    );
    return feature?.transactionFeatureDescription || 'N/A';
  }

  private setupConfigSearchListener(): void {
    this.configSearchSubject$
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        switchMap((searchText: string) => {
          if (!searchText || searchText.trim() === '') {
            this.settlementConfigList = [...this.initialConfigList];
            return of(null);
          }

          // Check if the search text exists in current list
          const foundInCurrent = this.settlementConfigList.some((config) =>
            config.configurationName
              .toLowerCase()
              .includes(searchText.toLowerCase())
          );

          if (foundInCurrent) {
            return of(null);
          }

          // Call API with configurationName parameter
          return this.settlementConfigService
            .getSettlementConfigurationList({ configurationName: searchText })
            .pipe(catchError(() => of({ responseCode: 'ERROR', data: {} })));
        }),
        takeUntil(this.unsubscribr$)
      )
      .subscribe((response: any) => {
        if (response && response.responseCode === 'S100000') {
          const newConfigs = response.data.data || [];
          // Merge with existing list, removing duplicates by id
          const mergedList = [...this.settlementConfigList];
          newConfigs.forEach((newConfig: any) => {
            if (!mergedList.some((c) => c.id === newConfig.id)) {
              mergedList.push(newConfig);
            }
          });
          this.settlementConfigList = mergedList;
        }
      });
  }

  onConfigFilter(event: any): void {
    const searchText = event.filter;
    this.configSearchSubject$.next(searchText);
  }

  // Validator to ensure date is not in the future
  noFutureDateValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    const inputDate = new Date(control.value);
    const today = endOfDay(new Date());
    return isAfter(inputDate, today) ? { futureDate: true } : null;
  }
}
