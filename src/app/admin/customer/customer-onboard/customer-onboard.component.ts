import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuItem } from 'primeng/api';

@Component({
    selector: 'app-customer-onboard',
    templateUrl: './customer-onboard.component.html',
    styleUrls: ['./customer-onboard.component.scss'],
    standalone: false
})
export class CustomerOnboardComponent {
  activeIndex: number = 0;

  items: MenuItem[] = [];

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) { }

  ngOnInit() {
    this.activatedRoute.queryParams.subscribe((queryParams: any) => {
      if (!queryParams['sessionId'] || !queryParams['phoneNo']) {
        this.router.navigate(['/admin/customers/onboard/step-1']);
      }
    })
    this.items = [
      {
        label: 'Send OTP',
        routerLink: 'step-1',
      },
      {
        label: 'Verify OTP',
        routerLink: 'step-2',
      },
      {
        label: 'Verify eKYC',
        routerLink: 'step-3',
      },
      {
        label: 'Confirm',
        routerLink: 'step-4',
      },

    ];
  }

  onActiveIndexChange(event: any) {
    this.activeIndex = event;
  }
}
