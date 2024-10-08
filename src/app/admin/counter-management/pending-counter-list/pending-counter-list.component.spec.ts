import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PendingCounterListComponent } from './pending-counter-list.component';

describe('PendingCounterListComponent', () => {
  let component: PendingCounterListComponent;
  let fixture: ComponentFixture<PendingCounterListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PendingCounterListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PendingCounterListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
