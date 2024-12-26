import { TestBed } from '@angular/core/testing';

import { DsrRegistrationService } from './dsr-registration.service';

describe('DsrRegistrationService', () => {
  let service: DsrRegistrationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DsrRegistrationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
