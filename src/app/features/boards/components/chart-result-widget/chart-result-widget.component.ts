import {Component, input, computed} from '@angular/core';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {CommonModule} from '@angular/common';
import {NgxEchartsModule} from 'ngx-echarts';
import {EChartsOption} from 'echarts';

@Component({
  selector: 'app-chart-result-widget',
  standalone: true,
  imports: [CommonModule, NgxEchartsModule],
  template: `
    @if (chartOptions()) {
      <div echarts [options]="chartOptions()!" class="h-full min-h-[200px]"></div>
    } @else {
      <div class="flex flex-col items-center justify-center h-full text-center">
        <i class="pi pi-chart-bar text-4xl text-gray-300 mb-2"></i>
        <p class="text-sm text-gray-700">Chart data not available</p>
      </div>
    }
  `
})
export class ChartResultWidgetComponent {
  widget = input.required<BoardWidgetRes>();
  editMode = input<boolean>(false);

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
