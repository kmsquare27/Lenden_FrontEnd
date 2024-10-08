import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CogScheduleFormComponent } from './cog-schedule-form.component';

describe('CogScheduleFormComponent', () => {
  let component: CogScheduleFormComponent;
  let fixture: ComponentFixture<CogScheduleFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CogScheduleFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CogScheduleFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
