import { TestBed } from '@angular/core/testing';

import { UssdTelcoService } from './ussd-telco.service';

describe('UssdTelcoService', () => {
  let service: UssdTelcoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UssdTelcoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
