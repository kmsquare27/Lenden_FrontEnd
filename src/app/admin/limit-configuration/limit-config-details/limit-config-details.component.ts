import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LimitConfigModel } from '../limit-config.model';
import { LimitConfigService } from '../limit-config.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-limit-config-details',
    templateUrl: './limit-config-details.component.html',
    styleUrls: ['./limit-config-details.component.scss'],
    standalone: false
})
export class LimitConfigDetailsComponent implements OnInit{
  limitDetails : LimitConfigModel | null = null;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  constructor(private activatedRoute : ActivatedRoute, private route: Router, private limitConfigService: LimitConfigService) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id']
    if (id) {
      this.getLimitDetails(id);
    }
  }

  getLimitDetails(id:string) {
     this.limitConfigService.getLimintconfigDetails(id).subscribe({
      next: (res:any) => {
        this.limitDetails = res.data;
      },
      error: (err:any) => {

      }
     })
  }
}
