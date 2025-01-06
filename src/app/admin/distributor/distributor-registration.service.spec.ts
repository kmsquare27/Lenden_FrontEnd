import { TestBed } from '@angular/core/testing';

import { DistributorRegistrationService } from './distributor-registration.service';

describe('DistributorRegistrationService', () => {
  let service: DistributorRegistrationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DistributorRegistrationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
