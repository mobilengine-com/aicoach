import { join } from 'path';
import { Solution } from '@mobilengine-com/vite-mobilengine-simulator';
import { writeFile } from 'fs/promises';

function xmlTypeToTsType(xmlType: string, notNull: boolean): string {
    const types: Record<string, string> = {
        'Text': 'string',
        'Integer': 'number',
        'Float': 'number',
        'Date': 'DateString',
        'Boolean': 'boolean',
        'Fileref': 'FilerefString'
    };
    const baseType = types[xmlType] ?? (() => { throw new Error(`Unknown XML type: ${xmlType}`); })();
    return notNull ? baseType : `${baseType} | null`;
}

async function generateSchema() {
    const baseDir = join(import.meta.dirname, '..');
    const solution = new Solution(baseDir);

    const schemas: Record<string, string> = {};

    const tables = Object.values(solution.reftabs);
    for (const table of tables) {
        const fields = table.columns
            .map(col => ({
                name: col.name,
                type: xmlTypeToTsType(col.type, col.notNull)
            }))
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(col => `    ${col.name}: ${col.type};`)
            .join('\n');

        schemas[table.name] = `export type ${table.name} = {\n${fields}\n}`;
    }

    const header = `
        // This file is auto-generated. Do not edit manually.
        // You can regenerate it with: npm run genDbSchema
        //
        // Tips for using these types:
        // 1. Use TypeScript's utility types (Partial, Pick, Omit, etc.) to create variations of the base types:
        //    type someFields = Pick<TableName, 'field1ToInclude' | 'field2ToInclude'>;
        //    type allButSomeFields = Omit<TableName, 'field1ToExclude' | 'field2ToExclude'>;
        // 2. You can make intersections of these types for complex queries.
        //    type fromTwoTables = Pick<TableOne, 'fieldA' | 'fieldB'> & Pick<TableTwo, 'fieldC' | 'fieldD'>;
        //

        /** Format: 'YYYY-MM-DDThh:mm:ss' */
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        type DateString = string;

        /** Format: 'guid|priority' */
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        type FilerefString = string;
    `;
    const cleanedHeader = header.split('\n').map(line => line.trim()).filter(line => line.length > 0).join('\n');
    
    const sortedTableNames = Object.keys(schemas).sort((a, b) => a.localeCompare(b));
    const sortedSchemas = sortedTableNames.map(name => schemas[name]).join('\n\n');
    
    const output = cleanedHeader + '\n\n' + sortedSchemas;
    await writeFile('html_form/db_schema.ts', output, 'utf-8');
}

generateSchema().catch(console.error);
