import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuItem } from 'primeng/api';

@Component({
    selector: 'app-customer-care-merchant-reset-pin',
    templateUrl: './customer-care-merchant-reset-pin.component.html',
    styleUrls: ['./customer-care-merchant-reset-pin.component.scss'],
    standalone: false
})
export class CustomerCareMerchantResetPinComponent implements OnInit {

  activeIndex: number = 0;

  items: MenuItem[] = []

  constructor(
    private router: Router,
  ) { }

  ngOnInit() {
    this.items = [
      // {
      //   label: 'Send OTP',
      //   routerLink: 'reset-pin/step-1',
      // },
      // {
      //   label: 'Verify OTP',
      //   routerLink: 'reset-pin/step-2',
      // },
      {
        label: 'Generate Temporary Password',
        routerLink: 'reset-pin/step-3',
      },

    ];
  }

  onActiveIndexChange(event: any) {
    this.activeIndex = event;
  }
}
