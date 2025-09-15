import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-customer-care-management',
  templateUrl: './customer-care-management.component.html',
  styleUrls: ['./customer-care-management.component.scss'],
})
export class CustomerCareManagementComponent {
  items: MenuItem[] = [
    {
      label: 'Update',
      command: () => {
        console.log('here');
      },
    },
  ];
}
