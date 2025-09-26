import { Component } from '@angular/core';
import { QueryModel } from '../../../shared/common/query.model';
import { ConfirmationService ,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { ActivatedRoute, Router } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TicketService } from '../ticket.service';
import saveAs from 'file-saver';
import { ITicketFilter} from '../ticket.model';

@Component({
    selector: 'app-ticket-details',
    templateUrl: './ticket-details.component.html',
    styleUrls: ['./ticket-details.component.scss'],
    providers: [ConfirmationService],
    standalone: false
})
export class TicketDetailsComponent {
  queryModel: ITicketFilter = new ITicketFilter(0, 10);
  details:any[]=[];
  category:any[]=[];
  categories:any[]=[];
  eventDetailsCode:any;
  totalSize:any;
  blocked: boolean = false;
  uploadFileForm: FormGroup | null = null;
  minToDate: any;
  ticket: any;

  status = [
    { label: 'Ready To Sell', value: 1 },
    { label: 'Sold', value: 2},
    { label: 'Used', value: 3 },
    { label: 'Blocked', value: 4 },
  ];


  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private ticketService: TicketService,
    private router: Router,
    private confirmationService: ConfirmationService,


  ) { }

  ngOnInit(): void {
    this.eventDetailsCode = this.activatedRoute?.snapshot?.params['eventDayDetailsCode'];
    this.ticketService.currentTicket.subscribe(ticket => {
      this.ticket = ticket;
    });
    this.initiateForm();
    // this.statusDropdown(this.eventDetailsCode);
    // this.categoryDropdown(this.eventDetailsCode);
    this.allCategoryName();

  }

  setMinMaxDate() {
    if (this.queryModel.eventDayFromDate) {
      this.minToDate = new Date(this.queryModel.eventDayFromDate);
    } else {
      this.minToDate = null;
    }
  }
   
   

  getStatus(value: any) {
    return this.status.find(el => el.value === value)?.label;
  }

  initiateForm() {
    this.uploadFileForm = new FormGroup({
      file: new FormControl(null, [Validators.required]),
      fileSource: new FormControl(null, [Validators.required]),
      eventDetailsCode: new FormControl(null, [Validators.required]),
    })

  }

  onFiledSourceChange(event: any) {
    
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      this.uploadFileForm?.get('fileSource')?.setValue(file);
      
    }
    
  }

  fetchDetails(eventDetailsCode:any) {
    this.ticketService.detailsByTicketDetailsCode(eventDetailsCode,this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage-1;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.details = res.data.data;
        
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  statusDropdown(eventDetailsCode:any) {
    this.ticketService.ticketStatusDropdown(eventDetailsCode).subscribe({
      next: (res: any) => {
        this.status = res.data.data.status;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  allCategoryName(){
    this.ticketService.ticketCategoryNameDropdown(this.eventDetailsCode).subscribe({
      next:(res:any) => {
        this.categories = res.data.data;
        this.categories = this.categories.map((item: any) => item.ticketCategoryName );
        const uniqueCategories = Array.from(new Set(this.categories));
        this.categories = uniqueCategories;
      }
    })
  }


  
  loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.fetchDetails(this.eventDetailsCode);
  }

  statusCheck(ticketId:any,status:any){
    status = status === 1 ? 4:1
    console.log("tessst");
    

    const type = status === 1 ? 'Ready To Sell' : 'Block';
    this.confirmationService.confirm({
      // message: `Are you sure that you want to ${type}?`,
      message: `Are you sure that you want to change Ticket Status?`,
      header: 'Update Ticket Status',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: status === 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      acceptButtonStyleClass: status !== 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      accept: () => {
        this.ticketService.updateTicketStatus({ticketId,status}).subscribe({
          next:(res:any) =>{
            this.fetchDetails(this.eventDetailsCode);
            // window.location.reload()
          },
            error: (err) => {
              this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
            }
          })
      },
      reject: () => {
        this.alertService.showWarningMessage();
        this.fetchDetails(this.eventDetailsCode);
      }
    });

  }

  onSubmit() {
    
    console.log(this.uploadFileForm?.value);

    // if (this.uploadFileForm?.valid) {
      const formData = new FormData();
      formData.append("file", this.uploadFileForm?.get('fileSource')?.value);
      formData.append("eventDetailsCode", this.eventDetailsCode);
      
      this.ticketService.fileUpload(formData).subscribe({
        next: (res: any) => {
          if(res?.responseCode.startsWith('S')) {
            console.log(res);
            this.fetchDetails(this.eventDetailsCode);
          this.alertService.showCommonAlertMessage(res?.responseMessage, res?.responseCode);
          }
          else{
            this.alertService.showAlertMessage(res?.responseMessage, res?.responseCode);
          }
          
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err?.error.responseMessage, err?.error.responseCode);
          
          this.initiateForm();
        }
        
      })
    // }
  }

  onFilter(op: OverlayPanel, event: any) {
    if (this.queryModel?.eventDayFromDate && this.queryModel?.eventDayToDate) {
      this.queryModel.eventDayFromDate = new Date(this.queryModel.eventDayFromDate);
      this.queryModel.eventDayToDate = new Date(this.queryModel.eventDayToDate);

      this.queryModel.eventDayFromDate = this.queryModel.eventDayFromDate ? this.queryModel.eventDayFromDate.toISOString().split('T')[0] : '';
      this.queryModel.eventDayToDate = this.queryModel.eventDayToDate ? this.queryModel.eventDayToDate.toISOString().split('T')[0] : '';
    }
  
    if (
      this.queryModel.status || this.queryModel.ticketCategoryName || this.queryModel.purchasedBy||
      this.queryModel.transactionId ||
      (this.queryModel.eventDayFromDate &&
        this.queryModel.eventDayToDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.fetchDetails(this.eventDetailsCode);
      op.toggle(event);
    }
  }

  onReset(op: OverlayPanel, event: any) {
    this.queryModel = new ITicketFilter(0, 10);
    this.fetchDetails(this.eventDetailsCode);
    op.toggle(event);
  }
  
  exportQRCode(ticketId: string) {
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = -1;

    this.ticketService.exportQR(ticketId).subscribe({
      next: (res: any) => {
        this.downloadFile(res)
      },
      error: (err: any) => {
      }
    })
  }

  downloadFile(res: any) {
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], `${this.ticket.eventDetailsName}_${this.ticket.eventStartDate}` + '.pdf', { type: 'application/pdf' });
    saveAs(file);
  }
}
