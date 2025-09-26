import { Component } from '@angular/core';
import { QueryModel } from '../../../shared/common/query.model';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICogFilter } from '../cog.model';
import { CogService } from '../cog.service';
import saveAs from 'file-saver';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-cog-config-details',
    templateUrl: './cog-config-details.component.html',
    styleUrls: ['./cog-config-details.component.scss'],
    standalone: false
})
export class CogConfigDetailsComponent {

  details:any;
  selectorFlag = [
    { value: 1, name: 'Percentage' },
    { value: 2, name: 'Flat' },
    { value: 3, name: 'Lower' },
    { value: 4, name: 'Higher' },
  ];
  status = [
    { value: true, name: 'Active' },
    { value: false, name: 'Inactive' }
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private cogService: CogService,
  ) { }

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];

    this.fetchCogDetails(id);
  }


  getselectorFlag(value: any) {
    return this.selectorFlag.find(el => el.value === value)?.name;
  }
  getStatus(value: any) {
    return this.status.find(el => el.value === value)?.name;
  }

  fetchCogDetails(id:any) {
    this.cogService.detailsById(id).subscribe({
      next: (res: any) => {
        this.details = res.data;
        console.log(this.details);
        
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

}
