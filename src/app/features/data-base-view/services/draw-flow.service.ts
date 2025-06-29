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
        Home: {
          data: {} as Record<string, any>
        }
      }
    };

    const tableIdMap = new Map<number, number>(); // table.id → nodeId
    tables.forEach((table, index) => {
      tableIdMap.set(table.id, index + 1);
    });

    tables.forEach((table, index) => {
      const nodeId = index + 1;

      const inputs: Record<string, any> = {};
      const outputs: Record<string, any> = {};

      table.columns.forEach((column) => {
        const key = column.name;

        if (column.isForeignKey && column.referenceTableId && column.referenceColumnId !== null) {
          inputs[key] = { connections: [] };
        }

        if (column.isPrimaryKey) {
          outputs[key] = { connections: [] };
        }
      });

      drawflow.drawflow.Home.data[nodeId] = {
        id: nodeId,
        name: "table",
        data: {
          tableId: table.id,
          tableName: table.name,
          columns: table.columns.map(c => c.name)
        },
        class: "table-node",
        html: this.generateNodeUi(table), // твоя функция
        typenode: false,
        inputs,
        outputs,
        pos_x: 100 + (index % 5) * 250,
        pos_y: 100 + Math.floor(index / 5) * 200
      };
    });

    // Создание связей между узлами
    tables.forEach((table, index) => {
      const sourceNodeId = index + 1;

      table.columns.forEach((column) => {
        if (
          column.isForeignKey &&
          column.referenceTableId &&
          column.referenceColumnId !== null
        ) {
          const targetNodeId = tableIdMap.get(column.referenceTableId);
          if (!targetNodeId) return;

          const targetTable = tables.find(t => t.id === column.referenceTableId);
          if (!targetTable) return;

          const refColumn = targetTable.columns[column.referenceColumnId];
          const outputKey = refColumn?.name;
          const inputKey = column.name;

          if (
            drawflow.drawflow.Home.data[targetNodeId]?.outputs[outputKey] &&
            drawflow.drawflow.Home.data[sourceNodeId]?.inputs[inputKey]
          ) {
            drawflow.drawflow.Home.data[targetNodeId].outputs[outputKey].connections.push({
              node: sourceNodeId,
              input: inputKey
            });

            drawflow.drawflow.Home.data[sourceNodeId].inputs[inputKey].connections.push({
              node: targetNodeId,
              output: outputKey
            });
          }
        }
      });
    });
    return drawflow;
  }

  generateNodeUi(table: TableSchema) {
    const rows = table.columns.map(col => `
    <div class="flex items-center justify-between px-3 py-2">
      <div class="text-blue-800 truncate">${col.name}</div>
      <div class="text-gray-500">${col.type}</div>
    </div>
  `).join('');

    return `
    <div class="w-[220px] rounded-xl border border-blue-200 bg-blue-50 shadow-sm text-sm text-blue-900 font-medium overflow-hidden">
      <div class="flex items-center justify-between bg-blue-100 px-3 py-2 border-b border-blue-200">
        <span class="truncate font-semibold text-sm">${table.name}</span>
        <span class="text-xs text-blue-600">${table.columns.length} полей</span>
      </div>
      <div class="divide-y divide-blue-100 text-xs">
        ${rows}
      </div>
      <div class="absolute top-2 left-[-10px] w-4 h-4 rounded-full bg-blue-500 drawflow-input"></div>
      <div class="absolute top-2 right-[-10px] w-4 h-4 rounded-full bg-blue-500 drawflow-output"></div>
    </div>
  `;
  }


}
