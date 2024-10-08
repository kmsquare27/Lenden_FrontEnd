import { TestBed } from '@angular/core/testing';

import { BanglaQrChargeFeeConfigService } from './bangla-qr-charge-fee-config.service';

describe('BanglaQrChargeFeeConfigService', () => {
  let service: BanglaQrChargeFeeConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BanglaQrChargeFeeConfigService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
