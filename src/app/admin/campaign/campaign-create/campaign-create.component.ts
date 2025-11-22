import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuItem } from 'primeng/api';

@Component({
    selector: 'app-campaign-create',
    templateUrl: './campaign-create.component.html',
    styleUrls: ['./campaign-create.component.scss'],
    standalone: false
})
export class CampaignCreateComponent {

  activeIndex: number = 0;
  items: MenuItem[] = [];

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) { }

  ngOnInit() {
    const id = this.activatedRoute?.snapshot?.params['id'];

    if (id) {
      this.router.navigateByUrl(`/admin/campaign/create/step-1/${id}`);
    }

    this.items = [
      {
        label: 'Campaign Details',
        routerLink: 'step-1',
      },
      {
        label: 'Campaign Configuration',
        routerLink: 'step-2',
      },
      {
        label: 'Target Audience',
        routerLink: 'step-3',
      },
      {
        label: 'Triggers',
        routerLink: 'step-4',
      },
    ];
  }

  onActiveIndexChange(event: any) {
    this.activeIndex = event;
  }
}
