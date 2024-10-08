import { TestBed } from '@angular/core/testing';

import { BanglaQrSettlementService } from './bangla-qr-settlement.service';

describe('BanglaQrSettlementService', () => {
  let service: BanglaQrSettlementService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BanglaQrSettlementService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
