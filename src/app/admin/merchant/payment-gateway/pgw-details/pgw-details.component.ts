import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

interface Merchant {
  merchantName: string;
  merchantDisplayName: string | null;
  merchantCode: string;
  websiteUrl: string;
  businessAddress: string;
  businessLogo: string | null;
}

@Component({
  selector: 'app-pgw-details',
  templateUrl: './pgw-details.component.html',
  styleUrls: ['./pgw-details.component.scss'],
})
export class PgwDetailsComponent implements OnInit {
  merchant!: Merchant;
  displayName: string = '';

  constructor(public dialogConfig: DynamicDialogConfig) {}

  ngOnInit() {
    this.merchant = this.dialogConfig.data.merchant;
    this.displayName =
      this.merchant.merchantDisplayName || this.merchant.merchantName;
  }
  getImageUrl(logo: string | null): string {
    return logo || '';
  }
}
