import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationConfigListComponent } from './notification-config-list.component';

describe('NotificationConfigListComponent', () => {
  let component: NotificationConfigListComponent;
  let fixture: ComponentFixture<NotificationConfigListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NotificationConfigListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotificationConfigListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
