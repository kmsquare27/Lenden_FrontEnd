import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ConfirmationService,
  MessageService,
} from 'primeng/api';
import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { FraudService } from '../fraud.service';
import { ISuspiciousInfo, SuspiciousFilter } from '../fraud.model';

@Component({
    selector: 'app-suspicious-wallet-list',
    templateUrl: './suspicious-wallet-list.component.html',
    styleUrls: ['./suspicious-wallet-list.component.scss'],
    standalone: false
})
export class SuspiciousWalletListComponent implements OnInit {
  queryModel: SuspiciousFilter = new SuspiciousFilter();

  suspiciousWallets: any[] = [];
  isLoading = false;
  totalSize = 0;
  itemsPerPage = ITEMS_PER_PAGE;

  suspiciousWalletStatus = [
    { name: 'Action Taken', value: 2 },
    { name: 'Pending', value: 1 },
  ];

  maxFromDate: Date = new Date();
  minFromDate: Date | undefined;
  maxToDate: Date = new Date();
  minToDate: Date | undefined;
  transactionFeatures: any[] = [];

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected confirmationService: ConfirmationService,
    protected commonService: CommonService,
    protected fraudService: FraudService,
    protected messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.getList();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate!);
    this.minToDate = new Date(this.queryModel.fromDate!);
    this.minFromDate = new Date(this.queryModel.fromDate!);
  }

  protected getList() {
    this.fraudService.querySuspicious(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.suspiciousWallets = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate)
        .toISOString()
        .split('T')[0];
      this.queryModel.toDate = new Date(this.queryModel.toDate)
        .toISOString()
        .split('T')[0];
    }

    if (
      this.queryModel.userIdentity ||
      this.queryModel.userType ||
      this.queryModel.transactionFeatureCode ||
      this.queryModel.ruleId ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = {
      pageNumber: 0,
      pageSize: 10,
    };
    this.getList();
    op.hide();
  }

  protected delete(id: string) {
    this.confirmationService.confirm({
      message:
        'Are you sure that you want to delete this suspicious wallet entry?',
      header: 'Delete Suspicious Wallet',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: 'confirm-dialog__reject',
      acceptButtonStyleClass: 'confirm-dialog__accept',
      accept: () => {
        // Implement delete functionality
        this.alertService.showSuccessMessage();
      },
      reject: () => {
        this.alertService.showWarningMessage();
      },
    });
  }

  showDetailsDialog(wallet: any): void {
    this.router.navigate(
      ['/admin/fraud-management/suspicious-wallet-details', wallet.id],
      { state: { wallet } }
    );
  }
}
