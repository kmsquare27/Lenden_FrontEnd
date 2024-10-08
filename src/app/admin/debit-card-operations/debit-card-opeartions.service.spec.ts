/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { DebitCardOpeartionsService } from './debit-card-opeartions.service';

describe('Service: DebitCardOpeartions', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DebitCardOpeartionsService]
    });
  });

  it('should ...', inject([DebitCardOpeartionsService], (service: DebitCardOpeartionsService) => {
    expect(service).toBeTruthy();
  }));
});
