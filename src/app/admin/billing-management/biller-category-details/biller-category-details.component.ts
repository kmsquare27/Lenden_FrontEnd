import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IBillerCategory } from '../biller-management.model';
import { BillingManagementService } from '../billing-management.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
    selector: 'app-biller-category-details',
    templateUrl: './biller-category-details.component.html',
    styleUrls: ['./biller-category-details.component.scss'],
    standalone: false
})
export class BillerCategoryDetailsComponent implements OnInit {
  billerCategoryDetails: IBillerCategory | null = null;

  constructor(
    private activatedRoute: ActivatedRoute,
    private route: Router,
    private billerService: BillingManagementService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getBillerCategoryDetails(id);
    } else {
    }
  }

  getBillerCategoryDetails(id: any) {
    this.billerService.getBillerCategoryDetails(id).subscribe({
      next: (res: any) => {
        this.billerCategoryDetails = res.data;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }
}
