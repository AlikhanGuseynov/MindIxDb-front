import {Injectable} from '@angular/core';
import {TableSchema} from '@api/data-base/models/table-schema';
import Drawflow from 'drawflow';

type NodeId = string;

@Injectable({
  providedIn: 'root'
})
export class DrawFlowService {

  private editor!: Drawflow;

  constructor() {
  }

  initDrawFlow(nativeElement: HTMLDivElement): Drawflow {
    this.editor = new Drawflow(nativeElement);
    this.editor.reroute = true;
    this.editor.reroute_fix_curvature = true;
    this.editor.force_first_input = false;
    this.editor.start();
    return this.editor;
  }

  import(tables: TableSchema[]) {
    // Очищаем граф перед импортом новых данных
    this.editor.clear();
    const a = this.convertTablesToDrawflow(tables);
    this.autoLayoutRadial(a.drawflow.Home.data);
    this.editor.import(a);
    this.addNodes(tables)
  }

  addNodes(tables: TableSchema[]) {
    const drawflow = {
      drawflow: {
        Home: {data: {} as Record<number, any>}
      }
    };

    // 1) сопоставляем table.id → nodeId
    const tableIdMap = new Map<number, number>();
    tables.forEach((tbl, i) => tableIdMap.set(tbl.id, i + 1));

    // 2) Создаём маппинги для input/output портов (колонка → номер порта)
    const nodeInputMaps = new Map<number, Map<string, number>>();  // nodeId → (colName → inputNumber)
    const nodeOutputMaps = new Map<number, Map<string, number>>(); // nodeId → (colName → outputNumber)

    // 3) первый проход — создаём ноды с inputs/outputs в формате input_1, output_1
    tables.forEach((table, i) => {
      const nodeId = i + 1;
      const inputs: Record<string, { connections: any[] }> = {};
      const outputs: Record<string, { connections: any[] }> = {};

      const inputMap = new Map<string, number>();
      const outputMap = new Map<string, number>();

      let inputCounter = 1;
      let outputCounter = 1;

      // Добавляем input для каждой FK-колонки
      for (const col of table.columns) {
          const inputKey = `input_${col.name}`;
          inputs[inputKey] = {connections: []};
          inputMap.set(col.name, inputCounter);
          inputCounter++;
      }

      // Добавляем output для каждой колонки (Drawflow рендерит output_1..N)
      for (const col of table.columns) {
        const outputKey = `output_${outputCounter}`;
        outputs[outputKey] = {connections: []};
        outputMap.set(col.name, outputCounter);
        outputCounter++;
      }

      // Если нет inputs, добавляем один по умолчанию для возможности соединения
      if (Object.keys(inputs).length === 0) {
        inputs['input_1'] = {connections: []};
      }

      // Если нет outputs, добавляем один по умолчанию для возможности соединения
      if (Object.keys(outputs).length === 0) {
        outputs['output_1'] = {connections: []};
      }

      nodeInputMaps.set(nodeId, inputMap);
      nodeOutputMaps.set(nodeId, outputMap);
    });

    // 4) второй проход — заполняем connections
    tables.forEach((table, i) => {
      const srcNodeId = i + 1;
      const srcNode = drawflow.drawflow.Home.data[srcNodeId];
      const srcInputMap = nodeInputMaps.get(srcNodeId)!;

      for (const col of table.columns) {
        if (!(col.isForeignKey && col.referenceTableId != null && col.referenceColumnId != null)) {
          continue;
        }
        const tgtNodeId = tableIdMap.get(col.referenceTableId!);
        if (!tgtNodeId) {
          console.warn(`Table ${col.referenceTableId} не найдена в map`);
          continue;
        }
        const tgtNode = drawflow.drawflow.Home.data[tgtNodeId];
        const tgtTable = tables.find(t => t.id === col.referenceTableId)!;
        const tgtOutputMap = nodeOutputMaps.get(tgtNodeId)!;

        // 1-based → 0-based fallback
        let refIdx = col.referenceColumnId as number;
        let refCol = tgtTable.columns.find(c => c.id === refIdx);
        if (!refCol) {
          refCol = tgtTable.columns[refIdx - 1];
        }
        if (!refCol) {
          console.warn(`Колонка ${col.referenceColumnId} в таблице ${tgtTable.name} не найдена`);
          continue;
        }

        const outputNum = tgtOutputMap.get(refCol.name);
        const inputNum = srcInputMap.get(col.name);

        if (outputNum == null) {
          console.warn(`output для '${refCol.name}' отсутствует в ноде ${tgtNodeId}`);
          continue;
        }
        if (inputNum == null) {
          console.warn(`input для '${col.name}' отсутствует в ноде ${srcNodeId}`);
          continue;
        }

        const outputKey = `output_${outputNum}`;
        const inputKey = `input_${col.name}`;
        this.editor.addConnection(tgtNodeId, srcNodeId, outputKey, inputKey)
      }
    });
    return drawflow;
  }

