import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { catchError, forkJoin, of, Subject, takeUntil } from 'rxjs';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ReconciliationService } from '../../../reconciliation/reconciliation.service';
import { SettlementConfigRateCardDetailsComponent } from '../settlement-config-rate-card-details/settlement-config-rate-card-details.component';
import { ISettlementConfigurationFilter, ISettlementConfigurationResponse } from '../settlement-configuration.model';
import { SettlementConfigurationService } from '../settlement-configuration.service';

@Component({
  selector: 'app-settlement-configuration-list',
  templateUrl: './settlement-configuration-list.component.html',
  styleUrls: ['./settlement-configuration-list.component.scss'],
  providers: [DialogService],
  standalone: false,
})
export class SettlementConfigurationListComponent implements OnInit, OnDestroy {
  private $unsubscribe = new Subject<void>();
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  queryModel: ISettlementConfigurationFilter = new ISettlementConfigurationFilter(0, 10);
  configurationList: ISettlementConfigurationResponse[] = [];
  loading = false;
  totalSize = 0;
  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: any = {};

  transactionFeatures: any[] = [];
  glAccounts: any[] = [];

  // Pagination
  itemsPerPage = ITEMS_PER_PAGE;
  formattedRateCard: any = null;

  // Status options
  readonly status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private reconciliationService: ReconciliationService,
    private settlementConfigurationService: SettlementConfigurationService,
    private dialogService: DialogService
  ) {
    this.initializeTableConfig();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'settlement-configuration-list',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '60px',
          dataType: 'text',
        },
        {
          field: 'configurationName',
          header: 'Configuration Name',
          width: '200px',
          dataType: 'text',
        },
        {
          field: 'description',
          header: 'Description',
          width: '200px',
          dataType: 'text',
        },
        {
          field: 'transactionFeatureCode',
          header: 'Feature Code',
          width: '180px',
          dataType: 'custom',
          templateRef: 'transactionFeatureCode',
        },
        {
          field: 'liabilityAccountName',
          header: 'Liability Account',
          width: '180px',
          dataType: 'text',
        },
        {
          field: 'tcsAccountName',
          header: 'TCS Account',
          width: '180px',
          dataType: 'text',
        },
        {
          field: 'status',
          header: 'Status',
          width: '100px',
          dataType: 'badge',
          badgeSeverityMap: {
            true: 'success',
            false: 'danger',
          },
        },
        {
          field: 'createdBy',
          header: 'Created By',
          width: '130px',
          dataType: 'text',
        },
        {
          field: 'createdDate',
          header: 'Created Date',
          width: '150px',
          dataType: 'date',
        },
        {
          field: 'updatedBy',
          header: 'Updated By',
          width: '130px',
          dataType: 'text',
        },
        {
          field: 'updatedDate',
          header: 'Updated Date',
          width: '150px',
          dataType: 'date',
        },
      ],
      features: {
        create: true,
        filter: true,
      },
      actions: [
        {
          id: 'edit',
          icon: 'fa-regular fa-pen-to-square',
          label: 'Edit',
          severity: 'secondary',
          variant: 'text',
        },
      ],
      emptyMessage: 'No settlement configurations found.',
      card: {
        enabled: true,
        title: 'Settlement Configuration List',
      },
    };
  }

  private loadDropdowns(): void {
    forkJoin({
      features: this.reconciliationService.getFeatureCodeDropDown().pipe(catchError(() => of({ data: [] }))),
      glAccounts: this.reconciliationService.getAllGlAccounts().pipe(catchError(() => of({ data: [] }))),
    })
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe((response: any) => {
        this.transactionFeatures = response.features.data || [];
        this.glAccounts = response.glAccounts.data || [];
      });
  }

  ngOnInit(): void {
    this.loadDropdowns();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad':
        if (event.event) {
          this.queryModel = {
            ...this.commonService.getPaginationQuery(event.event, this.queryModel),
          };
          this.getList();
        }
        break;

      case 'create':
        this.router.navigate(['create'], { relativeTo: this.activatedRoute });
        break;

      case 'filter':
        if (event.event) {
          this.toggleAdvancedFilter(event.event);
        }
        break;

      case 'action':
        if (event.action === 'edit' && event.data) {
          this.router.navigate(['edit', (event.data as any).id], {
            relativeTo: this.activatedRoute,
          });
        }
        break;
    }
  }

  toggleAdvancedFilter(event: Event): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'featureCode',
          label: 'Feature Code',
          type: 'select',
          placeholder: 'Select Feature',
          options: this.transactionFeatures.map((feature: any) => ({
            label: feature.transactionFeatureDescription,
            value: feature.transactionFeatureCode,
          })),
        },
        {
          key: 'configurationName',
          label: 'Configuration Name',
          type: 'text',
          placeholder: 'Enter Configuration Name',
        },
      ];
    }
    this.advancedFilter.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const filters = event.filters;
    this.queryModel.featureCode = filters['featureCode'] ?? null;
    this.queryModel.configurationName = filters['configurationName'] ?? null;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset(): void {
    const currentPageSize = this.queryModel.pageSize;
    this.queryModel = new ISettlementConfigurationFilter(0, currentPageSize);
    this.getList();
  }

  private getList(): void {
    this.loading = true;

    this.settlementConfigurationService
      .getSettlementConfigurationList(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            this.configurationList = res.data.data.map((item: ISettlementConfigurationResponse, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            }));
            this.settlementConfigurationService.mapAccountsNames(this.configurationList, this.glAccounts);
          } else {
            this.configurationList = [];
            this.totalSize = 0;
            this.alertService.showCommonAlertMessage(
              res.responseMessage || 'Failed to load settlement configurations',
              'ERROR'
            );
          }
        },
        error: () => {
          this.loading = false;
          this.configurationList = [];
          this.totalSize = 0;
          this.alertService.showCommonAlertMessage('Failed to load settlement configurations', 'ERROR');
        },
      });
  }

  showRateCard(event: Event, rateCard: string): void {
    event.stopPropagation();

    try {
      if (rateCard && rateCard.trim() !== '' && rateCard !== '{}') {
        const parsedRateCard = JSON.parse(rateCard);

        // Map account names for all nested objects in the rate card
        this.mapRateCardAccountNames(parsedRateCard);

        this.formattedRateCard = parsedRateCard;
        this.dialogService.open(SettlementConfigRateCardDetailsComponent, {
          header: 'Rate Card Details',
          width: '50%',
          data: { rateCard: this.formattedRateCard },
          baseZIndex: 10000,
          contentStyle: { 'max-height': '500px', overflow: 'auto' },
        });
      }
    } catch {
      this.alertService.showCommonAlertMessage('Invalid rate card format', 'ERROR');
    }
  }

  private mapRateCardAccountNames(rateCard: any): void {
    // Helper function to map account name for a given object
    const mapAccountName = (obj: any) => {
      if (obj && obj.account) {
        const account = this.glAccounts.find((acc) => acc.id === +obj.account);
        obj.accountName = account?.name || '-';
      }
    };

    // Map account names for all possible rate card structures
    if (rateCard.debitFromLiabilityAccount) {
      mapAccountName(rateCard.debitFromLiabilityAccount);
    }

    if (rateCard.creditToTCSAccount) {
      mapAccountName(rateCard.creditToTCSAccount);
    }

    // Handle preSettlement section
    if (rateCard.preSettlement) {
      Object.keys(rateCard.preSettlement).forEach((key) => {
        mapAccountName(rateCard.preSettlement[key]);
      });
    }

    // Handle postSettlement section
    if (rateCard.postSettlement) {
      Object.keys(rateCard.postSettlement).forEach((key) => {
        mapAccountName(rateCard.postSettlement[key]);
      });
    }

    // Handle any other nested objects
    Object.keys(rateCard).forEach((key) => {
      if (
        typeof rateCard[key] === 'object' &&
        rateCard[key] !== null &&
        !['preSettlement', 'postSettlement', 'debitFromLiabilityAccount', 'creditToTCSAccount'].includes(key)
      ) {
        mapAccountName(rateCard[key]);
      }
    });
  }
}
