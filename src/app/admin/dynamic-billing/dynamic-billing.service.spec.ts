import { TestBed } from '@angular/core/testing';

import { DynamicBillingService } from './dynamic-billing.service';

describe('DynamicBillingService', () => {
  let service: DynamicBillingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DynamicBillingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
