import { Component, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TransactionAmountChargeSlabService } from '../transaction-amount-charge-slab.service';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import { MultiWalletService } from 'src/app/admin/multi-wallet/multi-wallet.service';
import { IMappedResponseList } from 'src/app/admin/multi-wallet/multi-wallet-charge-config/multi-wallet-charge-config.model';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { DefaultGroupRuleService } from 'src/app/admin/config-setup/default-group-rule/default-group-rule.service';
import { GroupPermissionService } from 'src/app/admin/config-setup/group-permission/group-permission.service';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
import { forkJoin, of, Observable } from 'rxjs';
import { switchMap, tap, catchError, map } from 'rxjs/operators';

//interface for form structure
interface WalletFormGroup extends FormGroup {
  controls: {
    walletId: AbstractControl;
    priority: AbstractControl;
    slabConfigs: FormArray;
    chargeSelector: AbstractControl;
  };
}

interface SlabFormGroup extends FormGroup {
  controls: {
    id: AbstractControl;
    minAmount: AbstractControl;
    maxAmount: AbstractControl;
    chargeSelector: AbstractControl;
    percentageCharge: AbstractControl;
    fixedChargeValue: AbstractControl;
  };
}

// Validator for minAmount >= 0
export function minAmountValidator(
  control: AbstractControl
): ValidationErrors | null {
  const value = control.value;

  // Check if value is negative
  if (value < 0) {
    return { minAmount: true };
  }

  // Check for more than 4 decimal places
  if (value && value.toString().split('.')[1]?.length > 4) {
    return { decimalPlaces: true };
  }

  return null;
}

// Validator for maxAmount >= minAmount
export function maxAmountValidator(
  group: AbstractControl
): ValidationErrors | null {
  const min = group.get('minAmount')?.value;
  const max = group.get('maxAmount')?.value;
  return max < min ? { maxLessThanMin: true } : null;
}

// Validator for percentageCharge (0-100)
export function percentageValidator(
  group: AbstractControl
): ValidationErrors | null {
  const selector = group.get('chargeSelector')?.value;
  const value = group.get('percentageCharge')?.value;
  if (selector === 101 && (value < 0 || value > 100)) {
    return { percentageOutOfRange: true };
  }
  return null;
}

// Validator for fixedChargeValue (0 ≤ value ≤ maxAmount)
export function fixedChargeValidator(
  group: AbstractControl
): ValidationErrors | null {
  const selector = group.get('chargeSelector')?.value;
  const value = group.get('fixedChargeValue')?.value;
  const max = group.get('maxAmount')?.value;
  if (selector === 102 && (value < 0 || value > max)) {
    return { fixedOutOfRange: true };
  }
  return null;
}

// Cross-slab validator for FormArray
export function slabArrayValidator(
  formArray: AbstractControl
): ValidationErrors | null {
  const slabs = (formArray as FormArray).controls;
  for (let i = 1; i < slabs.length; i++) {
    const prevMax = slabs[i - 1].get('maxAmount')?.value;
    const currMin = slabs[i].get('minAmount')?.value;
    if (currMin <= prevMax) {
      return { slabMinNotGreaterThanPrevMax: true, index: i };
    }
  }
  return null;
}

//wallete uniqueness validators
export function uniquePriorityValidator(
  control: AbstractControl
): ValidationErrors | null {
  const formArray = control as FormArray;
  const priorities = formArray.controls.map(
    (walletGroup) => walletGroup.get('priority')?.value
  );

  const duplicates = priorities.filter(
    (priority, index) => priorities.indexOf(priority) !== index
  );

  return duplicates.length > 0 ? { duplicatePriorities: true } : null;
}

export function decimalPlacesValidator(
  control: AbstractControl
): ValidationErrors | null {
  const value = control.value;

  if (value === null || value === undefined || value === '') {
    return null;
  }

  // Check for more than 4 decimal places
  const decimalPart = value.toString().split('.')[1];
  if (decimalPart && decimalPart.length > 4) {
    return { decimalPlaces: true };
  }

  return null;
}

@Component({
    selector: 'app-transaction-amount-charge-slab-form',
    templateUrl: './transaction-amount-charge-slab-form.component.html',
    styleUrls: ['./transaction-amount-charge-slab-form.component.scss'],
    standalone: false
})
export class TransactionAmountChargeSlabFormComponent {
  featureCodeOptions: any[] = [];
  selectedFeatureCode: string | null = null;
  walletList: IMappedResponseList[] = [];
  selectedFeature: any = null;
  chargeForm!: FormGroup;
  isSlabMode: boolean = false;
  chargeSelectors: any[] = [];
  showApplyToAll: boolean = false;
  syncToggle: boolean = false;
  isLoading: boolean = false;
  isEditMode: boolean = false;
  editId: string | null = null;
  editRawData: any = null;
  formTitle: string = 'Create Amount Charge Slab';
  private storedSlabData: any = null;
  private initialHasNoSlab: boolean | null = null;
  private initialNoSlabId: number | null = null;
  private initialSlabMode: boolean | null = null;
  private previousSlabMode: boolean | null = null;
  private initialNoSlabIds: number[] = [];

