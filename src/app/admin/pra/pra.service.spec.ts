import { TestBed } from '@angular/core/testing';

import { PraService } from './pra.service';

describe('PraService', () => {
  let service: PraService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PraService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
