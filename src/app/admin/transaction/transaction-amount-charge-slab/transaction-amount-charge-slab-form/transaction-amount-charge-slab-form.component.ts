import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TransactionAmountChargeSlabService } from '../transaction-amount-charge-slab.service';
import { catchError, forkJoin, of } from 'rxjs';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Component({
  selector: 'app-transaction-amount-charge-slab-form',
  templateUrl: './transaction-amount-charge-slab-form.component.html',
  styleUrls: ['./transaction-amount-charge-slab-form.component.scss'],
})
export class TransactionAmountChargeSlabFormComponent {
  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private chargeService: ChargeService,
    private transactionAmountChargeSlabService: TransactionAmountChargeSlabService,
    private tempRequestService: TempRequestService
  ) {}
}
