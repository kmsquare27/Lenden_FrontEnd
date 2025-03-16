import { TestBed } from '@angular/core/testing';

import { PraListBaseService } from './pra-list-base.service';

describe('PraListBaseService', () => {
  let service: PraListBaseService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PraListBaseService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
