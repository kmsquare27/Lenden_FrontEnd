import { TestBed } from '@angular/core/testing';

import { NidlengthvalidationService } from './nidlengthvalidation.service';

describe('NidlengthvalidationService', () => {
  let service: NidlengthvalidationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NidlengthvalidationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
