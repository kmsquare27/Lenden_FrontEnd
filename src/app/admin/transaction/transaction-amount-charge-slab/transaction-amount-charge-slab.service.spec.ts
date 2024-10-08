import { TestBed } from '@angular/core/testing';

import { TransactionAmountChargeSlabService } from './transaction-amount-charge-slab.service';

describe('TransactionAmountChargeSlabService', () => {
  let service: TransactionAmountChargeSlabService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TransactionAmountChargeSlabService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