  // New properties for cascading dropdowns
  userTypes: any[] = [];
  senderGroups: any[] = [];
  features: any[] = [];
  receiverGroups: any[] = [];
  selectedUserType: any = null;
  selectedSenderGroup: any = null;
  selectedReceiverGroup: any = null;

  get filteredFeatureCodeOptions(): any[] {
    if (this.isEditMode && this.selectedFeatureCode) {
      const options = this.featureCodeOptions || [];

      const selected = options.find(
        (option) => option.transactionFeatureCode === this.selectedFeatureCode
      );

      const filtered = options.filter(
        (option) =>
          option &&
          option.hasSlabConfiguration === false &&
          option.isTransactionalFeature === true
      );

      if (
        selected &&
        !filtered.some(
          (f) => f.transactionFeatureCode === selected.transactionFeatureCode
        )
      ) {
        filtered.push(selected);
      }

      return filtered;
    }

    return (this.featureCodeOptions || []).filter(
      (option) =>
        option &&
        option.hasSlabConfiguration === false &&
        option.isTransactionalFeature === true
    );
  }

  get walletChargeForms(): FormArray {
    return this.chargeForm.get('walletChargeSlabRequestList') as FormArray;
  }

  loadFeatureCodeOptionsAsync(forceAll: boolean = false): Observable<void> {
    return this.chargeService.getFeatureCodeDropDown().pipe(
      tap((response: any) => {
        if (response && response.data) {
          this.featureCodeOptions = response.data;
        } else {
          this.featureCodeOptions = [];
        }
      }),
      catchError((error) => {
        this.featureCodeOptions = [];
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Error loading feature codes',
          'error'
        );
        return of(void 0);
      }),
      map(() => void 0)
    );
  }

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private chargeService: ChargeService,
    private transactionAmountChargeSlabService: TransactionAmountChargeSlabService,
    private multiWalletService: MultiWalletService,
    private cdr: ChangeDetectorRef,
    private defaultGroupRuleService: DefaultGroupRuleService,
    private groupPermissionService: GroupPermissionService
  ) {
    this.chargeForm = this.fb.group({
      transactionFeatureCode: ['', Validators.required],
      hasNoSlab: [true],
      walletChargeSlabRequestList: this.fb.array([], uniquePriorityValidator),
      chargeSlabDeleteList: [[]],
    });

    this.activatedRoute.paramMap
      .pipe(
        switchMap((params) => {
          const transactionFeatureCode = params.get('transactionFeatureCode');
          const senderGroup =
            this.activatedRoute.snapshot.queryParams['senderGroupCode'] || null;
          let receiverGroup =
            this.activatedRoute.snapshot.queryParams['receiverGroupCode'] ||
            null;
          if (receiverGroup && receiverGroup.toLowerCase() == 'default') {
            receiverGroup = '';
          }

          if (transactionFeatureCode) {
            this.isEditMode = true;
            this.formTitle = 'Edit Amount Charge Slab';

            return this.loadFeatureCodeOptionsAsync(true).pipe(
              tap(() => this.loadChargeSelectors()),
              switchMap(() =>
                this.transactionAmountChargeSlabService.getDetailsByTransactionFeatureCode(
                  {
                    transactionFeatureCode,
                    senderGroup,
                    receiverGroup,
                  }
                )
              ),
              tap((response: any) => {
                const data = response.data?.data || response.data;
                let editData = null;

                if (Array.isArray(data) && data.length > 0) {
                  editData = data[0];
                } else if (
                  data &&
                  Array.isArray(data.data) &&
                  data.data.length > 0
                ) {
                  editData = data.data[0];
                } else if (data) {
                  editData = data;
                }

                if (editData) {
                  this.patchFormForEdit(editData);
                }
              }),
              catchError((error) => {
                this.alertService.showCommonAlertMessage(
                  error.error?.responseMessage || 'Error loading charge slab',
                  'error'
                );
                return of(null);
              })
            );
          } else {
            this.isEditMode = false;
            this.formTitle = 'Create Amount Charge Slab';

            return this.loadFeatureCodeOptionsAsync().pipe(
              tap(() => this.loadChargeSelectors())
            );
          }
        })
      )
      .subscribe();

    // Initialize user types from constant
    this.userTypes = USER_TYPE_LIST.map((u: any) => ({
      label: u.label,
      value: Number(u.value),
    }));
  }

  loadFeatureCodeOptions(forceAll: boolean = false, patchData: any = null) {
    this.chargeService.getFeatureCodeDropDown().subscribe({
      next: (response: any) => {
        if (response && response.data) {
          this.featureCodeOptions = response.data;
          if (patchData) {
            let obj = patchData;
            if (obj && obj.data && Array.isArray(obj.data.data)) {
              obj = obj.data.data[0];
            } else if (obj && Array.isArray(obj.data)) {
              obj = obj.data[0];
            }
            if (obj && obj.transactionFeatureCode) {
              this.selectedFeatureCode = obj.transactionFeatureCode;
            }
            this.patchFormForEdit(obj);
          }
        } else {
          this.featureCodeOptions = [];
        }
      },
      error: (error) => {
        this.featureCodeOptions = [];
        // this.alertService.showCommonAlertMessage(
        //   error.error?.responseMessage || 'Error loading feature codes',
        //   'error'
        // );
      },
    });
  }

  loadChargeSelectors() {
    this.chargeService.getChargeSelectorList().subscribe({
      next: (response: any) => {
        if (response && response.data) {
          this.chargeSelectors = response.data
            .filter(
              (item: any) =>
                item.selectorType !== 'Lower' && item.selectorType !== 'Higher'
            )
            .map((item: any) => ({
              selectorType: item.selectorType,
              selectorCode: Number(item.selectorCode),
            }));
        } else {
          this.chargeSelectors = [];
        }
      },
      error: (error) => {
        this.chargeSelectors = [];
        // this.alertService.showErrorMessage(error);
      },
    });
  }

  // Cascade dropdown handlers
  onUserTypeChange(userType: any): void {
    this.senderGroups = [];
    this.features = [];
    this.receiverGroups = [];
    this.selectedUserType = userType;
    if (userType) {
      this.loadSenderGroups(userType);
    }
  }

  loadSenderGroups(userType: number): void {
    this.defaultGroupRuleService.getGroupsByUserType(userType).subscribe({
      next: (response: any) => {
        this.senderGroups = response.data || [];
      },
      error: (error) => {
        this.senderGroups = [];
        // this.alertService.showErrorMessage(error);
      },
    });
  }

  onSenderGroupChange(groupCode: any): void {
    this.selectedSenderGroup = groupCode;
    if (this.selectedUserType && groupCode) {
      this.loadFeatures(this.selectedUserType, groupCode);
      this.loadReceiverGroups(this.selectedUserType, groupCode);
    }
  }

  loadFeatures(userType: number, groupCode: string): void {
    this.groupPermissionService.getGroupFeature(userType, groupCode).subscribe({
      next: (response: any) => {
        this.features = response.data || [];
      },
      error: (error) => {
        this.features = [];
        // this.alertService.showErrorMessage(error);
      },
    });
  }

  loadReceiverGroups(userType: number, groupCode: string): void {
    this.groupPermissionService
      .getGroupReceiver(userType, groupCode)
      .subscribe({
        next: (response: any) => {
          this.receiverGroups = response.data || [];
        },
        error: (error) => {
          this.receiverGroups = [];
          // this.alertService.showErrorMessage(error);
        },
      });
  }

  private loadCascadingDropdowns(
    userType: number,
    senderGroupCode: string,
    receiverGroupCode?: string
  ): Observable<void> {
    // First, set the selected user type
    this.selectedUserType = userType;

    // Step 1: Load sender groups by user type
    return this.defaultGroupRuleService.getGroupsByUserType(userType).pipe(
      tap((response: any) => {
        this.senderGroups = response.data || [];
        this.selectedSenderGroup = senderGroupCode;
      }),
      catchError((error) => {
        console.error('Error loading sender groups:', error);
        this.senderGroups = [];
        return of({ data: [] });
      }),
      // Step 2: Load features and receiver groups in parallel using forkJoin
      switchMap(() => {
        return forkJoin({
          features: this.groupPermissionService
            .getGroupFeature(userType, senderGroupCode)
            .pipe(
              tap((response: any) => {
                this.features = response.data || [];
              }),
              catchError((error) => {
                console.error('Error loading features:', error);
                this.features = [];
                return of({ data: [] });
              })
            ),
          receiverGroups: this.groupPermissionService
            .getGroupReceiver(userType, senderGroupCode)
            .pipe(
              tap((response: any) => {
                this.receiverGroups = response.data || [];
                if (receiverGroupCode) {
                  this.selectedReceiverGroup = receiverGroupCode;
                }
              }),
              catchError((error) => {
                console.error('Error loading receiver groups:', error);
                this.receiverGroups = [];
                return of({ data: [] });
              })
            ),
        });
      }),
      map(() => void 0)
    );
  }

  patchFormForEdit(data: any): void {
    if (!data) return;

    // If we have cascading dropdown data, load it first
    if (data.userType && data.senderGroupCode) {
      this.loadCascadingDropdowns(
        data.userType,
        data.senderGroupCode,
        data.receiverGroupCode
      ).subscribe({
        next: () => {
          // Wait a tick to ensure dropdowns are populated
          setTimeout(() => {
            this.patchFormData(data);
            this.cdr.detectChanges();
          }, 0);
        },
        error: (err) => {
          console.error('Error loading cascading dropdowns:', err);
          // Continue with patching even if dropdowns fail
          this.patchFormData(data);
          this.cdr.detectChanges();
        },
      });
    } else {
      this.patchFormData(data);
    }
  }

  private patchFormData(data: any): void {
    this.selectedFeatureCode = data.transactionFeatureCode;
    this.chargeForm.patchValue({
      transactionFeatureCode: data.transactionFeatureCode,
    });
    this.isSlabMode = !data.hasNoSlab ? true : false;
    this.chargeForm.patchValue({
      hasNoSlab: data.hasNoSlab,
    });

    this.initialNoSlabIds = [];

    if (data.hasNoSlab && data.walletConfigResponseList) {
      data.walletConfigResponseList.forEach((wallet: any) => {
        if (
          wallet.walletWiseSlabConfigResponseList &&
          wallet.walletWiseSlabConfigResponseList.length > 0
        ) {
          const slab = wallet.walletWiseSlabConfigResponseList[0];
          if (slab.id && slab.id !== -1) {
            this.initialNoSlabIds.push(slab.id);
            this.initialNoSlabId = slab.id;
          }
        }
      });
    }
    this.editRawData = data;
    this.selectedFeature = this.featureCodeOptions.find(
      (f) => f.transactionFeatureCode === data.transactionFeatureCode
    );
    this.walletList = (data.walletConfigResponseList || []).map((w: any) => ({
      key: w.walletId,
      value: w.walletName || w.walletId,
      priority: w.priority,
      walletWiseSlabConfigResponseList: w.walletWiseSlabConfigResponseList,
    }));
    const walletArray = this.chargeForm.get(
      'walletChargeSlabRequestList'
    ) as FormArray;
    walletArray.clear();
    this.walletList.forEach((wallet: any, idx: number) => {
      const walletForm = this.createWalletFormGroup(
        wallet,
        wallet.priority || idx + 1
      );
      walletForm.patchValue({
        walletId: wallet.key,
        walletName: wallet.value,
        priority: wallet.priority || idx + 1,
      });
      if (this.isSlabMode) {
        const slabArray = walletForm.get('slabConfigs') as FormArray;
        slabArray.clear();
        (wallet.walletWiseSlabConfigResponseList || []).forEach((slab: any) => {
          const slabGroup = this.fb.group(
            {
              id: [slab.id],
              minAmount: [
                slab.minAmount,
                [Validators.required, minAmountValidator],
              ],
              maxAmount: [
                slab.maxAmount,
                [Validators.required, decimalPlacesValidator],
              ],
              chargeSelector: [slab.chargeSelector ?? 101, Validators.required],
              percentageCharge: [
                slab.percentageCharge,
                [Validators.required, decimalPlacesValidator],
              ],
              fixedChargeValue: [
                slab.fixedChargeValue,
                [Validators.required, decimalPlacesValidator],
              ],
            },
            {
              validators: [
                maxAmountValidator,
                percentageValidator,
                fixedChargeValidator,
              ],
            }
          );
          slabArray.push(slabGroup);
        });
        slabArray.setValidators([slabArrayValidator]);
        slabArray.updateValueAndValidity();
      } else {
        const config =
          (wallet.walletWiseSlabConfigResponseList &&
            wallet.walletWiseSlabConfigResponseList[0]) ||
          {};
        walletForm.patchValue({
          chargeSelector: Number(config.chargeSelector),
          percentageCharge:
            config.chargeSelector === 101 ? config.percentageCharge : 0,
          fixedChargeValue:
            config.chargeSelector === 102 ? config.fixedChargeValue : 0,
        });
      }
      walletForm.updateValueAndValidity();
      walletArray.push(walletForm);
    });
    this.chargeForm.updateValueAndValidity();
    this.cdr.detectChanges();

    if (this.chargeForm.invalid) {
      Object.keys(this.chargeForm.controls).forEach((key) => {
        const control = this.chargeForm.get(key);
        if (control && control.invalid) {
        }
      });
      this.walletChargeForms.controls.forEach(
        (walletGroup: any, idx: number) => {
          if (walletGroup.invalid) {
            Object.keys(walletGroup.controls).forEach((wKey) => {
              const wControl = walletGroup.get(wKey);
              if (wControl && wControl.invalid) {
              }
            });
          }
          if (this.isSlabMode) {
            const slabArray = walletGroup.get('slabConfigs') as FormArray;
            slabArray.controls.forEach((slabGroup: any, sIdx: number) => {
              if (slabGroup.invalid) {
                Object.keys(slabGroup.controls).forEach((sKey) => {
                  const sControl = slabGroup.get(sKey);
                  if (sControl && sControl.invalid) {
                  }
                });
              }
            });
          }
        }
      );
    }
    if (this.initialHasNoSlab === null) {
      this.initialHasNoSlab = data.hasNoSlab;
    }
  }
  selectWalletByPriority(walletIndex: number, priority: number) {
    const walletGroup = this.walletChargeForms.at(walletIndex) as FormGroup;
    walletGroup.patchValue({ priority });
    this.cdr.detectChanges();
  }

  onFeatureChange() {
    this.isLoading = true;
    // this.selectedFeature = this.filteredFeatureCodeOptions.find(
    //   (f) => f.transactionFeatureCode === this.selectedFeatureCode
    // );
    this.walletChargeForms.clear();
    this.syncToggle = false; // Reset sync toggle
    this.chargeForm.patchValue({
      chargeSlabDeleteList: [],
    });

    if (this.selectedFeatureCode) {
      this.chargeForm.patchValue({
        transactionFeatureCode: this.selectedFeatureCode,
      });

      this.multiWalletService
        .getWalletListForSlab({ userType: this.selectedUserType })
        .subscribe({
          next: (response: any) => {
            this.walletList = response?.data || [];
            this.initializeWalletForms();
            this.showApplyToAll = this.walletList.length > 1;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (error: any) => {
            this.walletList = [];
            this.walletChargeForms.clear();
            this.alertService.showCommonAlertMessage(
              error.error?.responseMessage || 'Error loading wallet list',
              'error'
            );
            this.isLoading = false;
            this.cdr.detectChanges();
          },
        });
    } else {
      this.walletList = [];
      this.walletChargeForms.clear();
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  initializeWalletForms() {
    this.walletChargeForms.clear();
    this.walletList.forEach((wallet, index) => {
      const walletForm = this.createWalletFormGroup(wallet, index + 1);
      this.walletChargeForms.push(walletForm);
      if (this.isSlabMode) {
        this.addSlabConfig(index);
      }
      const chargeSelectorControl = walletForm.get('chargeSelector');
      if (this.isSlabMode) {
        chargeSelectorControl?.clearValidators();
      } else {
        chargeSelectorControl?.setValidators([Validators.required]);
      }
      chargeSelectorControl?.updateValueAndValidity();
    });
    this.cdr.detectChanges();
  }

  createWalletFormGroup(wallet: any, priority: number): FormGroup {
    const group = this.fb.group({
      transactionFeatureCode: [
        this.selectedFeature?.transactionFeatureCode || '',
      ],
      hasNoSlab: [!this.isSlabMode],
      walletId: [wallet.key, Validators.required],
      priority: [priority, Validators.required],
      walletName: [wallet.value, Validators.required],
      chargeSelector: [101],
      percentageCharge: [0, [Validators.required, decimalPlacesValidator]],
      fixedChargeValue: [0, [Validators.required, decimalPlacesValidator]],
      slabConfigs: this.fb.array([]),
    });

    const chargeSelectorControl = group.get('chargeSelector');
    if (!this.isSlabMode) {
      chargeSelectorControl?.setValidators([Validators.required]);
    } else {
      chargeSelectorControl?.clearValidators();
    }
    chargeSelectorControl?.updateValueAndValidity();

    const percentageChargeControl = group.get('percentageCharge');
    const fixedChargeValueControl = group.get('fixedChargeValue');
    const priorityControl = group.get('priority');
    priorityControl?.valueChanges.subscribe(() => {
      this.walletChargeForms.updateValueAndValidity();
    });

    chargeSelectorControl?.valueChanges.subscribe((value) => {
      if (value === 101) {
        percentageChargeControl?.setValidators([Validators.required]);
        fixedChargeValueControl?.clearValidators();
        fixedChargeValueControl?.setValue(0);
      } else if (value === 102) {
        fixedChargeValueControl?.setValidators([Validators.required]);
        percentageChargeControl?.clearValidators();
        percentageChargeControl?.setValue(0);
      } else {
        percentageChargeControl?.clearValidators();
        fixedChargeValueControl?.clearValidators();
        percentageChargeControl?.setValue(0);
        fixedChargeValueControl?.setValue(0);
      }

      percentageChargeControl?.updateValueAndValidity();
      fixedChargeValueControl?.updateValueAndValidity();
    });

    return group;
  }

  getSlabConfigs(index: number): FormArray {
    return (this.walletChargeForms.at(index) as FormGroup).get(
      'slabConfigs'
    ) as FormArray;
  }

  addSlabConfig(index: number) {
    const slabConfig = this.fb.group(
      {
        id: [-1],
        minAmount: [
          0,
          [Validators.required, minAmountValidator, decimalPlacesValidator],
        ],
        maxAmount: [0, [Validators.required, decimalPlacesValidator]],
        chargeSelector: [101, Validators.required],
        percentageCharge: [0, [Validators.required, decimalPlacesValidator]],
        fixedChargeValue: [0, [Validators.required, decimalPlacesValidator]],
      },
      {
        validators: [
          maxAmountValidator,
          percentageValidator,
          fixedChargeValidator,
        ],
      }
    );

    const chargeSelectorControl = slabConfig.get('chargeSelector');
    const percentageChargeControl = slabConfig.get('percentageCharge');
    const fixedChargeValueControl = slabConfig.get('fixedChargeValue');

    chargeSelectorControl?.valueChanges.subscribe((value) => {
      if (value === 101) {
        percentageChargeControl?.setValidators([Validators.required]);
        fixedChargeValueControl?.clearValidators();
        fixedChargeValueControl?.setValue(0);
      } else if (value === 102) {
        fixedChargeValueControl?.setValidators([Validators.required]);
        percentageChargeControl?.clearValidators();
        percentageChargeControl?.setValue(0);
      } else {
        percentageChargeControl?.clearValidators();
        fixedChargeValueControl?.clearValidators();
        percentageChargeControl?.setValue(0);
        fixedChargeValueControl?.setValue(0);
      }

      percentageChargeControl?.updateValueAndValidity();
      fixedChargeValueControl?.updateValueAndValidity();
      slabConfig.updateValueAndValidity();
    });

    const slabArray = this.getSlabConfigs(index);
    slabArray.push(slabConfig);
    slabArray.setValidators([slabArrayValidator]);
    slabArray.updateValueAndValidity();
    this.cdr.detectChanges();
  }

  removeSlabConfig(index: number, slabIndex: number) {
    const slabArray = this.getSlabConfigs(index);
    const slabGroup = slabArray.at(slabIndex) as FormGroup;
    const slabId = slabGroup.get('id')?.value;

    slabArray.removeAt(slabIndex);
    if (slabId && slabId !== -1) {
      const currentDeleteList =
        this.chargeForm.get('chargeSlabDeleteList')?.value || [];
      if (!currentDeleteList.includes(slabId)) {
        this.chargeForm.patchValue({
          chargeSlabDeleteList: [...currentDeleteList, slabId],
        });
      }
    }

    this.cdr.detectChanges();
  }

  preventNegative(e: KeyboardEvent) {
    const input = e.target as HTMLInputElement;
    const value = input.value;

    // Prevent negative sign, 'e' for scientific notation
    if (e.key === '-' || e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      return;
    }

    // Check if we're adding a decimal point
    if (e.key === '.') {
      // If there's already a decimal point, prevent adding another
      if (value.includes('.')) {
        e.preventDefault();
      }
      return;
    }

    // If we're adding a digit after a decimal point
    if (value.includes('.')) {
      const decimalPart = value.split('.')[1];
      if (
        decimalPart &&
        decimalPart.length >= 4 &&
        e.key !== 'Backspace' &&
        e.key !== 'Delete'
      ) {
        e.preventDefault();
      }
    }
  }

  toggleMode(isSlabMode: boolean): void {
    if (this.initialSlabMode === null) {
      this.initialSlabMode = this.isSlabMode;
    }

    const prevMode = this.isSlabMode;
    this.isSlabMode = isSlabMode;
    this.chargeForm.patchValue({ hasNoSlab: !isSlabMode });

    if (this.isEditMode && isSlabMode === !this.initialHasNoSlab) {
      this.patchFormForEdit(this.editRawData);
      return;
    }

    // Handle switching from slab to no-slab in edit mode
    if (this.isEditMode && prevMode && !isSlabMode) {
      const deleteIds: number[] =
        this.chargeForm.get('chargeSlabDeleteList')?.value || [];

      // Collect all slab IDs from all wallets
      this.walletChargeForms.controls.forEach((walletGroup: any) => {
        const slabArray = walletGroup.get('slabConfigs') as FormArray;
        slabArray.controls.forEach((slabGroup: any) => {
          const slabId = slabGroup.get('id')?.value;
          if (slabId && slabId !== -1 && !deleteIds.includes(slabId)) {
            deleteIds.push(slabId);
          }
        });
        slabArray.clear();
      });

      this.chargeForm.patchValue({ chargeSlabDeleteList: deleteIds });
      this.cdr.detectChanges();
      return;
    }

    if (isSlabMode && this.initialHasNoSlab === true) {
      this.walletChargeForms.controls.forEach((walletGroup, idx) => {
        const slabArray = walletGroup.get('slabConfigs') as FormArray;
        slabArray.clear();
        this.addSlabConfig(idx);
      });
      this.forceRevalidation();
      this.cdr.detectChanges();
      return;
    }

    this.initializeWalletForms();
    this.forceRevalidation();
    this.cdr.detectChanges();
  }
  syncWithPrimary(event: any) {
    if (!this.isSlabMode && event) {
      const primaryWallet = this.walletChargeForms.at(0) as FormGroup;
      const chargeSelector = primaryWallet.get('chargeSelector')?.value;
      const percentageCharge = primaryWallet.get('percentageCharge')?.value;
      const fixedChargeValue = primaryWallet.get('fixedChargeValue')?.value;

      for (let i = 1; i < this.walletChargeForms.length; i++) {
        const walletGroup = this.walletChargeForms.at(i) as FormGroup;
        walletGroup.patchValue({
          chargeSelector: chargeSelector,
          percentageCharge: chargeSelector === 101 ? percentageCharge : 0,
          fixedChargeValue: chargeSelector === 102 ? fixedChargeValue : 0,
        });
      }
    }
    this.cdr.detectChanges();
  }

  updateChargeFields(index: number) {
    const walletGroup = this.walletChargeForms.at(index) as FormGroup;
    const chargeSelector = walletGroup.get('chargeSelector')?.value;
    const currentPercentageCharge = walletGroup.get('percentageCharge')?.value;
    const currentFixedChargeValue = walletGroup.get('fixedChargeValue')?.value;

    walletGroup.patchValue({
      percentageCharge:
        chargeSelector === 101
          ? walletGroup.get('percentageCharge')?.value || 0
          : 0,
      fixedChargeValue:
        chargeSelector === 102
          ? walletGroup.get('fixedChargeValue')?.value || 0
          : 0,
    });

    this.cdr.detectChanges();
  }

  updateSlabChargeFields(walletIndex: number, slabIndex: number) {
    const slab = this.getSlabConfigs(walletIndex).at(slabIndex) as FormGroup;
    const chargeSelector = slab.get('chargeSelector')?.value;

    slab.patchValue({
      percentageCharge: 0,
      fixedChargeValue: 0,
    });

    if (chargeSelector === 101) {
      slab.patchValue({
        percentageCharge: slab.get('percentageCharge')?.value || 0,
      });
    } else if (chargeSelector === 102) {
      slab.patchValue({
        fixedChargeValue: slab.get('fixedChargeValue')?.value || 0,
      });
    }

    this.cdr.detectChanges();
  }

  onSubmit() {
    this.forceRevalidation();

    if (this.isSlabMode && !this.validateSlabConfigs()) {
      this.alertService.showCommonAlertMessage(
        'Please correct the validation errors in the slab configurations',
        'error'
      );
      return;
    }

    if (this.chargeForm.invalid) {
      this.logValidationErrors(this.chargeForm);
      this.alertService.showCommonAlertMessage(
        'Please fill all required fields correctly',
        'error'
      );
      return;
    }

    const payload = this.preparePayload();
    const displayData = this.prepareDisplayData();
    // Submit to the service
    const submit$ = this.isEditMode
      ? this.transactionAmountChargeSlabService.update(payload, displayData, '')
      : this.transactionAmountChargeSlabService.create(
          payload,
          displayData,
          ''
        );
    submit$.subscribe({
      next: (response) => {
        this.alertService.showSuccessMessage(
          response.responseMessage || 'Request send to checker successfully',
          'success'
        );
        this.router.navigate(['/admin/transaction-amount-charge-slab']);
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Error saving charge slab',
          'error'
        );
      },
    });
  }

  preparePayload() {
    const formValue = this.chargeForm.value;

    const payload = {
      transactionFeatureCode: formValue.transactionFeatureCode,
      hasNoSlab: formValue.hasNoSlab,
      senderGroupCode: this.selectedSenderGroup,
      receiverGroupCode:
        this.selectedReceiverGroup == 'Default'
          ? null
          : (this.selectedReceiverGroup || null),
      walletChargeSlabRequestList: formValue.walletChargeSlabRequestList.map(
        (wallet: any, index: number) => {
          if (this.isSlabMode) {
            const walletPayload = {
              transactionFeatureCode: wallet.transactionFeatureCode,
              hasNoSlab: false,
              walletId: wallet.walletId,
              priority: wallet.priority,
              walletWiseSlabConfigRequestList: wallet.slabConfigs.map(
                (slab: any) => ({
                  id: slab.id,
                  minAmount: slab.minAmount || 0,
                  maxAmount: slab.maxAmount || 0,
                  chargeSelector: slab.chargeSelector,
                  percentageCharge:
                    slab.chargeSelector === 101
                      ? slab.percentageCharge || 0
                      : 0,
                  fixedChargeValue:
                    slab.chargeSelector === 102
                      ? slab.fixedChargeValue || 0
                      : 0,
                })
              ),
            };
            return walletPayload;
          } else {
            const originalId = this.initialNoSlabIds[index] || -1;
            return {
              transactionFeatureCode: wallet.transactionFeatureCode,
              hasNoSlab: true,
              walletId: wallet.walletId,
              priority: wallet.priority,
              walletWiseSlabConfigRequestList: [
                {
                  id: originalId,
                  minAmount: 0,
                  maxAmount: 0,
                  chargeSelector: wallet.chargeSelector,
                  percentageCharge:
                    wallet.chargeSelector === 101
                      ? wallet.percentageCharge || 0
                      : 0,
                  fixedChargeValue:
                    wallet.chargeSelector === 102
                      ? wallet.fixedChargeValue || 0
                      : 0,
                },
              ],
            };
          }
        }
      ),
      chargeSlabDeleteList: [...(formValue.chargeSlabDeleteList || [])],
    };

    // If we started with no-slab and switched to slab mode, add the initial no-slab ID to delete list
    if (
      this.initialNoSlabId &&
      !formValue.hasNoSlab &&
      !payload.chargeSlabDeleteList.includes(this.initialNoSlabId)
    ) {
      payload.chargeSlabDeleteList.push(this.initialNoSlabId);
    }

    if (
      this.editRawData &&
      this.editRawData.hasNoSlab === true &&
      !formValue.hasNoSlab && // now in slab mode
      this.editRawData.walletConfigResponseList
    ) {
      this.editRawData.walletConfigResponseList.forEach((wallet: any) => {
        if (wallet.walletWiseSlabConfigResponseList) {
          wallet.walletWiseSlabConfigResponseList.forEach((slab: any) => {
            if (
              slab.id &&
              slab.id !== -1 &&
              !payload.chargeSlabDeleteList.includes(slab.id)
            ) {
              payload.chargeSlabDeleteList.push(slab.id);
            }
          });
        }
      });
    }

    return payload;
  }

  prepareDisplayData(): string {
    const formValue = this.chargeForm.value;
    const selectedFeature = this.filteredFeatureCodeOptions.find(
      (f) => f.transactionFeatureCode === formValue.transactionFeatureCode
    );

    const displayDataObj = {
      title: `Transaction Amount Charge Slab - ${
        selectedFeature?.transactionFeatureDescription ||
        formValue.transactionFeatureCode
      }`,
      mode: this.isSlabMode ? 'Slab Mode' : 'No Slab Mode',
      wallets: [] as any[],
    };

    formValue.walletChargeSlabRequestList.forEach(
      (wallet: any, index: number) => {
        const walletData: any = {
          walletNumber: index + 1,
          walletName: wallet.walletName,
          priority: wallet.priority,
        };

        if (this.isSlabMode) {
          walletData.slabConfigs = wallet.slabConfigs.map(
            (slab: any, slabIndex: number) => {
              const config: any = {
                slabNumber: slabIndex + 1,
                chargeType: this.getChargeSelectorLabel(slab.chargeSelector),
              };

              if (slab.chargeSelector === 101) {
                config.percentageCharge = slab.percentageCharge || 0;
              } else if (slab.chargeSelector === 102) {
                config.fixedCharge = slab.fixedChargeValue || 0;
              }

              // Only include min/max in slab mode
              config.minAmount = slab.minAmount || 0;
              config.maxAmount = slab.maxAmount || 0;

              return config;
            }
          );
        } else {
          // No-slab mode - simplified structure
          walletData.chargeType = this.getChargeSelectorLabel(
            wallet.chargeSelector
          );

          if (wallet.chargeSelector === 101) {
            walletData.percentageCharge = wallet.percentageCharge || 0;
          } else if (wallet.chargeSelector === 102) {
            walletData.fixedCharge = wallet.fixedChargeValue || 0;
          }
        }

        displayDataObj.wallets.push(walletData);
      }
    );

    return JSON.stringify(displayDataObj, null, 2);
  }
  private getChargeSelectorLabel(selectorCode: number): string {
    const selector = this.chargeSelectors.find(
      (s) => s.selectorCode === selectorCode
    );
    return selector ? selector.selectorType : 'Unknown';
  }

  logValidationErrors(formGroup: FormGroup, path: string = '') {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      const currentPath = path ? `${path}.${key}` : key;

      if (control instanceof FormGroup) {
        this.logValidationErrors(control, currentPath);
      } else if (control instanceof FormArray) {
        control.controls.forEach((arrayControl, index) => {
          if (arrayControl instanceof FormGroup) {
            this.logValidationErrors(arrayControl, `${currentPath}[${index}]`);
          } else {
            if (arrayControl.invalid) {
            }
          }
        });
      } else {
        if (control?.invalid) {
        }
      }
    });
  }

  getPriorityOptions() {
    return Array.from({ length: this.walletList.length }, (_, i) => i + 1);
  }

  forceRevalidation() {
    this.walletChargeForms.controls.forEach((walletGroup, index) => {
      const group = walletGroup as FormGroup;
      const chargeSelectorControl = group.get('chargeSelector');

      chargeSelectorControl?.updateValueAndValidity({
        onlySelf: false,
        emitEvent: false,
      });
    });
    this.chargeForm.updateValueAndValidity({
      onlySelf: false,
      emitEvent: false,
    });
  }
  getChargeLabel(control: AbstractControl): string {
    if (!control) return 'Charge Value';
    const selector = control.get('chargeSelector')?.value;
    return selector === 101
      ? 'Percentage Charge '
      : selector === 102
      ? 'Fixed Charge '
      : 'Charge Value ';
  }

  private validateSlabConfigs(): boolean {
    if (!this.isSlabMode) return true;

    let isValid = true;
    this.walletChargeForms.controls.forEach((walletGroup, index) => {
      const slabArray = this.getSlabConfigs(index);
      if (slabArray.invalid) {
        isValid = false;
        slabArray.markAllAsTouched();
      }
    });
    return isValid;
  }
}
