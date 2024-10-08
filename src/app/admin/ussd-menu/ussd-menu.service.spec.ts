import { TestBed } from '@angular/core/testing';

import { UssdMenuService } from './ussd-menu.service';

describe('UssdMenuService', () => {
  let service: UssdMenuService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UssdMenuService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
