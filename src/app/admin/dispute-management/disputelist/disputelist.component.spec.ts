import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisputelistComponent } from './disputelist.component';

describe('DisputelistComponent', () => {
  let component: DisputelistComponent;
  let fixture: ComponentFixture<DisputelistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DisputelistComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DisputelistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
