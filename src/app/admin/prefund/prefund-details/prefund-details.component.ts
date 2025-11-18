import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { PrefundService } from '../prefund.service';
import { ReconciliationService } from '../../reconciliation/reconciliation.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-prefund-details',
  templateUrl: './prefund-details.component.html',
  styleUrls: ['./prefund-details.component.scss'],
  providers: [DialogService],
})
export class PrefundDetailsComponent implements OnInit, OnDestroy {
  request: any;
  routeType: 'all' | 'first-level' | 'second-level' = 'all';
  remarks: string = '';
  glAccounts: any[] = [];
  rateCardSections: any[] = [];
  displayDialog: boolean = false;
  unsubscribe = new Subject<void>();
  formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private prefundService: PrefundService,
    private alertService: AlertService,
    public dialogService: DialogService,
    private reconciliationService: ReconciliationService
  ) {}

  ngOnInit(): void {
    const nav = history.state as any;
    this.request = nav?.selectedRequest || null;
    this.routeType = nav?.routeType || 'all';

    this.reconciliationService.getAllGlAccounts().subscribe({
      next: (res: any) => {
        this.glAccounts = res?.data || [];
        if (this.request?.rateCard) {
          this.processRateCard(this.request.rateCard);
        }
      },
      error: () => (this.glAccounts = []),
    });

    // If direct navigation without state, try reading id param (optional improvement)
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  getGlAccountName(id: number | string | null | undefined): string {
    if (!id) return '-';
    const acc = this.glAccounts.find((a: any) => a.id === +id);
    return acc?.name || String(id);
  }

  getGlAccountCodeAndName(str: string | null | undefined): {
    code: string;
    name: string;
  } {
    if (!str) return { code: '-', name: '' };
    const match = String(str).match(/^([^(]+)\(([^)]+)\)$/);
    if (match) {
      return { code: match[1].trim(), name: match[2].trim() };
    }
    return { code: String(str), name: '' };
  }

  getRouteTypeLabel(): string {
    switch (this.routeType) {
      case 'first-level':
        return 'First Level Approval';
      case 'second-level':
        return 'Second Level Approval';
      case 'all':
      default:
        return 'All Requests';
    }
  }

  processRateCard(rateCard: string): void {
    try {
      if (!rateCard || rateCard.trim() === '' || rateCard === '{}') {
        this.rateCardSections = [];
        return;
      }

      const parsed = JSON.parse(rateCard);
      this.rateCardSections = [];

      // Check if it has preSettlement/postSettlement structure
      const hasSettlementStructure =
        parsed.preSettlement || parsed.postSettlement;

      if (hasSettlementStructure) {
        // Process preSettlement
        if (
          parsed.preSettlement &&
          Object.keys(parsed.preSettlement).length > 0
        ) {
          const data: any[] = [];
          Object.keys(parsed.preSettlement).forEach((key) => {
            const item = parsed.preSettlement[key];
            data.push({
              name: this.formatKeyName(key),
              accountType: item.accountType || '-',
              account: item.account || '-',
              accountName: this.getGlAccountName(item.account),
              transactionType: item.transactionType || '-',
              equation: item.equation || '-',
            });
          });
          this.rateCardSections.push({ title: 'Pre Settlement', data });
        }

        // Process postSettlement
        if (
          parsed.postSettlement &&
          Object.keys(parsed.postSettlement).length > 0
        ) {
          const data: any[] = [];
          Object.keys(parsed.postSettlement).forEach((key) => {
            const item = parsed.postSettlement[key];
            data.push({
              name: this.formatKeyName(key),
              accountType: item.accountType || '-',
              account: item.account || '-',
              accountName: this.getGlAccountName(item.account),
              transactionType: item.transactionType || '-',
              equation: item.equation || '-',
            });
          });
          this.rateCardSections.push({ title: 'Post Settlement', data });
        }

        // Process debitFromLiabilityAccount
        if (parsed.debitFromLiabilityAccount) {
          const item = parsed.debitFromLiabilityAccount;
          this.rateCardSections.push({
            title: 'Debit From Liability Account',
            data: [
              {
                name: 'Liability Account',
                accountType: item.accountType || '-',
                account: item.account || '-',
                accountName: this.getGlAccountName(item.account),
                transactionType: item.transactionType || '-',
                equation: item.equation || '-',
              },
            ],
          });
        }

        // Process creditToTCSAccount
        if (parsed.creditToTCSAccount) {
          const item = parsed.creditToTCSAccount;
          this.rateCardSections.push({
            title: 'Credit To TCS Account',
            data: [
              {
                name: 'TCS Account',
                accountType: item.accountType || '-',
                account: item.account || '-',
                accountName: this.getGlAccountName(item.account),
                transactionType: item.transactionType || '-',
                equation: item.equation || '-',
              },
            ],
          });
        }
      } else {
        // Process flat structure (e.g., debitAgentWallet, parkingGL, etc.)
        const data: any[] = [];
        Object.keys(parsed).forEach((key) => {
          const item = parsed[key];
          if (item && typeof item === 'object' && item.account) {
            data.push({
              name: this.formatKeyName(key),
              accountType: item.accountType || '-',
              account: item.account || '-',
              accountName: this.getGlAccountName(item.account),
              transactionType: item.transactionType || '-',
              equation: item.equation || '-',
            });
          }
        });

        if (data.length > 0) {
          this.rateCardSections.push({ title: 'Rate Card', data });
        }
      }
    } catch (e) {
      console.error('Error processing rate card:', e);
      this.rateCardSections = [];
    }
  }

  formatKeyName(key: string): string {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  }

  showStatusUpdateAction(): boolean {
    return this.canApproveReject();
  }

  updateRequestStatus(): void {
    this.displayDialog = true;
  }

  canApproveReject(): boolean {
    return (
      this.routeType === 'first-level' || this.routeType === 'second-level'
    );
  }

  goBack(): void {
    const routePath =
      this.routeType === 'first-level'
        ? 'first-level'
        : this.routeType === 'second-level'
        ? 'second-level'
        : 'all-requests';
    this.router.navigate(['/admin/prefund', routePath]);
  }

  onApprove(): void {
    if (!this.remarks?.trim()) return;
    this.displayDialog = false;
    const payload: any = {
      id: this.request?.id,
      status: 4, // 'APPROVED'
      comments: this.remarks,
    };
    let call$ =
      this.routeType === 'first-level'
        ? this.prefundService.updatePrefundFirstLevelStatus(payload)
        : this.prefundService.updatePrefundSecondLevelStatus(payload);

    call$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (res) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
          this.router.navigate([
            '/admin/prefund',
            this.routeType === 'first-level'
              ? 'first-level'
              : this.routeType === 'second-level'
              ? 'second-level'
              : 'all-requests',
          ]);
        } else {
          this.alertService.showErrorMessage(
            res.responseMessage || 'Failed to approve request'
          );
        }
      },
      error: (err) => {},
    });
  }

  onReject(): void {
    if (!this.remarks?.trim()) return;
    this.displayDialog = false;
    const payload: any = {
      id: this.request?.id,
      status: 5, // 'REJECTED'
      comments: this.remarks,
    };
    let call$ =
      this.routeType === 'first-level'
        ? this.prefundService.updatePrefundFirstLevelStatus(payload)
        : this.prefundService.updatePrefundSecondLevelStatus(payload);

    call$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (res) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
          this.router.navigate([
            '/admin/prefund',
            this.routeType === 'first-level'
              ? 'first-level'
              : this.routeType === 'second-level'
              ? 'second-level'
              : 'all-requests',
          ]);
        } else {
          this.alertService.showErrorMessage(
            res.responseMessage || 'Failed to reject request'
          );
        }
      },
      error: (err) => {},
    });
  }

  getStatusSeverity(value: any): string {
    const key = String(value);
    switch (key) {
      case 'PENDING':
        return 'warning';
      case 'APPROVED':
        return 'success';
      case 'REJECTED':
        return 'danger';
      case 'EXECUTED':
        return 'info';
      default:
        return 'secondary';
    }
  }
}
