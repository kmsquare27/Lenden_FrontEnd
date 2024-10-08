import { TestBed } from '@angular/core/testing';

import { BanglaQrMerchantService } from './bangla-qr-merchant.service';

describe('BanglaQrMerchantService', () => {
  let service: BanglaQrMerchantService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BanglaQrMerchantService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
