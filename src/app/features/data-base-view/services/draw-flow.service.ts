import {Injectable} from '@angular/core';
import {TableSchema} from '@api/data-base/models/table-schema';
import Drawflow from 'drawflow';

@Injectable({
  providedIn: 'root'
})
export class DrawFlowService {

  private editor!: Drawflow;

  constructor() {
  }

  initDrawFlow(nativeElement: HTMLDivElement): Drawflow {
    this.editor = new Drawflow(nativeElement);
    this.editor.start();
    return this.editor;
  }

  import(tables: TableSchema[]) {
    this.editor.import(this.convertTablesToDrawflow(tables));
  }

  getEditor() {
    return this.editor;
  }

  convertTablesToDrawflow(tables: TableSchema[]) {
    const drawflow = {
      drawflow: {
        Home: { data: {} as Record<number, any> }
      }
    };

    // 1) сопоставляем table.id → nodeId
    const tableIdMap = new Map<number, number>();
    tables.forEach((tbl, i) => tableIdMap.set(tbl.id, i + 1));

    // 2) первый проход — создаём ноды с пустыми inputs/outputs
    tables.forEach((table, i) => {
      const nodeId = i + 1;
      const inputs: Record<string, { connections: any[] }> = {};
      const outputs: Record<string, { connections: any[] }> = {};

      for (const col of table.columns) {
        if (col.isForeignKey && col.referenceTableId != null) {
          inputs[col.name] = { connections: [] };
        }
        if (col.isPrimaryKey) {
          outputs[col.name] = { connections: [] };
        }
      }

      drawflow.drawflow.Home.data[nodeId] = {
        id: nodeId,
        name: 'table',
        data: {
          tableId: table.id,
          tableName: table.name,
          columns: table.columns.map((c: any) => c.name)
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

    // 3) второй проход — заполняем connections
    tables.forEach((table, i) => {
      const srcNodeId = i + 1;
      const srcNode  = drawflow.drawflow.Home.data[srcNodeId];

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

        // 1-based → 0-based fallback
        let refIdx = col.referenceColumnId as number;
        let refCol = tgtTable.columns[refIdx];
        if (!refCol) {
          refCol = tgtTable.columns[refIdx - 1];
        }
        if (!refCol) {
          console.warn(`Колонка ${col.referenceColumnId} в таблице ${tgtTable.name} не найдена`);
          continue;
        }

        const outputKey = refCol.name;
        const inputKey  = col.name;

        // проверяем, что в узле есть нужные поля
        if (!tgtNode.outputs?.[outputKey]) {
          console.warn(`outputs['${outputKey}'] отсутствует в ноде ${tgtNodeId}`);
        } else {
          tgtNode.outputs[outputKey].connections.push({
            node: srcNodeId,
            input: inputKey
          });
        }

        if (!srcNode.inputs?.[inputKey]) {
          console.warn(`inputs['${inputKey}'] отсутствует в ноде ${srcNodeId}`);
        } else {
          srcNode.inputs[inputKey].connections.push({
            node: tgtNodeId,
            output: outputKey
          });
        }
        console.log(srcNode)
      }
    });
    console.log(drawflow)
    return drawflow;
  }



  generateNodeUi(table: TableSchema) {
    // 1) HTML-строки для колонок
    const rows = table.columns.map(col => `
    <div class="flex items-center justify-between px-3 py-2">
      <div class="text-blue-800 truncate">${col.name}</div>
      <div class="text-gray-500">${col.type}</div>
    </div>
  `).join('');

    // 2) Порты входа (для FK)
    const inputsHtml = table.columns
      .filter(col => col.isForeignKey)
      .map(col => `
      <div class="drawflow-input port" data-input="${col.name}"></div>
    `).join('');

    // 3) Порты выхода (для PK)
    const outputsHtml = table.columns
      .filter(col => col.isPrimaryKey)
      .map(col => `
      <div class="drawflow-output port" data-output="${col.name}"></div>
    `).join('');

    // 4) Собираем всё вместе
    return `
    <div class="w-[220px] rounded-xl border border-blue-200 bg-blue-50 shadow-sm text-sm text-blue-900 font-medium overflow-hidden">
      <div class="flex items-center justify-between bg-blue-100 px-3 py-2 border-b border-blue-200">
        <span class="truncate font-semibold text-sm">${table.name}</span>
        <span class="text-xs text-blue-600">${table.columns.length} полей</span>
      </div>
      <div class="divide-y divide-blue-100 text-xs">
        ${rows}
      </div>
      <!-- вот они, порты для Drawflow -->
      ${inputsHtml}
      ${outputsHtml}
    </div>
  `;
  }



}
