import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from '../../../../shared/services/alert.service';
import { ChargeService } from '../../../charges-fees/charge.service';
import { TransactionFeatureService } from '../../../transaction/transaction-feature/transaction-feature.service';
import { TransactionCategoryService } from '../../../transaction/transaction-category/transaction-category.service';
import { TransactionConfigSelectorService } from '../../../transaction/transaction-config-selector/transaction-config-selector.service';
import { TempRequestService } from '../../../../core/services/temp-request.service';
import { WhiteSpaceValidator } from '../../../../shared/common/common.validations';
import { catchError, forkJoin, of } from 'rxjs';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
interface Group {
  groupCode: string;
  groupName: string;
}
@Component({
    selector: 'app-bangla-qr-charge-fee-config-form',
    templateUrl: './bangla-qr-charge-fee-config-form.component.html',
    styleUrls: ['./bangla-qr-charge-fee-config-form.component.scss'],
    standalone: false
})
export class BanglaQrChargeFeeConfigFormComponent {
  configSelectorForm: FormGroup | any;
  transactionConfigSelector: any;
  isSaving = false;
  isEditMode = false;
  transactionCategories: any[] | any;
  transactionFeatures: any[] | any;
  channelTypes: any[] | any;
  groups: any;
  groupsreceiver: any;
  previousData: any;
  updatedData: any;
  remarksDetails: any;
  displayData: any;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private chargeService: ChargeService,
    protected transactionFeatureService: TransactionFeatureService,
    protected transactionCategoryService: TransactionCategoryService,
    private transactionConfigSelectorService: TransactionConfigSelectorService,
    protected tempRequestService: TempRequestService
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
      selectorName: [
        '',
        [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace],
      ],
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
      // features: this.chargeService.getFeatureCodeDropDown().pipe(catchError(error => of(error))),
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
      // this.transactionFeatures = [...res.features.data];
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
        // this.getTransactionCategories();
        this.getTransactionFeaturesByCategory(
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

  getTransactionCategories() {
    this.transactionCategoryService.query().subscribe({
      next: (res: any) => {
        this.transactionCategories = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getTransactionFeaturesByCategory(categoryCode: any) {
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

    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      this.displayData = JSON.stringify(this.updatedData);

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
              this.previousState();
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

      this.displayData = JSON.stringify(this.updatedData);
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

  previousState(): void {
    window.history.back();
  }
}
