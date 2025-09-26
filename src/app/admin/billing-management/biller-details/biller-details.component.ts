import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IBiller } from '../biller-management.model';
import { BillingManagementService } from '../billing-management.service';

@Component({
    selector: 'app-biller-details',
    templateUrl: './biller-details.component.html',
    styleUrls: ['./biller-details.component.scss'],
    standalone: false
})
export class BillerDetailsComponent implements OnInit {
  billerDetails: IBiller | null = null;

  constructor(
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private router: Router, private billerService: BillingManagementService) {

  }

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id']
    if (id) {
      this.getBillerDetails(id);
    }
    else {
      this.alertService.showErrorMessage("Failed to find valid ID");
      this.router.navigate(['/admin', 'biller-management', 'biller-list']);
    }
  }

  getBillerDetails(id: any) {
    this.billerService.getBillerDetails(id).subscribe({
      next: (res: any) => {
        this.billerDetails = res.data;
      },
      error: (err: any) => {
        console.log(err);
      }
    })
  }

}
