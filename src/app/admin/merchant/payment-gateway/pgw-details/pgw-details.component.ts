import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';
import { IMAGE_BASE_URL } from 'src/app/shared/common/common.constant';

interface Merchant {
  merchantName: string;
  displayName: string | null;
  merchantCode: string;
  websiteUrl: string;
  businessAddress: string;
  logo: string | null;
}

@Component({
    selector: 'app-pgw-details',
    templateUrl: './pgw-details.component.html',
    styleUrls: ['./pgw-details.component.scss'],
    standalone: false
})
export class PgwDetailsComponent implements OnInit {
  merchant!: Merchant;
  displayName: string = '';

  constructor(public dialogConfig: DynamicDialogConfig) {}

  ngOnInit() {
    this.merchant = this.dialogConfig.data.merchant;
    this.displayName = this.merchant.displayName || this.merchant.merchantName;
  }
  getImageUrl(path: string | null): string {
    if (!path) return '';
    return IMAGE_BASE_URL + path;
  }
}
