import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';

import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { ConfirmationService } from 'primeng/api';
import { finalize } from 'rxjs/operators';
import { ITransaction } from '../../transaction/transaction-monitor/transaction-monitor.models';
import { TransactionService } from '../../transaction/transaction-monitor/transaction.service';
import { AlertService } from '../../../shared/services/alert.service';
import { SettlementService } from '../settlement.service';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';

@Component({
    selector: 'app-dispute-details',
    templateUrl: './dispute-details.component.html',
    styleUrls: ['./dispute-details.component.scss'],
    standalone: false
})
export class DisputeDetailsComponent implements OnInit {
  transactionDetails: ITransaction | any;
  isResolving: boolean = false;
  displayData: any;
  remarksDetails: any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;


  constructor(
    private activatedRoute: ActivatedRoute,
    private route: Router,
    private location: Location,
    private transactionService: TransactionService,
    private confirmationService: ConfirmationService,
    private alertService: AlertService,
    private settlementService: SettlementService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getDetails(id);
    }
  }

  getDetails(id: string) {
    this.transactionService.getTransactionDetails(id).subscribe({
      next: (res: any) => {
        this.transactionDetails = res.data;
      },
      error: (err: any) => {},
    });
  }

   goBack() {
    this.location.back();
  }

  approveDispute(transaction: any) {
    this.confirmationService.confirm({
      message: `Are you sure you want to approve this dispute for transaction <strong>${transaction.transactionRefNo}</strong>?`,
      header: 'Confirm Dispute Approval',
      icon: 'pi pi-check-circle',
      acceptLabel: 'Yes, Approve',
      rejectLabel: 'No, Cancel',
      acceptButtonStyleClass: 'p-button-success p-button-raised',
      rejectButtonStyleClass: 'p-button-outlined p-button-secondary',
      accept: () => {
        this.resolveDispute(transaction, true);
      },
    });
  }

  declineDispute(transaction: any) {
    this.confirmationService.confirm({
      message: `Are you sure you want to decline this dispute for transaction <strong>${transaction.transactionRefNo}</strong>?`,
      header: 'Confirm Dispute Decline',
      icon: 'pi pi-times-circle',
      acceptLabel: 'Yes, Decline',
      rejectLabel: 'No, Cancel',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-outlined p-button-secondary',
      accept: () => {
        this.resolveDispute(transaction, false);
      },
    });
  }

  private resolveDispute(transaction: any, isSuccess: boolean): void {
    if (this.isResolving) {
      return;
    }

    this.isResolving = true;

    const disputeData = {
      transactionRefNo: transaction.transactionRefNo,
      isSuccess: isSuccess,
      userIdentity: transaction.userIdentity,
      transactionAmount: transaction.transactionAmount,
      transactionDate: transaction.transactionDate,
    };

    this.displayData = JSON.stringify(disputeData, null, 2);
    this.remarksDetails = isSuccess
      ? `Dispute approved for transaction ${transaction.transactionRefNo} by user ${transaction.userIdentity}`
      : `Dispute declined for transaction ${transaction.transactionRefNo} by user ${transaction.userIdentity}`;

    // Make API call with proper error handling
    this.settlementService
      .disputeResolve(
        {
          transactionRefNo: transaction.transactionRefNo,
          isSuccess: isSuccess,
        },
        this.displayData,
        this.remarksDetails
      )
      .pipe(
        finalize(() => {
          this.isResolving = false;
        })
      )
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(
              res.body?.responseMessage,
              res.body?.responseCode
            );
          } else {
            this.alertService.showResponseAlert(
              res.body.responseCode,
              res.body.responseMessage
            );
          }
        },
        error: (err: any) => {
          console.error('Error resolving dispute:', err);
        },
      });
  }
}
