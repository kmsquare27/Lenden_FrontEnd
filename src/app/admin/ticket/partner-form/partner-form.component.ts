import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, min, of } from 'rxjs';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { CommonService } from 'src/app/shared/services/common.service';
import { IPartnerForm } from '../ticket.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LimitConfigService } from '../../limit-configuration/limit-config.service';
import { TicketService } from '../ticket.service';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { MessageService } from 'primeng/api';
import { TableLazyLoadEvent } from 'primeng/table';
import { MerchantService } from '../../merchant/merchant.service';
import { IMerchantRegisteredFilter } from '../../merchant/merchant-registered/merchant-registered.model';

@Component({
    selector: 'app-partner-form',
    templateUrl: './partner-form.component.html',
    styleUrls: ['./partner-form.component.scss'],
    standalone: false
})
export class PartnerFormComponent {
  queryModel: IPartnerForm = new IPartnerForm(0, 10);
  partnerForm: FormGroup|any;
  merchantList:any[]=[];
  displayData: any;
  remarksDetails: any;
  totalSize:any;
  eventDetailsCode:any;
  previousData: any;
  updatedData: any;
  partnerDetails: IPartnerForm | null = null;


  
  // isEditMode = false;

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
    private merchantService: MerchantService,

    ) { }

  ngOnInit(): void {
    
    this.initializeForm();
    this.getRegisteredMerchantList();
  }

  initializeForm() {
    
    this.partnerForm = this.fb.group({
      // id:'',
      eventPartnerName:['', Validators.required] ,
      partnerWalletNo:['', Validators.required] ,
    });
  }

  updateForm(ticketDetails: any) {
    
    console.log(ticketDetails.eventExpirationDate)
    
    this.partnerForm?.patchValue({
      id: ticketDetails?.id,
      eventPartnerName: ticketDetails?.eventPartnerName,
      partnerWalletNo: ticketDetails?.partnerWalletNo,
    });
    console.log('aaaaaaaaaaaaaaaa')
    console.log(this.partnerForm.value)

  }


  loadData() {
    console.log("load");
    
    this.previousData = {
      id: this.partnerDetails?.id,
      eventPartnerName: this.partnerDetails?.eventPartnerName,
      partnerWalletNo: this.partnerDetails?.partnerWalletNo,
    };

    this.updatedData = {
      id: this.partnerForm?.value.id,
      eventPartnerName: this.partnerForm?.value.eventPartnerName,
      partnerWalletNo: this.partnerForm?.value.partnerWalletNo,
      
    };

    this.displayData = JSON.stringify(this.updatedData);
    console.log(this.displayData);
  }

  protected getRegisteredMerchantList() {
    const merchantQueryModel = new IMerchantRegisteredFilter(0, -1);
    this.merchantService.merchantRegQuery(merchantQueryModel)
      .subscribe({
        next: (res: any) => {
          this.merchantList = [...res.data.data];
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      });
  }

  create() {
    this.loadData();
    console.log("gggggggg");
    
    
    this.remarksDetails = "New Partner has been created";

    
      this.ticketService.createPartner(this.partnerForm?.value, this.displayData, this.remarksDetails).subscribe({
        next: (res: any) => {  
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {  
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            this.router.navigate(['/admin/ticket', 'partner'])
          }else {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }


}
