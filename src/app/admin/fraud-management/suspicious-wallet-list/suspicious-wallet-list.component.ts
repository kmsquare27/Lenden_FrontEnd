import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, LazyLoadEvent, MessageService } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { FraudService } from '../fraud.service';
import { ISuspiciousInfo, SuspiciousFilter } from '../fraud.model';


@Component({
  selector: 'app-suspicious-wallet-list',
  templateUrl: './suspicious-wallet-list.component.html',
  styleUrls: ['./suspicious-wallet-list.component.scss']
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
        console.log("-----------suspicious list-------------", this.suspiciousWallets);
      },
      error: (err: any) => {
        console.error(err);
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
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
      pageSize: 10
    };
    this.getList();
    op.hide();
  }

  protected delete(id: string) {
    this.confirmationService.confirm({
      message: 'Are you sure that you want to delete this suspicious wallet entry?',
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
  
  // Add these properties to your component class
  displayDetailsDialog: boolean = false;
  selectedWallet: any = null;
  isActionTaken: boolean = false;
  
  // Add these methods to your component class
  // In your component class, update the showDetailsDialog method
  showDetailsDialog(wallet: any): void {
    this.selectedWallet = wallet;
    this.isActionTaken = wallet.isActive; // Set checkbox based on current status
    this.displayDetailsDialog = true;
  }

  saveAction(id: number): void {
    if (!id) return;
    
    this.isLoading = true;
    
    // Create data object for the suspicious wallet update
    const data: ISuspiciousInfo = {
      suspiciousId: id,
      userIdentity: this.selectedWallet.userIdentity,
    };
    
    // Create display data for maker-checker review
    const displayData = {
      walletNo: this.selectedWallet.userIdentity,
      ruleName: this.selectedWallet.ruleName,
      service: this.selectedWallet.transactionFeatureName,
      date: new Date(this.selectedWallet.createdAt).toLocaleDateString(),
      status: 'Action Taken'
    };
    
    // Add remarks for the action
    const remarksDetails = `Action taken on suspicious wallet ${this.selectedWallet.userIdentity} for rule ${this.selectedWallet.ruleName}`;
    
    this.fraudService.updateSuspiciousWallet(data, displayData, remarksDetails)
      .subscribe({
        next: (response: any) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Action request submitted successfully for approval'
          });
          this.displayDetailsDialog = false;
          this.getList(); // Refresh the data
          this.isLoading = false;
        },
        error: (error: any) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error.error?.responseMessage || 'Failed to submit action request'
          });
          this.isLoading = false;
        }
      });
  }
}
