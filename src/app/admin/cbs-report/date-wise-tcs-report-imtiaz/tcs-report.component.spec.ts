import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TcsReportComponent } from './tcs-report.component';

describe('TcsReportComponent', () => {
  let component: TcsReportComponent;
  let fixture: ComponentFixture<TcsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TcsReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TcsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
