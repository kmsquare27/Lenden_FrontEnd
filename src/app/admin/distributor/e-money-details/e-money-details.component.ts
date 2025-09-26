import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
} from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-e-money-details',
    templateUrl: './e-money-details.component.html',
    styleUrls: ['./e-money-details.component.scss'],
    standalone: false
})
export class EMoneyDetailsComponent implements OnInit {
  selectedRequest: any;
  emoneyStatus = EMONEY_STATUS;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private location: Location
  ) {}

  ngOnInit() {
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state as { selectedRequest: any };
    if (state?.selectedRequest) {
      this.selectedRequest = state.selectedRequest;
    } else if (history.state.selectedRequest) {
      this.selectedRequest = history.state.selectedRequest;
    } 
  }

  isImage(fileType: string): boolean {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
    const extension = fileType.toLowerCase().split('.').pop();
    return imageExtensions.includes(extension || '');
  }

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el) => el.value == value)?.label ?? '';
  }

  getEmoneyStatusClass(value: any): string {
    const key = String(value);
    return EMONEY_STATUS_STYLE[key] ?? 'bg-blue-100 text-blue-800';
  }

  goBack(): void {
    this.location.back();
  }
}
