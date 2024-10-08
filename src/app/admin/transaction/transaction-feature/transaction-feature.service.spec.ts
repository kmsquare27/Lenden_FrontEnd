import { TestBed } from '@angular/core/testing';

import { TransactionFeatureService } from './transaction-feature.service';

describe('TransactionFeatureService', () => {
  let service: TransactionFeatureService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TransactionFeatureService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
