import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { EMONEY_STATUS, EMONEY_STATUS_STYLE } from '../../../shared/common/common.constant';

@Component({
  selector: 'app-emoney-form',
  templateUrl: './emoney-form.component.html',
  styleUrls: ['./emoney-form.component.scss'],
})
export class EmoneyFormComponent implements OnInit {
  emoneyDetails: any;
  emoneyStatus = EMONEY_STATUS;
  
  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private location: Location
  ) {}

  ngOnInit(): void {
    // Try to get data from router state during navigation
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state as { emoneyDetails: any };
    
    if (state?.emoneyDetails) {
      this.emoneyDetails = state.emoneyDetails;
      console.log('Merchant data loaded from navigation state:', this.emoneyDetails);
    } else if (history.state?.emoneyDetails) {
      this.emoneyDetails = history.state.emoneyDetails;
      console.log('Merchant data loaded from history state:', this.emoneyDetails);
    } else {
      console.error('No merchant data found in router state. Please navigate from the list page.');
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
