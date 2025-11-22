import { Component, OnInit } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { LimitConfigModel } from '../limit-config.model';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-limit-config-details',
    templateUrl: './limit-config-details.component.html',
    styleUrls: ['./limit-config-details.component.scss'],
    standalone: false
})
export class LimitConfigDetailsComponent implements OnInit{
  limitDetails : LimitConfigModel | null = null;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  isLoading: boolean = false;

  constructor(
    public ref: DynamicDialogRef,
    public config: DynamicDialogConfig
  ) {}

  ngOnInit(): void {
    if (this.config?.data?.limitDetails) {
      this.limitDetails = this.config?.data?.limitDetails;
    }
  }


  formatDateTime(date: any): string {
    if (!date) return '-';
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  closeDialog() {
    this.ref.close();
  }
}
