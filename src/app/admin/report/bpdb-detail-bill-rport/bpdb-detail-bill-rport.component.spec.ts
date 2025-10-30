import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BPDBDetailBillRportComponent } from './bpdb-detail-bill-rport.component';

describe('BPDBDetailBillRportComponent', () => {
  let component: BPDBDetailBillRportComponent;
  let fixture: ComponentFixture<BPDBDetailBillRportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BPDBDetailBillRportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BPDBDetailBillRportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
