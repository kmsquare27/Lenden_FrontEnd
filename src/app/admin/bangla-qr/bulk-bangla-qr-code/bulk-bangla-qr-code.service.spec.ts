import { TestBed } from '@angular/core/testing';

import { BulkBanglaQrCodeService } from './bulk-bangla-qr-code.service';

describe('BulkBanglaQrCodeService', () => {
  let service: BulkBanglaQrCodeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BulkBanglaQrCodeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
