import {Component, input, computed} from '@angular/core';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {CommonModule} from '@angular/common';
import {NgxEchartsModule} from 'ngx-echarts';
import {EChartsOption} from 'echarts';
import {MessagePartResChartPayload, MessagePartResTablePayload} from '@api/chat/models/message-part.res';

@Component({
  selector: 'app-chart-result-widget',
  standalone: true,
  imports: [CommonModule, NgxEchartsModule],
  templateUrl: './chart-result-widget.component.html',
  styleUrl: './chart-result-widget.component.scss'
})
export class ChartResultWidgetComponent {
  widget = input.required<BoardWidgetRes>();
  editMode = input<boolean>(false);
  tableData = input<MessagePartResChartPayload | MessagePartResTablePayload | undefined>(undefined);

  chartOptions = computed<EChartsOption | null>(() => {
    // Placeholder: parse widget data and create chart options
    // In real implementation, parse from widget's dataJson
    return {
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['Sample Data']
      },
      xAxis: {
        type: 'category',
        data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          name: 'Sample Data',
          type: 'line',
          data: [120, 200, 150, 80, 70, 110, 130]
        }
      ]
    };
  });
}
