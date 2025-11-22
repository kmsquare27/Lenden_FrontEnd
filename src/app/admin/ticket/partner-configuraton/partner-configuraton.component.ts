import { Component } from '@angular/core';
import { QueryModel } from '../../../shared/common/query.model';
import { ActivatedRoute, Router } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TicketService } from '../ticket.service';
import saveAs from 'file-saver';
import { ITicketFilter} from '../ticket.model';

@Component({
    selector: 'app-partner-configuraton',
    templateUrl: './partner-configuraton.component.html',
    styleUrls: ['./partner-configuraton.component.scss'],
    standalone: false
})
export class PartnerConfiguratonComponent {
  queryModel: ITicketFilter = new ITicketFilter(0, 10);
  partners:any[]=[];

  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private ticketService: TicketService,
    private router: Router,

  ) { }

  ngOnInit(): void {
  
    // this.getPartner();
  }

  getPartner(){
    this.ticketService.partnerConfigDetails().subscribe({
      next:(res:any) => {
        this.partners=res.body.data;
      }
    })
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getPartner();
  }
}
