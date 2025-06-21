import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComplainformComponent } from './complainform.component';

describe('ComplainformComponent', () => {
  let component: ComplainformComponent;
  let fixture: ComponentFixture<ComplainformComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ComplainformComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComplainformComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
