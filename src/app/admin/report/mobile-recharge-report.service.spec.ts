import { TestBed } from '@angular/core/testing';

import { MobileRechargeReportService } from './mobile-recharge-report.service';

describe('MobileRechargeReportService', () => {
  let service: MobileRechargeReportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MobileRechargeReportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
