import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { MenuItem } from 'primeng/api';

@Component({
    selector: 'app-customer-care-pin-reset',
    templateUrl: './customer-care-pin-reset.component.html',
    styleUrls: ['./customer-care-pin-reset.component.scss'],
    standalone: false
})
export class CustomerCarePinResetComponent {

  activeIndex: number = 0;

  items: MenuItem[] = []

  constructor(
    private router: Router,
  ) { }

  ngOnInit() {
    console.log('customer care pin reset init');

    this.items = [
      {
        label: 'Send OTP',
        routerLink: 'reset-pin/step-1',
      },
      {
        label: 'Verify OTP',
        routerLink: 'reset-pin/step-2',
      },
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
