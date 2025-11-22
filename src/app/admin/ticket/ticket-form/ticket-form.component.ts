import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, min, of } from 'rxjs';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITicketForm } from '../ticket.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LimitConfigService } from '../../limit-configuration/limit-config.service';
import { TicketService } from '../ticket.service';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { MessageService } from 'primeng/api';
import { TableLazyLoadEvent } from 'primeng/table';
import { DatePipe } from '@angular/common';

interface UploadEvent {
  originalEvent: Event;
  files: File[];
}
@Component({
    selector: 'app-ticket-form',
    templateUrl: './ticket-form.component.html',
    styleUrls: ['./ticket-form.component.scss'],
    providers: [MessageService, DatePipe],
    standalone: false
})
export class TicketFormComponent {
  queryModel: ITicketForm = new ITicketForm(0, 10);
  ticketForm: FormGroup|any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  eventTypes: any[]=[];
  eventPartners: any[]=[];
  runningEvents: any[]=[];
  ticketDetails: ITicketForm | null = null;
  details:any[]=[];
  totalSize:any;
  eventDetailsCode:any;
  minDate: any = new Date();

  
  isEditMode = false;



  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private ticketService: TicketService,
    private limitService: LimitConfigService,
    private tempRequestService: TempRequestService,
    private transactionFeatureService: TransactionFeatureService,
    private alertService: AlertService,
    private commonService: CommonService,
    private messageService: MessageService,
    private datePipe: DatePipe

    ) { }

  ngOnInit(): void {
    this.eventDetailsCode = this.activatedRoute?.snapshot?.params['eventDetailsCode'] || null;
    if (this.eventDetailsCode !== null) {
      this.isEditMode = true;
      this.getDetailsByEventDetailsCode(this.eventDetailsCode);
      
    }
    this.initializeForm();
    this.allEventTypes();
    this.allEventPartner();
    // this.allRunningEventDetails();
  }

  formatTime(timestamp: string): string {
    console.log(timestamp);
    if(timestamp.length <=5) return timestamp;
    
    const formattedTime = this.datePipe.transform(timestamp, 'hh:mm');
    
    return formattedTime || '';
  }

  formatDate(timestamp: string): string {
    console.log(timestamp);
  
    const dateObject = new Date(timestamp);
  
    const year = dateObject.getUTCFullYear().toString();
    const month = dateObject.getUTCMonth().toString().padStart(2, '0');
    const day = dateObject.getUTCDate().toString().padStart(2, '0');
  
    const formattedDate = `${day}-${month}-${year}`;
  
    return formattedDate;
  }

  allEventTypes(){
    this.ticketService.eventType().subscribe({
      next:(res:any) => {
        console.log(res.body.data);
        
        this.eventTypes = res.body.data;
        this.eventTypes = this.eventTypes.map((item: any) => ({ ...item, name: item.eventTypeName }));
        console.log(this.eventTypes);
        
      }
    })
  }

  allEventPartner(){
    this.ticketService.eventPartner().subscribe({
      next:(res:any) => {
        this.eventPartners = res.body.data;
        this.eventPartners = this.eventPartners.map((item: any) => ({ ...item, name: item.eventPartnerName }));
        console.log(this.eventPartners);
        
      }
    })
  }

  allRunningEventDetails(){
    this.ticketService.allRunningEventDetails().subscribe({
      next:(res:any) => {
        console.log(res);
        
        this.runningEvents = res.body.data;
        this.runningEvents = this.runningEvents.map((item: any) => ({ ...item, name: item.eventDetailsName }));
        console.log(this.runningEvents);
      }
    })
  }

  setMinMaxDate() {
    const eventStartDate = this.ticketForm.get('eventStartDate')?.value;
    const eventExpirationDate = this.ticketForm.get('eventExpirationDate')?.value;
  
    if (eventStartDate && eventExpirationDate && new Date(eventStartDate) > new Date(eventExpirationDate)) {
      this.ticketForm.get('eventExpirationDate')?.setErrors({ 'invalidEndDate': true });
    } else {
      this.ticketForm.get('eventExpirationDate')?.setErrors(null);
    }
  }

  getDetailsByEventDetailsCode(eventDetailsCode:any){
    this.ticketService.detailsByEventDetailsCode(eventDetailsCode).subscribe({
      next:(res:any) =>{
        console.log("shohan");
        
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.details = [...res.data];
        this.updateForm(this.details[0])
        // this.ticketForm.patchValue(this.details);
        
          
        
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }


  initializeForm() {
    
    this.ticketForm = this.fb.group({
      eventDetailsCode:'',
      eventTypeCode:[''] ,
      eventType:[''] ,
      eventPartner:[''] ,
      eventName:['', Validators.required] ,
      eventDetailsName:[''] ,
      venue:['', Validators.required] ,
      eventStartDate:['', Validators.required] ,
      eventStartTime:['', Validators.required] ,
      eventExpirationDate:['', Validators.required] ,
      eventExpirationTime:['', Validators.required] ,
      maxPerTransaction:['', Validators.required] ,
      maxPerAccount:['', Validators.required] ,
      maxPerDay:['', Validators.required] ,
    });
  }

  updateForm(ticketDetails: any) {
    this.ticketForm?.patchValue({
      eventDetailsCode: ticketDetails?.eventDetailsCode,
      eventType: ticketDetails?.eventType,
      eventTypeCode: ticketDetails?.eventType,
      eventPartner: ticketDetails?.eventPartner,
      eventDetailsName: ticketDetails?.eventDetailsName,
      eventName: ticketDetails?.eventDetailsName,
      venue: ticketDetails?.venue,
      eventStartDate: ticketDetails?.eventStartDate,
      eventStartTime: ticketDetails?.eventStartTime,
      eventExpirationDate: ticketDetails?.eventExpirationDate,
      eventExpirationTime: ticketDetails?.eventExpirationTime,
      maxPerTransaction: ticketDetails?.maxPerTransaction,
      maxPerAccount: ticketDetails?.maxPerAccount,
      maxPerDay: ticketDetails?.maxPerDay,
    });

  }


  loadData() {
    
    this.previousData = {
      eventDetailsCode: this.details[0]?.eventDetailsCode,
      eventTypeCode: this.details[0]?.eventType,
      eventPartner: this.details[0]?.eventPartner,
      eventName: this.details[0]?.eventDetailsName,
      eventDetailsName: this.details[0]?.eventDetailsName,
      venue: this.details[0]?.venue,
      eventStartDate: this.details[0]?.eventStartDate,
      eventStartTime: this.details[0]?.eventStartTime,
      eventExpirationDate: this.details[0]?.eventExpirationDate,
      eventExpirationTime: this.details[0]?.eventExpirationTime,
      maxPerTransaction: this.details[0]?.maxPerTransaction,
      maxPerAccount: this.details[0]?.maxPerAccount,
      maxPerDay: this.details[0]?.maxPerDay,
    };
    

    this.updatedData = {
      eventDetailsCode: this.ticketForm?.value.eventDetailsCode,
      eventTypeCode: this.ticketForm?.value.eventType,
      eventPartner: this.ticketForm?.value.eventPartner,
      eventName: this.ticketForm?.value.eventName,
      eventDetailsName: this.ticketForm?.value.eventDetailsName,
      venue: this.ticketForm?.value.venue,
      eventStartDate: this.ticketForm?.value.eventStartDate,
      // eventStartTime: this.formatTime(this.ticketForm?.value.eventStartTime),
      eventExpirationDate: this.formatDate(this.ticketForm?.value.eventExpirationDate),
      // eventExpirationTime: this.formatTime(this.ticketForm?.value.eventExpirationTime),
      maxPerTransaction: this.ticketForm?.value.maxPerTransaction,
      maxPerAccount: this.ticketForm?.value.maxPerAccount,
      maxPerDay: this.ticketForm?.value.maxPerDay
    };
  }

  create() {
    this.loadData();
    this.remarksDetails = "New Ticket inventory has been created";
    const formattedStartTime = this.formatTime(this.ticketForm?.value.eventStartTime);
    const formattedExpirationTime = this.formatTime(this.ticketForm?.value.eventExpirationTime);

  const formData = { ...this.ticketForm?.value, eventStartTime: formattedStartTime, eventExpirationTime: formattedExpirationTime };
  this.displayData = JSON.stringify(formData);

    this.ticketService.create(formData, this.displayData, this.remarksDetails).subscribe({
      next: (res: any) => {  
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showSuccessMessage();      
        // this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          this.router.navigate(['/admin', 'ticket'])
        }else {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }
  update() {
    
    let formData = { ...this.ticketForm?.value };

    // const formattedExpirationDate = this.formatDate(this.ticketForm?.value.eventExpirationDate);
    // formData = { ...this.ticketForm?.value, eventExpirationDate: formattedExpirationDate };

    

 
    formData.id = this.ticketForm?.value.id|| this.ticketDetails?.id;
    formData.eventDetailsCode = this.ticketForm?.get('eventDetailsCode')?.value || this.ticketDetails?.eventDetailsCode;
    formData.eventTypeCode = this.ticketForm?.get('eventTypeCode')?.value || this.ticketDetails?.eventTypeCode;
    formData.eventType = this.ticketForm?.get('eventType')?.value || this.ticketDetails?.eventType;
    formData.eventName = this.ticketForm?.get('eventName')?.value || this.ticketDetails?.eventName;
    // formData.eventDetailsName = this.ticketForm?.get('eventDetailsName')?.value || this.ticketDetails?.eventDetailsName;
    formData.eventPartner = this.ticketForm?.get('eventPartner')?.value || this.ticketDetails?.eventPartner;
    formData.venue = this.ticketForm?.get('venue')?.value || this.ticketDetails?.venue;
    formData.eventStartDate = this.ticketForm?.get('eventStartDate')?.value || this.ticketDetails?.eventStartDate;
    formData.eventStartTime = this.ticketForm?.get('eventStartTime')?.value || this.ticketDetails?.eventStartTime;
    formData.eventExpirationDate = this.ticketForm?.get('eventExpirationDate')?.value || this.ticketDetails?.eventExpirationDate;
    formData.eventExpirationTime = this.formatTime(this.ticketForm?.get('eventExpirationTime')?.value) || this.ticketDetails?.eventExpirationTime;
    formData.maxPerTransaction = this.ticketForm?.get('maxPerTransaction')?.value || this.ticketDetails?.maxPerTransaction;
    formData.maxPerAccount = this.ticketForm?.get('maxPerAccount')?.value || this.ticketDetails?.maxPerAccount;
    formData.maxPerDay = this.ticketForm?.get('maxPerDay')?.value || this.ticketDetails?.maxPerDay;
 
    console.log("Check1", this.ticketDetails);
    console.log(this.previousData);
    console.log(this.updatedData);
    console.log("Checkpppppp", formData);
    this.loadData();
    
    this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, formData);
    
    
    this.displayData = JSON.stringify(formData);
    
    if (this.remarksDetails?.startsWith('F')) {
    this.ticketService.update(formData, this.displayData, this.remarksDetails).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        this.router.navigate(['/admin/ticket']);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }else {
    this.alertService.showCommonAlertMessage("You haven't made any changes");
  }
  }


  loadDataEvents(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.allRunningEventDetails();
  }

}
