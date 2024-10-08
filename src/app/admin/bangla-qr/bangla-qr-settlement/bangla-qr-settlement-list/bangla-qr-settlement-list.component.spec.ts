import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BanglaQrSettlementListComponent } from './bangla-qr-settlement-list.component';

describe('BanglaQrSettlementListComponent', () => {
  let component: BanglaQrSettlementListComponent;
  let fixture: ComponentFixture<BanglaQrSettlementListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BanglaQrSettlementListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BanglaQrSettlementListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
