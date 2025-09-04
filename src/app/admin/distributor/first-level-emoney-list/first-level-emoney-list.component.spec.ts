import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FirstLevelEmoneyListComponent } from './first-level-emoney-list.component';

describe('FirstLevelEmoneyListComponent', () => {
  let component: FirstLevelEmoneyListComponent;
  let fixture: ComponentFixture<FirstLevelEmoneyListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FirstLevelEmoneyListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FirstLevelEmoneyListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
