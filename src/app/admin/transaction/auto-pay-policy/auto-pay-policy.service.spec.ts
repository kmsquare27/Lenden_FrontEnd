import { TestBed } from '@angular/core/testing';

import { AutoPayPolicyService } from './auto-pay-policy.service';

describe('AutoPayPolicyService', () => {
  let service: AutoPayPolicyService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AutoPayPolicyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
