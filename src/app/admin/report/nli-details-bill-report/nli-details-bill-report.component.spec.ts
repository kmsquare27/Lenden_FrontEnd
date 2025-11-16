import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NLIDetailsBillReportComponent } from './nli-details-bill-report.component';

describe('NLIDetailsBillReportComponent', () => {
  let component: NLIDetailsBillReportComponent;
  let fixture: ComponentFixture<NLIDetailsBillReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NLIDetailsBillReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NLIDetailsBillReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