  getEditor() {
    return this.editor;
  }

  convertTablesToDrawflow(tables: TableSchema[]) {
    const drawflow = {
      drawflow: {
        Home: {data: {} as Record<number, any>}
      }
    };

    // 1) сопоставляем table.id → nodeId
    const tableIdMap = new Map<number, number>();
    tables.forEach((tbl, i) => tableIdMap.set(tbl.id, i + 1));

    // 2) Создаём маппинги для input/output портов (колонка → номер порта)
    const nodeInputMaps = new Map<number, Map<string, number>>();  // nodeId → (colName → inputNumber)
    const nodeOutputMaps = new Map<number, Map<string, number>>(); // nodeId → (colName → outputNumber)

    // 3) первый проход — создаём ноды с inputs/outputs в формате input_1, output_1
    tables.forEach((table, i) => {
      const nodeId = i + 1;
      const inputs: Record<string, { connections: any[] }> = {};
      const outputs: Record<string, { connections: any[] }> = {};

      const inputMap = new Map<string, number>();
      const outputMap = new Map<string, number>();

      let inputCounter = 1;
      let outputCounter = 1;

      // Добавляем input для каждой FK-колонки
      for (const col of table.columns) {
          const inputKey = `input_${col.name}`;
          inputs[inputKey] = {connections: []};
          inputMap.set(col.name, inputCounter);
          inputCounter++;
      }

      // Добавляем output для каждой колонки (Drawflow рендерит output_1..N)
      for (const col of table.columns) {
        const outputKey = `output_${outputCounter}`;
        outputs[outputKey] = {connections: []};
        outputMap.set(col.name, outputCounter);
        outputCounter++;
      }

      // Если нет inputs, добавляем один по умолчанию для возможности соединения
      if (Object.keys(inputs).length === 0) {
        inputs['input_1'] = {connections: []};
      }

      // Если нет outputs, добавляем один по умолчанию для возможности соединения
      if (Object.keys(outputs).length === 0) {
        outputs['output_1'] = {connections: []};
      }

      nodeInputMaps.set(nodeId, inputMap);
      nodeOutputMaps.set(nodeId, outputMap);

      drawflow.drawflow.Home.data[nodeId] = {
        id: nodeId,
        name: table.name,
        data: {
          table
        },
        class: 'table-node',
        html: this.generateNodeUi(table),
        typenode: false,
        inputs,
        outputs,
        pos_x: 100 + (i % 5) * 250,
        pos_y: 100 + Math.floor(i / 5) * 200
      };
    });

    // 4) второй проход — заполняем connections
    return drawflow;
  }

  generateNodeUi(table: TableSchema) {
    const rows = table.columns.map(col => {
      const hasDisplayName = col.displayName && col.displayName !== col.name;
      const mainText = hasDisplayName ? col.displayName : col.name;
      const subtitle = hasDisplayName ? `<div class="text-gray-400 text-[10px] truncate">${col.name}</div>` : '';
      const tooltipAttr = hasDisplayName ? `data-tooltip="${col.description}"` : '';
      const tooltipClass = hasDisplayName ? 'has-tooltip' : '';

      return `
    <div class="flex items-center justify-between px-3 py-1 border-none ${tooltipClass}" ${tooltipAttr}>
      <div class="flex flex-col min-w-0 flex-1 mr-2">
        <div class="truncate text-gray-800">${mainText}</div>
        ${subtitle}
      </div>
      <div class="text-gray-500 text-xs shrink-0">${col.type}</div>
    </div>
  `;
    }).join('');

    const hasTableDisplayName = Boolean(table.displayName);
    const tableMainText = hasTableDisplayName ? table.displayName : table.name;
    const tableSubtitle = hasTableDisplayName ? `<div class="text-gray-400 text-[10px] truncate">${table.name}</div>` : '';
    const tableTooltipAttr = table.description ? `data-tooltip="${this.escapeHtml(table.description)}"` : '';
    const tableTooltipClass = table.description ? 'has-tooltip' : '';

    return `
    <div class="w-[250px] node-custom-inner rounded-lg border border-gray-300 bg-white shadow-sm text-sm text-gray-800 font-medium">
      <div class="flex items-center justify-between px-3 py-2 border-none overflow-hidden rounded-t-lg ${tableTooltipClass}" ${tableTooltipAttr}>
        <div class="flex flex-col min-w-0 flex-1 mr-2">
          <span class="truncate font-semibold text-sm"><b>${tableMainText}</b></span>
          ${tableSubtitle}
        </div>
        <span class="text-xs text-gray-500 shrink-0">
        <b>${table.columns.length}</b>
        <i class="pi pi-database" style="font-size: 10px"></i>
        </span>
      </div>
      <div class="divide-y divide-gray-200 text-xs overflow-visible">
        ${rows}
      </div>
    </div>
  `;
  }


