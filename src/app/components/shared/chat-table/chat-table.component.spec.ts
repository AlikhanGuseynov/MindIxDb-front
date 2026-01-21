import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatTableComponent } from './chat-table.component';

describe('ChatTableComponent', () => {
  let component: ChatTableComponent;
  let fixture: ComponentFixture<ChatTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatTableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChatTableComponent);
    component = fixture.componentInstance;
    component.messageId = 'test-message-id';
    component.projectId = 'test-project-id';
    component.orgId = 'test-org-id';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
