import { Component, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { TransactionCategoryService } from '../../transaction-category/transaction-category.service';
import { TransactionFeatureService } from '../../transaction-feature/transaction-feature.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-auto-pay-policy-filter',
  templateUrl: './auto-pay-policy-filter.component.html',
  styleUrls: ['./auto-pay-policy-filter.component.scss'],
})
export class AutoPayPolicyFilterComponent {
  filterForm: FormGroup | null = null;
  @Output() filterEvent = new EventEmitter<any>();

  // Dropdown options
  transactionCategories: any[] = [];
  transactionFeatures: any[] = [];

  constructor(
    protected transactionCategoryService: TransactionCategoryService,
    protected transactionFeatureService: TransactionFeatureService,
    protected alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.initiateFilterForm();
    this.loadTransactionCategories();
    this.setupCategoryListener();
  }

  private initiateFilterForm() {
    this.filterForm = new FormGroup({
      transactionCategoryCode: new FormControl(null),
      transactionFeatureCode: new FormControl(null),
      transactionFeatureName: new FormControl(null),
      isActive: new FormControl(null),
      fromDate: new FormControl(null),
      toDate: new FormControl(null),
    });
  }

  private setupCategoryListener() {
    this.filterForm
      ?.get('transactionCategoryCode')
      ?.valueChanges.subscribe((categoryCode) => {
        if (categoryCode) {
          this.loadTransactionFeatures(categoryCode);
          // Reset transaction feature when category changes
          this.filterForm?.patchValue({
            transactionFeatureCode: null,
            transactionFeatureName: null,
          });
        } else {
          this.transactionFeatures = [];
          this.filterForm?.patchValue({
            transactionFeatureCode: null,
            transactionFeatureName: null,
          });
        }
      });
  }

  loadTransactionCategories(): void {
    this.transactionCategoryService.query().subscribe({
      next: (res: any) => {
        this.transactionCategories = res.data?.data || res.data || res;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  loadTransactionFeatures(categoryCode: string): void {
    this.transactionFeatureService
      .query({ transactionCategoryCode: categoryCode } as any)
      .subscribe({
        next: (res: any) => {
          this.transactionFeatures = res.data?.data || res.data || res;
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
        },
      });
  }

  onSubmit() {
    console.log(this.filterForm?.value);
    this.filterEvent.emit(this.filterForm?.value);
  }
}
