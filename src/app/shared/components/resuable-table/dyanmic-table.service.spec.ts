import { TestBed } from '@angular/core/testing';

import { DyanmicTableService } from './dyanmic-table.service';

describe('DyanmicTableService', () => {
  let service: DyanmicTableService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DyanmicTableService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
