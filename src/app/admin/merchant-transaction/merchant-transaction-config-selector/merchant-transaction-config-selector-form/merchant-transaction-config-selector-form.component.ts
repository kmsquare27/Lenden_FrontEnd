import { TempRequestService } from './../../../../core/services/temp-request.service';
import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { catchError, count, forkJoin, of } from 'rxjs';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantTransactionCategoryService } from '../../merchant-transaction-category/merchant-transaction-category.service';
import { MerchantTransactionFeatureService } from '../../merchant-transaction-feature/merchant-transaction-feature.service';
import { MerchantTransactionLimitConfigService } from '../../merchant-transaction-limit-configuration/merchant-transaction-limit-config.service';
import { MerchantTransactionConfigSelectorService } from '../merchant-transaction-config-selector.service';

interface Group {
  groupCode: string;
  groupName: string;
}
@Component({
    selector: 'app-merchant-transaction-config-selector-form',
    templateUrl: './merchant-transaction-config-selector-form.component.html',
    styleUrls: ['./merchant-transaction-config-selector-form.component.scss'],
    standalone: false
})
export class MerchantTransactionConfigSelectorFormComponent {
  configSelectorForm: FormGroup | any;
  transactionConfigSelector: any;
  isSaving = false;
  isEditMode = false;
  transactionCategories: any[] | any;
  transactionFeatures: any[] | any;
  channelTypes: any[] | any;
  groups: any[] | any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  groupsreceiver: any[] | any;
  uniqueGroups: any[] | any;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private chargeService: MerchantTransactionLimitConfigService,
    protected transactionFeatureService: MerchantTransactionFeatureService,
    protected transactionCategoryService: MerchantTransactionCategoryService,
    private transactionConfigSelectorService: MerchantTransactionConfigSelectorService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.getDropDowns();
    const id = this.activatedRoute.snapshot.params['id'] || null;
    if (id !== null) {
      this.getDetails(id);
      this.isEditMode = true;
    } else {
      this.initForm();
    }
  }

  initForm() {
    this.configSelectorForm = this.fb.group({
      id: [],
      selectorName: ['', Validators.required],
      transactionFeatureCode: ['', Validators.required],
      transactionCategoryCode: ['', Validators.required],
      senderGroupCode: ['', Validators.required],
      receiverGroupCode: ['', Validators.required],
      channelType: ['', Validators.required],
    });
  }

  private getDropDowns() {
    forkJoin({
      categories: this.chargeService
        .getCategoryCodeDropDown()
        .pipe(catchError((error) => of(error))),
      // features: this.transactionFeatureService.query().pipe(catchError(error => of(error))),
      groups: this.chargeService
        .getGroupListDrowpDown()
        .pipe(catchError((error) => of(error))),
      groups2: this.chargeService
        .getGroupListDrowpDown2()
        .pipe(catchError((error) => of(error))),
      channelTypes: this.transactionConfigSelectorService
        .channelTypes()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.transactionCategories = [...res.categories.data];
      // this.transactionFeatures = [...res.features.data.data];
      this.groups = [...res.groups.data];
      this.groupsreceiver = [...res.groups.data, ...res.groups2.data];
      const uniqueGroupsMap = new Map<string, Group>();
      this.groupsreceiver.forEach((group: Group) => {
        uniqueGroupsMap.set(group.groupCode, group);
      });
      const uniqueGroups: Group[] = Array.from(uniqueGroupsMap.values());
      this.groupsreceiver = uniqueGroups;
      this.channelTypes = [...res.channelTypes.body.data];
    });
  }

  getDetails(id: string | any): void {
    this.transactionConfigSelectorService.find(id).subscribe({
      next: (res: any) => {
        this.initForm();
        this.transactionConfigSelector = res.body.data;

        this.getMerchantTransactionCategories();
        this.getMerchantTransactionFeaturesByCategory(
          this.transactionConfigSelector.transactionCategoryCode
        );
        this.getChannelTypes();
        this.updateForm(this.transactionConfigSelector);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }
  updateForm(data: any) {
    this.configSelectorForm.patchValue(data);
  }

  getMerchantTransactionCategories() {
    this.transactionCategoryService.query().subscribe({
      next: (res: any) => {
        this.transactionCategories = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getMerchantTransactionFeaturesByCategory(categoryCode: any) {
    this.transactionFeatureService.queryByCategory(categoryCode).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.transactionFeatures = [...res?.body?.data];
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
  getChannelTypes() {
    this.transactionConfigSelectorService.channelTypes().subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.channelTypes = [...res?.body?.data];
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

  getTransactionCategoryName(transactionCategoryCode: any) {
    return this.transactionCategories.find(
      (el: any) => el.transactionCategoryCode === transactionCategoryCode
    )?.transactionCategoryName;
  }

  getTransactionFeatureName(transactionFeatureCode: any) {
    return this.transactionFeatures.find(
      (el: any) => el.transactionFeatureCode === transactionFeatureCode
    )?.transactionFeatureName;
  }

  getGroupName(groupCode: any) {
    return this.groups.find((el: any) => el.groupCode === groupCode)?.groupName;
  }

  loadData() {
    this.previousData = {
      selectorName: this.transactionConfigSelector?.selectorName,
      transactionCategoryName: this.getTransactionCategoryName(
        this.transactionConfigSelector?.transactionCategoryCode
      ),
      transactionFeatureName:
        this.previousData?.transactionFeatureName ||
        this.getTransactionFeatureName(
          this.transactionConfigSelector?.transactionFeatureCode
        ),
      senderGroupName: this.getGroupName(
        this.transactionConfigSelector?.senderGroupCode
      ),
      receiverGroupName: this.getGroupName(
        this.transactionConfigSelector?.receiverGroupCode
      ),
      channelType: this.transactionConfigSelector?.channelType,
    };

    this.updatedData = {
      selectorName: this.configSelectorForm?.value.selectorName,
      transactionCategoryName: this.getTransactionCategoryName(
        this.configSelectorForm?.value.transactionCategoryCode
      ),
      transactionFeatureName: this.getTransactionFeatureName(
        this.configSelectorForm?.value.transactionFeatureCode
      ),
      senderGroupName: this.getGroupName(
        this.configSelectorForm?.value.senderGroupCode
      ),
      receiverGroupName: this.getGroupName(
        this.configSelectorForm?.value.receiverGroupCode
      ),
      channelType: this.configSelectorForm?.value.channelType,
    };
  }

  submit() {
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      if (this.remarksDetails.startsWith('F')) {
        this.transactionConfigSelectorService
          .update(
            this.configSelectorForm?.value,
            this.displayData,
            this.remarksDetails
          )
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              this.router.navigate([
                '/admin',
                'merchant-transaction-config-selector',
              ]);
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
      delete this.configSelectorForm?.value.id;
      this.transactionConfigSelectorService
        .create(
          this.configSelectorForm?.value,
          this.displayData,
          this.remarksDetails
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate([
              '/admin',
              'merchant-transaction-config-selector',
            ]);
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
}
