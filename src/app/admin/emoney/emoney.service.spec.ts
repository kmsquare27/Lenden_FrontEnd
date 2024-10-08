import { TestBed } from '@angular/core/testing';

import { EmoneyService } from './emoney.service';

describe('EmoneyService', () => {
  let service: EmoneyService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EmoneyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
