import { TestBed } from '@angular/core/testing';

import { BillingIntegrationService } from './billing-integration.service';

describe('BillingIntegrationService', () => {
  let service: BillingIntegrationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BillingIntegrationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
