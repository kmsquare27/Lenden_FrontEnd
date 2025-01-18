import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TscReportComponent } from './tsc-report.component';

describe('TscReportComponent', () => {
  let component: TscReportComponent;
  let fixture: ComponentFixture<TscReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TscReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TscReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
