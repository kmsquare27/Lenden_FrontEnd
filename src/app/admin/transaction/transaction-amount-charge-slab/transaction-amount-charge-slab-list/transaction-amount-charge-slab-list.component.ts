import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import {
  ITransactionAmountChargeSlabFilter,
  ITransactionAmountChargeSlab,
} from '../transaction-amount-charge-slab.model';
import { TransactionAmountChargeSlabService } from '../transaction-amount-charge-slab.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { UserType } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
  selector: 'app-transaction-amount-charge-slab-list',
  templateUrl: './transaction-amount-charge-slab-list.component.html',
  styleUrls: ['./transaction-amount-charge-slab-list.component.scss'],
})
export class TransactionAmountChargeSlabListComponent {
  queryModel: ITransactionAmountChargeSlabFilter =
    new ITransactionAmountChargeSlabFilter(0, 10);
  transactionAmountChargeSlabs: ITransactionAmountChargeSlab[] | any[] = [];
  isLoading = false;
  configSelectors: any = [];
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  // page = 1;
  totalSize = 0;

  userTypeOptions = [
    { userTypeCode: UserType.CUSTOMER, userTypeName: 'Customer' },
    { userTypeCode: UserType.MERCHANT, userTypeName: 'Merchant' },
    { userTypeCode: UserType.AGENT, userTypeName: 'Agent' },
    { userTypeCode: UserType.DISTRIBUTOR, userTypeName: 'Distributor' },
    { userTypeCode: UserType.DSR, userTypeName: 'DSR' },
    { userTypeCode: UserType.RETAIL_MERCHANT, userTypeName: 'Retail Merchant' },
  ];

  // Cascading filter data
  featuresByUserType: any[] = [];
  groupsByFeature: any[] = [];
  selectedUserType: number | null = null;
  selectedFeatureCode: string | null = null;

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    private chargeService: ChargeService,
    protected transactionAmountChargeSlabService: TransactionAmountChargeSlabService
  ) {}

  ngOnInit(): void {
    this.getConfigSelectors();
    this.getList();
  }

  protected getList() {
    this.isLoading = true;
    this.transactionAmountChargeSlabService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if (res && res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.transactionAmountChargeSlabs = [...res.data.data];
        }
        else {
          this.alertService.showErrorMessage(res?.responseMessage || 'Failed to load transaction amount charge slabs.')
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
        this.isLoading = false;
      },
    });
  }

  getConfigSelectors() {
    const model = new ITransactionAmountChargeSlabFilter(0, -1);
    this.chargeService.getFeatureCodeDropDown().subscribe({
      next: (res: any) => {
        this.configSelectors = res.data
          .filter((feature: any) => feature.isTransactionalFeature === true)
          .map((feature: any) => ({
            ...feature,
            displayName: `${feature.transactionFeatureName} (${feature.userTypeName})`,
          }));
      },
      error: (err: any) => {
        this.configSelectors = [];
      },
    });
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.transactionFeatureCode || this.queryModel.userType || this.queryModel.senderGroup) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.queryModel.userType = this.selectedUserType;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new ITransactionAmountChargeSlabFilter(0, 10);
    this.selectedUserType = null;
    this.selectedFeatureCode = null;
    this.featuresByUserType = [];
    this.groupsByFeature = [];

    this.getList();
    op.hide();
  }

  protected hasActiveFilters(): boolean {
    return !!(
      this.queryModel.transactionFeatureCode ||
      this.queryModel.userType ||
      this.queryModel.senderGroup
    );
  }

  // Cascading filter handlers
  onUserTypeFilterChange(userType: number | null): void {
    this.selectedUserType = userType;
    this.featuresByUserType = [];
    this.groupsByFeature = [];
    this.selectedFeatureCode = null;
    this.queryModel.transactionFeatureCode = null;

    if (userType) {
      this.loadFeaturesByUserType(userType);
    }
  }

  onFeatureFilterChange(featureCode: string | null): void {
    this.selectedFeatureCode = featureCode;
    this.groupsByFeature = [];
    this.queryModel.transactionFeatureCode = featureCode;

    if (featureCode) {
      this.loadGroupsByFeatureCode(featureCode);
    }
  }

  private loadFeaturesByUserType(userType: number): void {
    this.chargeService.getFeaturesByUserType(userType).subscribe({
      next: (res: any) => {
        this.featuresByUserType = (res.data.featureListResponses || []).map((feature: any) => ({
          ...feature,
          displayName: `${feature.transactionFeatureName} (${feature.transactionFeatureCode})`
        }));
      },
      error: (err: any) => {
        this.featuresByUserType = [];
        this.alertService.showErrorMessage('Failed to load features');
      },
    });
  }

  private loadGroupsByFeatureCode(featureCode: string): void {
    this.chargeService.getGroupByFeatureCode(featureCode).subscribe({
      next: (res: any) => {
        this.groupsByFeature = res.data || [];
      },
      error: (err: any) => {
        this.groupsByFeature = [];
        this.alertService.showErrorMessage('Failed to load groups');
      },
    });
  }

  navigateToEdit(amountChargeSlab: any): void {
    this.router.navigate(['./edit', amountChargeSlab.transactionFeatureCode], {
      relativeTo: this.activatedRoute,
      queryParams: {
        senderGroupCode: amountChargeSlab.senderGroupCode,
        receiverGroupCode: amountChargeSlab.receiverGroupCode
      }
    });
  }
}
