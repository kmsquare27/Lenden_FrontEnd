import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IBillerCategory } from '../biller-management.model';
import { BillingManagementService } from '../billing-management.service';

@Component({
  selector: 'app-biller-category-details',
  templateUrl: './biller-category-details.component.html',
  styleUrls: ['./biller-category-details.component.scss']
})
export class BillerCategoryDetailsComponent implements OnInit {
  billerCategoryDetails: IBillerCategory | null = null;

  constructor(private activatedRoute: ActivatedRoute, private route: Router, private billerService: BillingManagementService) { }

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id']
    if (id) {
      this.getBillerCategoryDetails(id);
    }
    else {

    }
  }

  getBillerCategoryDetails(id: any) {
    this.billerService.getBillerCategoryDetails(id).subscribe({
      next: (res: any) => {
        this.billerCategoryDetails = res.data;
      },
      error: (err: any) => {
        console.log(err);
      }
    })
  }

}
