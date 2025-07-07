import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FraudService } from '../fraud.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-suspiciouswalletdetails',
  templateUrl: './suspiciouswalletdetails.component.html',
  styleUrls: ['./suspiciouswalletdetails.component.scss'],
})
export class SuspiciouswalletdetailsComponent implements OnInit {
  walletDetails: any = null;
  remarks: string = '';
  isActionTaken: boolean = false;
  isLoading: boolean = false;

  constructor(private router: Router, private fraudService: FraudService) {}

  ngOnInit(): void {
    // Get the wallet object from navigation state
    this.walletDetails = history.state.wallet;
    console.log(this.walletDetails, 'wallete details of suspo=ious liust');
    if (this.walletDetails?.remarks) {
      this.remarks = this.walletDetails.remarks;
    }

    if (this.walletDetails?.status === 2) {
      this.isActionTaken = true;
    }
  }

  showDetailsDialog(wallet: any): void {
    this.router.navigate(
      ['/admin/fraud-management/suspicious-wallet-details', wallet.id],
      { state: { wallet } }
    );
  }

  submitAction() {
    if (!this.walletDetails?.id) return;
    this.isLoading = true;
    const data = {
      suspiciousId: this.walletDetails.id,
      remarks: this.remarks,
    };
    const displayData = JSON.stringify({
      walletNo: this.walletDetails.userIdentity,
      ruleName: this.walletDetails.ruleName,
      service: this.walletDetails.transactionFeatureName,
      date: new Date(this.walletDetails.createdAt).toLocaleDateString(),
      status: 'Action Taken',
    });
    const remarksDetails = `Action taken on suspicious wallet ${this.walletDetails.userIdentity} for rule ${this.walletDetails.ruleName}`;
    this.fraudService
      .updateSuspiciousWallet(data, displayData, remarksDetails)
      .subscribe({
        next: (response: any) => {
          // Optionally show a success message
          this.walletDetails.status = 2;
          this.walletDetails.remarks = this.remarks;
          this.isActionTaken = true;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }
}
