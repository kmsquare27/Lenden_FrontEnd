import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComplainInfoTabComponent } from './complain-info-tab.component';

describe('ComplainInfoTabComponent', () => {
  let component: ComplainInfoTabComponent;
  let fixture: ComponentFixture<ComplainInfoTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ComplainInfoTabComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComplainInfoTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
