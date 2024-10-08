import { TestBed } from '@angular/core/testing';

import { TransactionPurposeService } from './transaction-purpose.service';

describe('TransactionPurposeService', () => {
  let service: TransactionPurposeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TransactionPurposeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
