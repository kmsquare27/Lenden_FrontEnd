import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TelcoReportComponent } from './telco-report.component';

describe('TelcoReportComponent', () => {
  let component: TelcoReportComponent;
  let fixture: ComponentFixture<TelcoReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TelcoReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TelcoReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