  updateNodeHtml(nodeId: number, table: TableSchema): void {
    if (!this.editor) {
      console.warn('Editor не инициализирован');
      return;
    }
    const nodeElement = document.querySelector(`#node-${nodeId} .drawflow_content_node`);
    if (nodeElement) {
      nodeElement.innerHTML = this.generateNodeUi(table);
    }
  }

  clear(): void {
    if (!this.editor) {
      console.warn('Editor не инициализирован');
      return;
    }
    this.editor.clear();
  }

  refresh(tables: TableSchema[]): void {
    if (!this.editor) {
      console.warn('Editor не инициализирован');
      return;
    }
    // import уже включает clear(), поэтому не нужно вызывать дважды
    this.import(tables);
  }

  removeNode(nodeId: number): void {
    if (!this.editor) {
      console.warn('Editor не инициализирован');
      return;
    }
    this.editor.removeNodeId(`node-${nodeId}`);
  }

  export(): any {
    if (!this.editor) {
      console.warn('Editor не инициализирован');
      return null;
    }
    return this.editor.export();
  }

  setZoom(zoom: number): void {
    if (!this.editor) {
      console.warn('Editor не инициализирован');
      return;
    }
    this.editor.zoom = zoom;
    this.editor.canvas_x = (this.editor.canvas_x * zoom) / this.editor.zoom;
    this.editor.canvas_y = (this.editor.canvas_y * zoom) / this.editor.zoom;
  }

  centerCanvas(): void {
    if (!this.editor) {
      console.warn('Editor не инициализирован');
      return;
    }
    this.editor.canvas_x = 0;
    this.editor.canvas_y = 0;
    this.editor.zoom = 1;
  }

  autoLayoutRadial(
    data: Record<string, any>,
    opts?: {
      centerX?: number;
      centerY?: number;
      minRadius?: number;
      maxRadius?: number;
    }
  ) {
    const centerX = opts?.centerX ?? 600;
    const centerY = opts?.centerY ?? 400;
    const minRadius = opts?.minRadius ?? 180;
    const maxRadius = opts?.maxRadius ?? 420;

    const nodes = Object.values(data);

    // 1) считаем степень
    const degree: Record<string, number> = {};

    nodes.forEach((n: any) => {
      let d = 0;

      Object.values(n.outputs ?? {}).forEach((o: any) => {
        d += o.connections?.length ?? 0;
      });

      Object.values(n.inputs ?? {}).forEach((i: any) => {
        d += i.connections?.length ?? 0;
      });

      degree[n.id] = d;
    });

    // 2) сортировка: самые связанные — ближе к центру
    const sorted = [...nodes].sort(
      (a: any, b: any) => (degree[b.id] ?? 0) - (degree[a.id] ?? 0)
    );

    const maxDegree = Math.max(...Object.values(degree), 1);

    // 3) размещение
    sorted.forEach((node: any, index: number) => {
      const angle = (2 * Math.PI * index) / sorted.length;

      // чем больше degree — тем меньше радиус
      const norm = 1 - (degree[node.id] ?? 0) / maxDegree;
      const radius = minRadius + norm * (maxRadius - minRadius);

      node.pos_x = Math.round(centerX + radius * Math.cos(angle));
      node.pos_y = Math.round(centerY + radius * Math.sin(angle));
    });
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

}
