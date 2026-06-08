import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JewelComponent } from './jewel';

describe('Jewel', () => {
  let component: JewelComponent;
  let fixture: ComponentFixture<JewelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JewelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JewelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
