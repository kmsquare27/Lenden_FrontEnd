import { TempRequestService } from './../../../../core/services/temp-request.service';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TransactionConfigSelectorService } from '../../transaction-config-selector/transaction-config-selector.service';
import { TransactionMonthlyChargeSlabService } from '../transaction-monthly-charge-slab.service';
import { ITransactionMonthlyChargeSlabFilter } from '../transaction-monthly-charge-slab.model';

@Component({
    selector: 'app-transaction-monthly-charge-slab-form',
    templateUrl: './transaction-monthly-charge-slab-form.component.html',
    styleUrls: ['./transaction-monthly-charge-slab-form.component.scss'],
    standalone: false
})
export class TransactionMonthlyChargeSlabFormComponent {
  monthlyChargeSlabForm: FormGroup | any;

  monthlyChargeSlabDetails: any;
  isSaving = false;
  isEditMode = false;
  configSelectors: any = [];
  previousData: any;
  updatedData: any;
  remarksDetails: any;
  displayData: any;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private transactionConfigSelectorService: TransactionConfigSelectorService,
    private transactionMonthlyChargeSlabService: TransactionMonthlyChargeSlabService,
    private tempRequestService: TempRequestService
  ) { }

  ngOnInit(): void {
    this.getConfigSelectors();
    const id = this.activatedRoute.snapshot.params['id'] || null;
    if (id !== null) {
      this.getDetails(id);
      this.isEditMode = true;
    }
    this.initForm();
  }

  initForm() {
    this.monthlyChargeSlabForm = this.fb.group({
      id: [],
      monthlyTotalTransactionMinCount: ['', Validators.required],
      monthlyTotalTransactionMaxCount: ['', Validators.required],
      monthlyTotalTransactionMinAmount: ['', Validators.required],
      monthlyTotalTransactionMaxAmount: ['', Validators.required],
      chargeValueInPercent: ['', Validators.required],
      selectorCode: ['', Validators.required],
      // userType: ['1'],
      // groupCode: ['S9875'],
    });
  }

  getDetails(id: string | any): void {
    this.transactionMonthlyChargeSlabService.find(id)
      .subscribe({
        next: (res: any) => {
          this.initForm();
          this.monthlyChargeSlabDetails = res.body.data;
          console.log(this.monthlyChargeSlabDetails);
          this.updateForm(this.monthlyChargeSlabDetails);
        },
        error: (err: any) => console.log(err)
      })
  }

  updateForm(data: any) {
    this.monthlyChargeSlabForm.patchValue(data);
  }

  getConfigSelectors() {
    const model = new ITransactionMonthlyChargeSlabFilter(0, -1);
    this.transactionConfigSelectorService.query(model)
      .subscribe({
        next: (res: any) => {
          this.configSelectors = [...res.data.data];
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  getSelectorName(selectorCode: any) {
    return this.configSelectors.find((el : any) => el.selectorCode === selectorCode)?.selectorName;
  }

  loadData() {
    this.previousData = {
      monthlyTotalTransactionMinCount: this.monthlyChargeSlabDetails?.monthlyTotalTransactionMinCount,
      monthlyTotalTransactionMaxCount: this.monthlyChargeSlabDetails?.monthlyTotalTransactionMaxCount,
      monthlyTotalTransactionMinAmount: this.monthlyChargeSlabDetails?.monthlyTotalTransactionMinAmount,
      monthlyTotalTransactionMaxAmount: this.monthlyChargeSlabDetails?.monthlyTotalTransactionMaxAmount,
      chargeValueInPercent: this.monthlyChargeSlabDetails?.chargeValueInPercent,
      selectorName: this.getSelectorName(this.monthlyChargeSlabDetails?.selectorCode),
    };

    this.updatedData = {
      monthlyTotalTransactionMinCount: this.monthlyChargeSlabForm?.value?.monthlyTotalTransactionMinCount,
      monthlyTotalTransactionMaxCount: this.monthlyChargeSlabForm?.value?.monthlyTotalTransactionMaxCount,
      monthlyTotalTransactionMinAmount: this.monthlyChargeSlabForm?.value?.monthlyTotalTransactionMinAmount,
      monthlyTotalTransactionMaxAmount: this.monthlyChargeSlabForm?.value?.monthlyTotalTransactionMaxAmount,
      chargeValueInPercent: this.monthlyChargeSlabForm?.value?.chargeValueInPercent,
      selectorName: this.getSelectorName(this.monthlyChargeSlabForm?.value?.selectorCode),
    };
  }

  submit() {
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);
      console.log(this.updatedData);
      console.log(this.remarksDetails);
      if(this.remarksDetails.startsWith('F')) {
        this.transactionMonthlyChargeSlabService.update(this.monthlyChargeSlabForm?.value, this.displayData, this.remarksDetails).subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            this.router.navigate(['/admin', 'transaction-monthly-charge-slab'])
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          }
        })
      } else {
        this.alertService.showCommonAlertMessage("You haven't made any changes");
      }
    } else {
      this.remarksDetails = "New data has been created";
      delete this.monthlyChargeSlabForm?.value.id;
      this.transactionMonthlyChargeSlabService.create(this.monthlyChargeSlabForm?.value, this.displayData, this.remarksDetails).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          this.router.navigate(['/admin', 'transaction-monthly-charge-slab'])
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }
  }
}
