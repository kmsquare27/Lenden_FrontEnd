import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ICharge } from 'src/app/admin/charges-fees/charge.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ChargeService } from '../charge.service';

@Component({
    selector: 'app-charge-config-details',
    templateUrl: './charge-config-details.component.html',
    styleUrls: ['./charge-config-details.component.scss'],
    standalone: false
})
export class ChargeConfigDetailsComponent implements OnInit {

  chargeDetails: ICharge | null = null;

  constructor(private activatedRoute : ActivatedRoute, private route: Router, private alertService: AlertService, private chargeService: ChargeService) {}
  
  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id']; 
    if (id) {
      this.getChargeDetails(id);
    }
  }

  getChargeDetails(id:any) {
    this.chargeService.chargeDetails(id).subscribe({
     next: (res:any) => {
      if(res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
        this.chargeDetails = res.data;  
      } else {
        this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
        this.route.navigate(['/admin', 'charges-and-gl'])
      }
       
     },
     error: (err:any) => {
      this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      this.route.navigate(['/admin', 'charges-and-gl'])
     }
    })
 }

}
