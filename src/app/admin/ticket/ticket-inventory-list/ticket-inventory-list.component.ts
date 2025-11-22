import { Component, OnInit } from '@angular/core';
import { QueryModel } from './../../../shared/common/query.model';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITicketFilter } from '../ticket.model';
import { TicketService } from '../ticket.service';
import saveAs from 'file-saver';
import { ActivatedRoute } from '@angular/router';
import { ConfirmationService } from 'primeng/api';

@Component({
    selector: 'app-ticket-inventory-list',
    templateUrl: './ticket-inventory-list.component.html',
    styleUrls: ['./ticket-inventory-list.component.scss'],
    standalone: false
})
export class TicketInventoryListComponent implements OnInit {
  queryModel: ITicketFilter = new ITicketFilter(0, 10);
  totalSize: number = 0; 
  allInventotyList: any[] = [];
  userType = 1;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  date: any = '';
  featuresList: any[]=[];
  deleteMessage:any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  eventTypes: any[]=[];
  eventPartners: any[]=[];
  names: any[]=[];
  eventNames: any[]=[];

  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private ticketService: TicketService,
    protected confirmationService: ConfirmationService,
  ) { }

  ngOnInit(): void {
    this.activatedRoute.params
      .subscribe({
        next: (params: any) => {          
          this.queryModel = new ITicketFilter(0, 10);
          // this.inventotyList();
        },
        error: err => console.log(err)
      });
      this.allEventTypes();
      this.allEventPartner();
  }

  inventotyList() {
    this.ticketService.ticketInventoryList(this.queryModel).subscribe({
      next: (res: any) => {
        console.log(res);
        
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;

        this.allInventotyList = [...res.body.data];
        
        
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }


  allEventTypes(){
    this.ticketService.eventType().subscribe({
      next:(res:any) => {
        
        this.eventTypes = res.body.data;
        // this.eventTypes = this.eventTypes.map((item: any) => item.eventTypeName );
        const uniqueCategories = Array.from(new Set(this.eventTypes));

        this.eventTypes = uniqueCategories;
        
      }
    })
  }

  allEventPartner(){
    this.ticketService.eventPartner().subscribe({
      next:(res:any) => {
        this.eventPartners = res.body.data.map((partner:any) => ({ label: partner.eventPartnerName, value: partner.eventPartnerCode }));
        // this.eventPartners = this.eventPartners.map((item: any) =>  item.eventPartnerName);
        // console.log(this.eventPartners);

        // const uniqueCategories = Array.from(new Set(this.eventPartners));

        // // Assign uniqueCategories to this.categories
        // this.eventPartners = uniqueCategories;
        
      }
    })
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.inventotyList();
  }

  onFilter(op: OverlayPanel, event: any) {
    if (
      this.queryModel.eventDetailsCode || this.queryModel.eventTypeCode || 
      this.queryModel.eventPartner 
    ) {
      // this.queryModel.pageNumber = 0;
      // this.queryModel.pageSize = 10;
      this.inventotyList();
      op.toggle(event);
    }
  }

  onReset(op: OverlayPanel, event: any) {
    
    this.queryModel = new ITicketFilter(0, 10);
    this.inventotyList();
    op.toggle(event);
  }

  selectTicket(ticket: any) {
    this.ticketService.changeTicket(ticket);
  }
}
