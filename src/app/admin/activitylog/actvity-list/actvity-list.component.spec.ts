import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActvityListComponent } from './actvity-list.component';

describe('ActvityListComponent', () => {
  let component: ActvityListComponent;
  let fixture: ComponentFixture<ActvityListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ActvityListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActvityListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
