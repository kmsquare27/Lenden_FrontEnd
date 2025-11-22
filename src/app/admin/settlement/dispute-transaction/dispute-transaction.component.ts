import { Component, ViewChild, OnInit, OnDestroy } from '@angular/core';
import saveAs from 'file-saver';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { catchError, forkJoin, of, Subject, takeUntil } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { ConfirmationDialogService } from 'src/app/shared/services/confirmation-dialog.service';

import { formatNumberWithFourDecimals } from '../../../shared/common/common.constant';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { AlertService } from '../../../shared/services/alert.service';
import { CommonService } from '../../../shared/services/common.service';
import { ChargeService } from '../../charges-fees/charge.service';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';
import { DisputeDetailsListDialogueComponent } from '../dispute-details-list-dialogue/dispute-details-list-dialogue.component';
import { IDisputeTransactionFilter } from '../settlement.model';
import { SettlementService } from '../settlement.service';

@Component({
  selector: 'app-dispute-transaction',
  templateUrl: './dispute-transaction.component.html',
  styleUrls: ['./dispute-transaction.component.scss'],
  standalone: false,
})
export class DisputeTransactionComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: IDisputeTransactionFilter = new IDisputeTransactionFilter(0, 10);
  disputeList: any[] = [];
  totalSize: number = 0;
  loading: boolean = false;
  isExporting: boolean = false;
  isResolving: boolean = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  // Advanced filter
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  // Memory management
  private $unsubscribe = new Subject<void>();
  ref: DynamicDialogRef | undefined;
  displayData: any;
  remarksDetails: any;
  transactionCategories: any[] = [];
  transactionFeatures: any[] = [];

  constructor(
    private settlementService: SettlementService,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationDialogService: ConfirmationDialogService,
    public dialogService: DialogService,
    private chargeService: ChargeService,
    protected transactionFeatureService: TransactionFeatureService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getDropDowns();
    this.getDisputeTransaction();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'dispute-transaction-table',
      columns: [
        { field: 'rowIndex', header: 'SL', bodyClass: 'min-w-[80px]', filterable: false },
        { field: 'userIdentity', header: 'User', bodyClass: 'min-w-[150px]', filterable: false },
        {
          field: 'transactionRefNo',
          header: 'Transaction Ref No',
          bodyClass: 'min-w-[220px]',
          truncate: true,
          truncateLength: 20,
          copyable: true,
          filterable: false,
        },
        {
          field: 'transactionFeatureName',
          header: 'Features Name',
          bodyClass: 'min-w-[200px]',
          truncate: true,
          truncateLength: 20,
          filterable: false,
        },
        {
          field: 'transactionCategoryName',
          header: 'Category',
          bodyClass: 'min-w-[200px]',
          truncate: true,
          truncateLength: 25,
          filterable: false,
        },
        {
          field: 'transactionAmountFormatted',
          header: 'Amount',
          bodyClass: 'min-w-[150px] text-right',
          filterable: false,
        },
        {
          field: 'transactionDate',
          header: 'Date',
          bodyClass: 'min-w-[120px]',
          dataType: 'date',
          dateDisplayMode: 'date-only',
          filterable: false,
        },
        {
          field: 'transactionStatus',
          header: 'Status',
          bodyClass: 'min-w-[220px]',
          dataType: 'status',
          badgeRounded: true,
        },
      ],
      features: {
        filter: true,
        showFilterChips: true,
        export: true,
        rowHover: true,
        frozenActionColumn: true,
        alignFrozenActionColumn: 'right',
      },
      actions: [
        {
          id: 'approve',
          label: 'Approve',
          icon: 'pi pi-check',
          severity: 'success',
          variant: 'text',
          showLabel: false,
        },
        {
          id: 'decline',
          label: 'Decline',
          icon: 'pi pi-times',
          severity: 'danger',
          variant: 'text',
          showLabel: false,
        },
        {
          id: 'view',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'transactionRefNo',
      lazy: true,
      emptyMessage: 'No dispute transactions found.',
      card: { enabled: true, title: 'Dispute Transaction' },
    };
  }

  private getDisputeTransaction() {
    this.loading = true;
    this.settlementService
      .getDisputeTransaction(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.body.data.currentPage;
            this.queryModel.pageSize = res.body.data.pageSize;
            this.totalSize = res.body.data.totalItems;

            // Transform data with row index and formatted fields
            this.disputeList = res.body.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
              transactionAmountFormatted: this.formatNumberWithFourDecimals(item.transactionAmount),
            }));
          } else {
            this.alertService.showAlertMessage(res.body.responseCode, res.body.responseMessage);
          }
        },
        error: () => {
          this.loading = false;
        },
      });
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        this.queryModel = {
          ...this.commonService.getPaginationQuery(lazyEvent as any, this.queryModel),
        };
        this.getDisputeTransaction();
        break;
      }

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'export':
        this.exportDisputeTransaction();
        break;

      case 'action':
        if (event.action === 'approve') {
          this.approveDispute(event.data);
        } else if (event.action === 'decline') {
          this.declineDispute(event.data);
        } else if (event.action === 'view') {
          this.viewDetails(event.data.transactionRefNo);
        }
        break;

      case 'filterRemove':
        if (event.filterKey === 'transactionRefNo') {
          this.queryModel.transactionRefNo = null;
        }
        if (event.filterKey === 'transactionCategoryCode') {
          this.queryModel.transactionCategoryCode = null;
          this.transactionFeatures = [];
        }
        if (event.filterKey === 'transactionFeatureCode') {
          this.queryModel.transactionFeatureCode = null;
        }
        this.advancedFilter.removeFilter(event.filterKey!);
        this.queryModel.pageNumber = 0;
        this.getDisputeTransaction();
        break;

      case 'clearFilters':
        this.queryModel = new IDisputeTransactionFilter(0, this.queryModel.pageSize);
        this.transactionFeatures = [];
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        break;
    }
  }

  private viewDetails(transactionRefNo: string): void {
    // Navigate or open details
    window.location.href = `/admin/settlement/dispute-details/${transactionRefNo}`;
  }

  exportDisputeTransaction() {
    if (this.isExporting) return;

    this.isExporting = true;
    const originalPageSize = this.queryModel.pageSize;
    this.queryModel.pageSize = -1;

    this.settlementService
      .downloadDisputeTransaction(this.queryModel)
      .pipe(
        takeUntil(this.$unsubscribe),
        finalize(() => {
          this.isExporting = false;
          this.queryModel.pageSize = originalPageSize;
        })
      )
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
        },
      });
  }

  private downloadFile(res: any) {
    const fileName = `Dispute Transaction Report ${new Date().toISOString().split('T')[0]}`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/xlsx',
    });
    saveAs(file);
  }

  approveDispute(transaction: any) {
    this.confirmationDialogService.confirm({
      message: `Are you sure you want to approve this dispute for transaction ${transaction.transactionRefNo}?`,
      header: 'Confirm Dispute Approval',
      acceptButtonProps: {
        label: 'Yes, Approve',
        icon: 'pi pi-check',
        severity: 'success',
      },
      accept: () => {
        this.resolveDispute(transaction, true);
      },
    });
  }

  declineDispute(transaction: any) {
    this.confirmationDialogService.confirm({
      message: `Are you sure you want to decline this dispute for transaction ${transaction.transactionRefNo}?`,
      header: 'Confirm Dispute Decline',
      acceptButtonProps: {
        label: 'Yes, Decline',
        icon: 'pi pi-times',
        severity: 'danger',
      },
      accept: () => {
        this.resolveDispute(transaction, false);
      },
    });
  }

  private resolveDispute(transaction: any, isSuccess: boolean): void {
    if (this.isResolving) return;

    this.isResolving = true;

    const disputeData = {
      transactionRefNo: transaction.transactionRefNo,
      isSuccess: isSuccess,
      userIdentity: transaction.userIdentity,
      transactionAmount: transaction.transactionAmount,
      transactionDate: transaction.transactionDate,
      featureCategoryCode: transaction.transactionCategoryCode,
      featureCode: transaction.transactionFeatureCode,
    };

    this.displayData = JSON.stringify(disputeData, null, 2);
    this.remarksDetails = isSuccess
      ? `Dispute approved for transaction ${transaction.transactionRefNo} by user ${transaction.userIdentity}`
      : `Dispute declined for transaction ${transaction.transactionRefNo} by user ${transaction.userIdentity}`;

    this.settlementService
      .disputeResolve(
        {
          transactionRefNo: transaction.transactionRefNo,
          isSuccess: isSuccess,
          featureCategoryCode: transaction.transactionCategoryCode,
          featureCode: transaction.transactionFeatureCode,
        },
        this.displayData,
        this.remarksDetails
      )
      .pipe(
        takeUntil(this.$unsubscribe),
        finalize(() => {
          this.isResolving = false;
        })
      )
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showSuccessMessage(res.body.responseMessage);
            this.getDisputeTransaction();
          } else {
            this.alertService.showAlertMessage(res.body.responseCode, res.body.responseMessage);
          }
        },
        error: () => {
          this.alertService.showErrorMessage('Failed to resolve dispute.', 'ERROR');
        },
      });
  }

  // private resolveDispute(transaction: any, isSuccess: boolean) {
  //   if (this.isResolving) return;

  //   this.isResolving = true;
  //   const data = {
  //     transactionRefNo: transaction.transactionRefNo,
  //     isSuccess: isSuccess,
  //   };

  //   this.displayData = JSON.stringify(data);
  //   this.remarksDetails = isSuccess
  //     ? `Dispute approved for transaction ${transaction.transactionRefNo}`
  //     : `Dispute declined for transaction ${transaction.transactionRefNo}`;

  //   this.settlementService
  //     .disputeResolve(data, this.displayData, this.remarksDetails)
  //     .subscribe({
  //       next: (res: any) => {
  //         if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
  //           this.alertService.showSuccessMessage(
  //             res.body.responseCode,
  //             res.body.responseMessage
  //           );
  //         } else {
  //           this.alertService.showResponseAlert(
  //             res.body.responseCode,
  //             res.body.responseMessage
  //           );
  //         }
  //       },
  //       error: (err: any) => {
  //         this.alertService.showErrorMessage('Error resolving dispute');
  //       },
  //       complete: () => {
  //         this.isResolving = false;
  //       },
  //     });
  // }

  show(content: string, header: string) {
    this.ref = this.dialogService.open(DisputeDetailsListDialogueComponent, {
      data: {
        content: content,
      },
      header: header,
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }

  private getDropDowns() {
    forkJoin({
      categories: this.chargeService.getCategoryCodeDropDown().pipe(catchError(() => of({ data: [] }))),
    })
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe((res: any) => {
        this.transactionCategories = res.categories.data || [];
      });
  }

  getTransactionFeaturesByCategory(categoryCode: any) {
    if (categoryCode != null) {
      this.transactionFeatureService
        .queryByCategory(categoryCode)
        .pipe(takeUntil(this.$unsubscribe))
        .subscribe({
          next: (res: any) => {
            if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.transactionFeatures = res.body.data || [];
            } else {
              this.alertService.showAlertMessage(res.body.responseCode, res.body.responseMessage);
            }
          },
          error: () => {
            this.alertService.showErrorMessage('Failed to load transaction features.', 'ERROR');
          },
        });
    } else {
      this.transactionFeatures = [];
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'transactionRefNo',
          label: 'Transaction Reference No',
          type: 'text',
          placeholder: 'Filter by transaction reference no',
        },
        {
          key: 'transactionCategoryCode',
          label: 'Transaction Category',
          type: 'select',
          options: this.transactionCategories.map((cat) => ({
            label: cat.transactionCategoryName,
            value: cat.transactionCategoryCode,
          })),
        },
        {
          key: 'transactionFeatureCode',
          label: 'Transaction Feature',
          type: 'select',
          options: this.transactionFeatures.map((feat) => ({
            label: feat.transactionFeatureDescription,
            value: feat.transactionFeatureCode,
          })),
        },
      ];

      this.initialFilterValues = {
        transactionRefNo: this.queryModel.transactionRefNo || null,
        transactionCategoryCode: this.queryModel.transactionCategoryCode || null,
        transactionFeatureCode: this.queryModel.transactionFeatureCode || null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.transactionRefNo = f['transactionRefNo'] ?? null;
    this.queryModel.transactionCategoryCode = f['transactionCategoryCode'] ?? null;
    this.queryModel.transactionFeatureCode = f['transactionFeatureCode'] ?? null;

    if (f['transactionCategoryCode']) {
      this.getTransactionFeaturesByCategory(f['transactionCategoryCode']);
    }

    this.queryModel.pageNumber = 0;
    this.getDisputeTransaction();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new IDisputeTransactionFilter(0, this.queryModel.pageSize);
    this.transactionFeatures = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getDisputeTransaction();
  }
}
