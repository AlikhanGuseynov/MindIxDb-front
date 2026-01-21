import {WidgetRegistryService} from './widget-registry.service';
import {BoardWidgetType} from '@api/board-widgets/models/board-widget-type.enum';
import {TableResultWidgetComponent} from '../components/table-result-widget/table-result-widget.component';
import {ChartResultWidgetComponent} from '../components/chart-result-widget/chart-result-widget.component';
import {TextWidgetComponent} from '../components/text-widget/text-widget.component';

export function initializeWidgetRegistry(registry: WidgetRegistryService): void {
  registry.register(BoardWidgetType.Table, {
    component: TableResultWidgetComponent,
    defaultWidth: 6,
    defaultHeight: 4,
    supportsEdit: false
  });

  registry.register(BoardWidgetType.Chart, {
    component: ChartResultWidgetComponent,
    defaultWidth: 6,
    defaultHeight: 4,
    supportsEdit: false
  });

  registry.register(BoardWidgetType.Text, {
    component: TextWidgetComponent,
    defaultWidth: 4,
    defaultHeight: 3,
    supportsEdit: true
  });
}
