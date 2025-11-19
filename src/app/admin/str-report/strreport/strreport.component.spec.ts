import { ComponentFixture, TestBed } from '@angular/core/testing';

import { STRReportComponent } from './strreport.component';

describe('STRReportComponent', () => {
  let component: STRReportComponent;
  let fixture: ComponentFixture<STRReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ STRReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(STRReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
