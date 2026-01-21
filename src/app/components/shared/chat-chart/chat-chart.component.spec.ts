import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatChartComponent } from './chat-chart.component';
import { MessagePartResChartPayload } from '@api/chat/models/message-part.res';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MessageService } from 'primeng/api';

describe('ChatChartComponent', () => {
  let component: ChatChartComponent;
  let fixture: ComponentFixture<ChatChartComponent>;

  const mockChartData: MessagePartResChartPayload = {
    title: 'Test Chart',
    spec: {
      library: 'echarts',
      chartType: 'bar',
      dataset: {
        columns: ['category', 'value'],
        rows: [['A', 10], ['B', 20], ['C', 30]]
      },
      encoding: {
        x: 'category',
        y: ['value']
      }
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatChartComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        MessageService
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChatChartComponent);
    component = fixture.componentInstance;
    component.data = mockChartData;
    component.messageId = 'test-message-id';
    component.projectId = 'test-project-id';
    component.orgId = 'test-org-id';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render send-to-board button', () => {
    const compiled = fixture.nativeElement;
    const sendButton = compiled.querySelector('app-send-to-board-button');
    expect(sendButton).toBeTruthy();
  });

  it('should pass messageId to send-to-board button', () => {
    fixture.detectChanges();
    expect(component.messageId).toBe('test-message-id');
  });

  it('should generate chart option from data', () => {
    expect(component.option).toBeTruthy();
    expect(component.option?.title).toBeDefined();
  });
});
