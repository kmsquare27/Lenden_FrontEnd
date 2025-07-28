import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { ITransaction } from '../transaction-monitor.models';
import { TransactionService } from '../transaction.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { ConfirmationService } from 'primeng/api';
import { AlertService } from '../../../../shared/services/alert.service';
import { SettlementService } from '../../../settlement/settlement.service';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-transaction-details',
  templateUrl: './transaction-details.component.html',
  styleUrls: ['./transaction-details.component.scss'],
})
export class TransactionDetailsComponent implements OnInit {
  transactionDetails: ITransaction | any;
  isResolving: boolean = false;
  displayData: any;
  remarksDetails: any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  private sourceRoute: string = '';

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

    // Get the source route from query parameters
    this.sourceRoute = this.activatedRoute.snapshot.queryParams['source'] || '';

    // Log the source route for debugging
    console.log('Source route:', this.sourceRoute);
    console.log('Current URL:', this.location.path());
  }

  getDetails(id: string) {
    this.transactionService.getTransactionDetails(id).subscribe({
      next: (res: any) => {
        console.log(res);

        this.transactionDetails = res.data;
      },
      error: (err: any) => {},
    });
  }

  goBack(): void {
    if (this.sourceRoute) {
      this.route.navigate([this.sourceRoute]);
    } else {
      if (window.history.length > 1) {
        this.location.back();
      } else {
        this.route.navigate(['/admin/transaction-monitor']);
      }
    }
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
