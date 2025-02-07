import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankWiseTcsreportComponent } from './bank-wise-tcsreport.component';

describe('BankWiseTcsreportComponent', () => {
  let component: BankWiseTcsreportComponent;
  let fixture: ComponentFixture<BankWiseTcsreportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BankWiseTcsreportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BankWiseTcsreportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
