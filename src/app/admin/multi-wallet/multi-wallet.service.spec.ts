import { TestBed } from '@angular/core/testing';

import { MultiWalletService } from './multi-wallet.service';

describe('MultiWalletService', () => {
  let service: MultiWalletService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MultiWalletService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
