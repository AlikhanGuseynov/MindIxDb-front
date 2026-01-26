import {ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output} from '@angular/core';
import { EChartsOption } from 'echarts';
import {MessagePartResChartPayload} from '@api/chat/models/message-part.res';
import {NgxEchartsDirective} from 'ngx-echarts';
import {NgIf} from '@angular/common';
import {SendToBoardButtonComponent} from '../../../features/boards/components/send-to-board-button/send-to-board-button.component';
import {WidgetActionRes} from '@shared/models/widget-action.res';
import {WidgetActionParams} from '@shared/models/widget-action.params';
import {Button} from 'primeng/button';

@Component({
  selector: 'app-chat-chart',
  imports: [
    NgxEchartsDirective,
    NgIf,
    SendToBoardButtonComponent,
    Button
  ],
  templateUrl: './chat-chart.component.html',
  styleUrl: './chat-chart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatChartComponent implements OnChanges {
  @Input({ required: true }) data!: MessagePartResChartPayload;
  @Input({ required: true }) messageId!: string;
  @Input({ required: true }) projectId!: string;
  @Input({ required: true }) orgId!: string;
  @Input() actions: WidgetActionParams[] = [];
  @Output() onActionClick = new EventEmitter<WidgetActionRes>();

  protected afterClickToButton($event: WidgetActionParams) {
    this.onActionClick.emit({
      action: $event.action,
      data: this.data,
      messageId: this.messageId,
      projectId: this.projectId,
      orgId: this.orgId,
    })
  }

  option: EChartsOption | null = null;

  ngOnChanges(): void {
    if (!this.data?.spec) {
      this.option = null;
      return;
    }

    this.option = this.buildEchartsOption(this.data.spec);
  }

  private buildEchartsOption(spec: MessagePartResChartPayload['spec']): EChartsOption {
    const { chartType, dataset, encoding, options } = spec;

    // Преобразуем табличный dataset -> objects для удобства
    const rowsAsObjects = this.toObjects(dataset.columns, dataset.rows);

    if (chartType === 'pie') {
      const nameKey = encoding.x;
      const valueKey = encoding.y[0];
      return {
        title: { text: this.data.title },
        tooltip: { trigger: 'item' },
        legend: { show: true },
        series: [
          {
            type: 'pie',
            data: rowsAsObjects.map(r => ({ name: r[nameKey], value: r[valueKey] })),
          },
        ],
        ...this.safeOptions(options),
      };
    }

    // line/bar/area
    const series = encoding.y.map((yKey: any) => ({
      type: chartType === 'area' ? 'line' : chartType,
      name: yKey,
      areaStyle: chartType === 'area' ? {} : undefined,
      data: rowsAsObjects.map(r => r[yKey]),
    }));

    return {
      title: { text: this.data.title },
      tooltip: { trigger: 'axis' },
      legend: { show: true },
      xAxis: { type: 'category', data: rowsAsObjects.map(r => r[encoding.x]) },
      yAxis: { type: 'value' },
      series,
      ...this.safeOptions(options),
    };
  }

  private toObjects(columns: string[], rows: (string | number | null)[][]): Record<string, any>[] {
    return rows.map((row) => {
      const obj: Record<string, any> = {};
      for (let i = 0; i < columns.length; i++) obj[columns[i]] = row[i];
      return obj;
    });
  }

  private safeOptions(options?: Record<string, unknown>): Record<string, unknown> {
    // Чтобы случайно не перезатереть обязательные поля, держим options как "добавочные"
    return options ? { ...options } : {};
  }


}
