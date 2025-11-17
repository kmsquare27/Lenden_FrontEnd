import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-settlement-config-rate-card-details',
  templateUrl: './settlement-config-rate-card-details.component.html',
  styleUrls: ['./settlement-config-rate-card-details.component.scss'],
})
export class SettlementConfigRateCardDetailsComponent implements OnInit {
  rateCard!: any;
  rateCardSections: { title: string; data: any[] }[] = [];

  constructor(public dialogConfig: DynamicDialogConfig) {}

  ngOnInit(): void {
    if (this.dialogConfig.data && this.dialogConfig.data.rateCard) {
      this.rateCard = this.dialogConfig.data.rateCard;
      this.processRateCard();
    }
  }

  private processRateCard(): void {
    this.rateCardSections = [];

    // Process preSettlement section
    if (this.rateCard.preSettlement) {
      const preSettlementData = Object.keys(this.rateCard.preSettlement).map(
        (key) => ({
          name: this.formatKeyName(key),
          ...this.rateCard.preSettlement[key],
        })
      );
      this.rateCardSections.push({
        title: 'Pre Settlement',
        data: preSettlementData,
      });
    }

    // Process postSettlement section
    if (this.rateCard.postSettlement) {
      const postSettlementData = Object.keys(this.rateCard.postSettlement).map(
        (key) => ({
          name: this.formatKeyName(key),
          ...this.rateCard.postSettlement[key],
        })
      );
      this.rateCardSections.push({
        title: 'Post Settlement',
        data: postSettlementData,
      });
    }

    // Process other top-level entries (like debitFromLiabilityAccount, creditToTCSAccount)
    Object.keys(this.rateCard).forEach((key) => {
      if (
        key !== 'preSettlement' &&
        key !== 'postSettlement' &&
        typeof this.rateCard[key] === 'object' &&
        this.rateCard[key] !== null
      ) {
        this.rateCardSections.push({
          title: this.formatKeyName(key),
          data: [{ name: this.formatKeyName(key), ...this.rateCard[key] }],
        });
      }
    });
  }

  private formatKeyName(key: string): string {
    // Convert camelCase to Title Case with spaces
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  }
}
