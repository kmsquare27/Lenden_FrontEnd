import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NescoDetailBillReportComponent } from './nesco-detail-bill-report.component';

describe('NescoDetailBillReportComponent', () => {
  let component: NescoDetailBillReportComponent;
  let fixture: ComponentFixture<NescoDetailBillReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NescoDetailBillReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NescoDetailBillReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
