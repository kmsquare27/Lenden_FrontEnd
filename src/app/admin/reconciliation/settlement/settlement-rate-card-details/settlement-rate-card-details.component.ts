import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-settlement-rate-card-details',
    templateUrl: './settlement-rate-card-details.component.html',
    styleUrls: ['./settlement-rate-card-details.component.scss'],
    standalone: false
})
export class SettlementRateCardDetailsComponent implements OnInit {
  rateCard!: any;

  constructor(public dialogConfig: DynamicDialogConfig) {
  }

  ngOnInit(): void {
    if (this.dialogConfig.data && this.dialogConfig.data.rateCard) {
      this.rateCard = this.dialogConfig.data.rateCard;
    }
  }
}
