import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LimitConfigService } from '../../limit-configuration/limit-config.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MerchantGroupService } from '../../merchant-group/merchant-group.service';
import { IMerchantGroupFilter } from '../../merchant-group/merchant-group.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { LazyLoadEvent } from 'primeng/api';
import { TrasactionFeatureMappingService } from '../trasaction-feature-mapping.service';
import { ActivatedRoute, Router } from '@angular/router';
import { DisputeService } from '../../dispute-management/dispute.service';

interface CategoryItem {
  transactionCategoryName: string;
  transactionCategoryCode: string;
}

interface FeatureItem {
  transactionFeatureName: string;
  transactionFeatureCode: string;
}

@Component({
  selector: 'app-create-mapping',
  templateUrl: './create-mapping.component.html',
  styleUrls: ['./create-mapping.component.scss'],
  standalone: false,
})
export class CreateMappingComponent implements OnInit {
  mappingForm: FormGroup;
  transactionFeatureCodeList: any[] = [];
  transactionCategoryCodeList: any[] = [];

  queryModel: IMerchantGroupFilter = new IMerchantGroupFilter(0, 10);
  groupList: any[] = [];
  totalSize = 0;
  isEditMode = false;
  mappingId: string | null = null;
  createBy: string | null = null;

  constructor(
    private fb: FormBuilder,
    private transactionFeatureService: TransactionFeatureService,
    private alertService: AlertService,
    private limitService: LimitConfigService,
    private merchantGroupService: MerchantGroupService,
    private commonService: CommonService,
    private transactionMappingService: TrasactionFeatureMappingService,
    private route: ActivatedRoute,
    private router: Router,
    private disputeService: DisputeService
  ) {
    this.mappingForm = this.fb.group({
      paymentCode: ['', Validators.required],
      paymentName: ['', Validators.required],
      transactionCategory: [null, Validators.required],
      feature: [null, Validators.required],
      group: [null, Validators.required],
    });
  }
  private getDropDowns(): Promise<any> {
    return new Promise((resolve, reject) => {
      forkJoin({
        categoryCode: this.limitService
          .getCategoryCodeDropDown()
          .pipe(catchError((error) => of(error))),
        featureCode: this.limitService
          .getFeatureCodeDropDown()
          .pipe(catchError((error) => of(error))),
      }).subscribe({
        next: (res: any) => {
          // Map category data
          this.transactionCategoryCodeList = res.categoryCode.data.map(
            (item: CategoryItem) => ({
              label: item.transactionCategoryName,
              value: item.transactionCategoryCode,
            })
          );

          // Map feature data
          this.transactionFeatureCodeList = res.featureCode.data.map(
            (item: FeatureItem) => ({
              label: item.transactionFeatureName,
              value: item.transactionFeatureCode,
            })
          );

          // Add empty option
          this.transactionCategoryCodeList.unshift({
            label: 'Select category',
            value: null,
          });
          this.transactionFeatureCodeList.unshift({
            label: 'Select feature',
            value: null,
          });

          resolve(true);
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(
            err.error.responseCode,
            err.error.responseMessage
          );
        },
      });
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.mappingId = params['id'];
      this.isEditMode = !!this.mappingId;

      if (this.isEditMode) {
        this.loadMappingData();
      }
    });

    this.getDropDowns();
    this.setupCategoryListener();
    this.getList();
    this.fetchAccountAndSetRole();
  }
  loadMappingData(): void {
    if (!this.mappingId) return;

    this.transactionMappingService.getMappingById(this.mappingId).subscribe({
      next: (response) => {
        if (response.responseCode === 'S100000') {
          const mapping = response.data;
          this.mappingForm.patchValue({
            paymentCode: mapping.paymentCode,
            paymentName: mapping.paymentName,
            transactionCategory: mapping.categoryCode,
            feature: mapping.featureCode,
            group: mapping.groupCode,
          });
        } else {
          this.alertService.showCommonAlertMessage(
            response.responseMessage,
            response.responseCode
          );
        }
      },
      error: (error) => {
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Failed to load mapping',
          error.error?.responseCode || 'E000000'
        );
      },
    });
  }
  private fetchAccountAndSetRole(): void {
    this.disputeService.fetchAccount().subscribe({
      next: (account) => {
        this.createBy = account.data?.username;
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(err);
      },
    });
  }

  private setupCategoryListener(): void {
    const categoryControl = this.mappingForm.get('transactionCategory');
    if (categoryControl) {
      categoryControl.valueChanges.subscribe((value) => {
        if (value) {
          this.getTransactionFeaturesByCategory(value);
        }
      });
    }
  }

  // Update feature fetch method
  getTransactionFeaturesByCategory(categoryCode: string) {
    this.transactionFeatureService.queryByCategory(categoryCode).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.transactionFeatureCodeList = res.body.data.map(
            (item: FeatureItem) => ({
              label: item.transactionFeatureName,
              value: item.transactionFeatureCode,
            })
          );
          this.transactionFeatureCodeList.unshift({
            label: 'Select feature',
            value: null,
          });
        } else {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }
  protected getList() {
    this.merchantGroupService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.groupList = res.body.data.data.map((group: any) => ({
          label: group.groupName,
          value: group.groupCode,
        }));
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  onSubmit() {
    if (this.mappingForm.valid) {
      const formValues = this.mappingForm.value;

      // Find selected category, feature, and group objects
      const selectedCategory = this.transactionCategoryCodeList.find(
        (item) => item.value === formValues.transactionCategory
      );
      const selectedFeature = this.transactionFeatureCodeList.find(
        (item) => item.value === formValues.feature
      );
      const selectedGroup = this.groupList.find(
        (item) => item.value === formValues.group
      );

      const data = {
        paymentCode: formValues.paymentCode,
        paymentName: formValues.paymentName,
        categoryName: selectedCategory?.label || '',
        categoryCode: formValues.transactionCategory,
        featureName: selectedFeature?.label || '',
        featureCode: formValues.feature,
        groupCode: formValues.group,
        groupName: selectedGroup?.label || '',
        createdBy: this.createBy,
        isActive: true,
      };

      const observable =
        this.isEditMode && this.mappingId
          ? this.transactionMappingService.updateMapping(this.mappingId, data)
          : this.transactionMappingService.createMapping(data);

      observable.subscribe({
        next: (response: any) => {
          if (response.body?.responseCode === 'S100000') {
            this.alertService.showCommonAlertMessage(
              response.body.responseMessage,
              response.body.responseCode
            );
            this.router.navigate(['admin/transaction-feature-mapping/list']);
          } else {
            this.alertService.showCommonAlertMessage(
              response.body?.responseMessage || 'Unknown error occurred',
              response.body?.responseCode || 'E000000'
            );
          }
        },
        error: (error: any) => {
          this.alertService.showCommonAlertMessage(
            error.error?.responseMessage || 'An error occurred',
            error.error?.responseCode || 'E000000'
          );
        },
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['admin/transaction-feature-mapping/list']);
  }
}
