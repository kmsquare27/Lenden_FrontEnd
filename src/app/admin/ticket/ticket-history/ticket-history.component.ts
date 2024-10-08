// import { Component } from '@angular/core';
// import { QueryModel } from '../../../shared/common/query.model';
// import { LazyLoadEvent } from 'primeng/api';
// import { OverlayPanel } from 'primeng/overlaypanel';
// import { AlertService } from 'src/app/shared/services/alert.service';
// import { CommonService } from 'src/app/shared/services/common.service';
// import { TicketService } from '../ticket.service';
// import * as saveAs from 'file-saver';
// import { ActivatedRoute } from '@angular/router';
// import { ITicketFilter} from '../ticket.model';

// @Component({
//   selector: 'app-ticket-history',
//   templateUrl: './ticket-history.component.html',
//   styleUrls: ['./ticket-history.component.scss']
// })
// export class TicketHistoryComponent {
//   queryModel: ITicketFilter = new ITicketFilter(0, 10);
//   historyList:any[]=[];
//   eventDetailsCode:any;
//   totalSize:any;
//   blocked: boolean = false;


//   constructor(
//     private activatedRoute: ActivatedRoute,
//     private commonService: CommonService,
//     private alertService: AlertService,
//     private ticketService: TicketService,
//   ) { }

//   ngOnInit(): void {
//     this.eventDetailsCode = this.activatedRoute?.snapshot?.params['eventDetailsCode'];
//     console.log(this.eventDetailsCode);
    

//     // this.fetchDetails(this.eventDayDetailsCode);
//   }

//   fetchDetails(eventDetailsCode:any) {
//     this.ticketService.detailsByTicketDetailsCode(eventDetailsCode,this.queryModel).subscribe({
//       next: (res: any) => {
//         console.log(res);
        
//         this.queryModel.pageNumber = res.data.currentPage;
//         this.queryModel.pageSize = res.data.pageSize;
//         this.totalSize = res.data.totalItems;
//         this.historyList = res.data.data;
        
//       },
//       error: (err: any) => {
//         this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
//       }
//     })
//   }
  
//   loadData(event: LazyLoadEvent) {
//     this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
//     this.fetchDetails(this.eventDetailsCode);
//   }

//   onFilter(op: OverlayPanel, event: any) {
//     if (this.queryModel?.fromDate && this.queryModel?.toDate) {
//       this.queryModel.fromDate = new Date(this.queryModel.fromDate);
//       this.queryModel.toDate = new Date(this.queryModel.toDate);

//       this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
//       this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
//     }
  
//     if (
//       this.queryModel.status 
//     ) {
//       this.queryModel.pageNumber = 0;
//       this.queryModel.pageSize = 10;
//       this.fetchDetails(this.eventDetailsCode);
//       op.toggle(event);
//     }
//   }

//   onReset(op: OverlayPanel, event: any) {
//     op.toggle(event);
//     this.queryModel = new ITicketFilter(0, 10);
//     this.fetchDetails(this.eventDetailsCode);
//   }
// }
