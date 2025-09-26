import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { AuthService } from 'src/app/auth/auth.service';
import { ReconciliationService } from '../reconciliation.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { FormControl } from '@angular/forms';

@Component({
    selector: 'app-aggregator-transaction-mismatch-details',
    templateUrl: './aggregator-transaction-mismatch-details.component.html',
    styleUrls: ['./aggregator-transaction-mismatch-details.component.scss'],
    standalone: false
})
export class AggregatorTransactionMismatchDetailsComponent implements OnInit {
    transaction: any;

    remarksControl = new FormControl();

    isCollapsed = false;
    isCollapsedRec = false;

    constructor(
      public dialogConfig: DynamicDialogConfig,
      public ref: DynamicDialogRef,
      private authService: AuthService,

      private alertService: AlertService,

      private reconciliationService: ReconciliationService,
    ) {}

    ngOnInit(): void {
      if (this.dialogConfig.data) {
        this.transaction = this.dialogConfig.data.transaction;
      }
    }

    onReconcile() {
      const user = this.authService.getLoggedInUserInfo;

      const payload = {
        id: this.transaction.id,
        resolutionNotes: this.remarksControl.value || '',
        resolvedBy: user?.fullName || user?.username || '',
      };

      this.reconciliationService.resolveReconciliation(payload).subscribe({
        next: (res) => {
          if (res) {
            this.ref.close(res);
          }
        },
        error: (err) => {
          this.alertService.showErrorMessage(err?.error?.message || 'Something went wrong', 'Error');
        },
      });
    }
}
