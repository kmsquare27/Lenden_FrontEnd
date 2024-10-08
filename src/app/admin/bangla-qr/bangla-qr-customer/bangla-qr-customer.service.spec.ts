import { TestBed } from '@angular/core/testing';

import { BanglaQrCustomerService } from './bangla-qr-customer.service';

describe('BanglaQrCustomerService', () => {
  let service: BanglaQrCustomerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BanglaQrCustomerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
