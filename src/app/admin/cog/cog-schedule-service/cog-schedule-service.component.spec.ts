import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CogScheduleServiceComponent } from './cog-schedule-service.component';

describe('CogScheduleServiceComponent', () => {
  let component: CogScheduleServiceComponent;
  let fixture: ComponentFixture<CogScheduleServiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CogScheduleServiceComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CogScheduleServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
