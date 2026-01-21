import {Injectable, Type} from '@angular/core';
import {BoardWidgetType} from '@api/board-widgets/models/board-widget-type.enum';

export interface WidgetConfig {
  component: Type<any>;
  defaultWidth: number;
  defaultHeight: number;
  supportsEdit: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class WidgetRegistryService {
  private registry = new Map<BoardWidgetType, WidgetConfig>();

  register(type: BoardWidgetType, config: WidgetConfig): void {
    this.registry.set(type, config);
  }

  getConfig(type: BoardWidgetType): WidgetConfig | undefined {
    return this.registry.get(type);
  }

  getDefaultSize(type: BoardWidgetType): { w: number; h: number } {
    const config = this.getConfig(type);
    return {
      w: config?.defaultWidth ?? 4,
      h: config?.defaultHeight ?? 3
    };
  }

  supportsEdit(type: BoardWidgetType): boolean {
    return this.getConfig(type)?.supportsEdit ?? false;
  }
}
