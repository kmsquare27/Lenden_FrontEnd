import { TestBed } from '@angular/core/testing';

import { MerchantBanglaQrCodeService } from './merchant-bangla-qr-code.service';

describe('MerchantBanglaQrCodeService', () => {
  let service: MerchantBanglaQrCodeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MerchantBanglaQrCodeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
