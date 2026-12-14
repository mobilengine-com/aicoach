import { glob } from 'glob';
import { readFile } from 'fs/promises';
import { DatabaseSync } from 'node:sqlite';
import ts from 'typescript';
import { generateCreateTableSQL, Solution } from '@mobilengine-com/vite-mobilengine-simulator';
import { join } from 'path';

function extractQueriesFromFile(filePath: string, sourceCode: string): Array<{ query: string; line: number }> {
    const queries: Array<{ query: string; line: number }> = [];
    const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);
    const constStrings = new Map<string, string>();

    function visit(node: ts.Node) {
        if (ts.isVariableStatement(node)) {
            for (const declaration of node.declarationList.declarations) {
                if (declaration.initializer && ts.isIdentifier(declaration.name) && 
                    (ts.isStringLiteral(declaration.initializer) || ts.isNoSubstitutionTemplateLiteral(declaration.initializer))) {
                    const isConst = (node.declarationList.flags & ts.NodeFlags.Const) !== 0;
                    if (isConst) {
                        constStrings.set(declaration.name.text, declaration.initializer.text);
                    }
                }
            }
        }
        
        if (ts.isCallExpression(node)) {
            const expression = node.expression;

            if (ts.isPropertyAccessExpression(expression) && expression.name.text === 'query') {
                const firstArg = node.arguments[0];
                if (firstArg && (ts.isStringLiteral(firstArg) || ts.isNoSubstitutionTemplateLiteral(firstArg))) {
                    const lineNumber = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;
                    queries.push({ query: firstArg.text, line: lineNumber });
                } else if (firstArg && ts.isTemplateExpression(firstArg)) {
                    let queryText = firstArg.head.text;
                    for (const span of firstArg.templateSpans) {
                        if (ts.isIdentifier(span.expression) && constStrings.has(span.expression.text)) {
                            queryText += constStrings.get(span.expression.text);
                        } else {
                            queryText += '?';
                        }
                        queryText += span.literal.text;
                    }
                    const lineNumber = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;
                    queries.push({ query: queryText, line: lineNumber });
                }
            } else if (ts.isIdentifier(expression) && expression.text === 'query') {
                const firstArg = node.arguments[0];
                if (firstArg && (ts.isStringLiteral(firstArg) || ts.isNoSubstitutionTemplateLiteral(firstArg))) {
                    const lineNumber = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;
                    queries.push({ query: firstArg.text, line: lineNumber });
                } else if (firstArg && ts.isTemplateExpression(firstArg)) {
                    let queryText = firstArg.head.text;
                    for (const span of firstArg.templateSpans) {
                        if (ts.isIdentifier(span.expression) && constStrings.has(span.expression.text)) {
                            queryText += constStrings.get(span.expression.text);
                        } else {
                            queryText += '?';
                        }
                        queryText += span.literal.text;
                    }
                    const lineNumber = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;
                    queries.push({ query: queryText, line: lineNumber });
                }
            }
        }

        ts.forEachChild(node, visit);
    }

    visit(sourceFile);
    return queries;
}

async function validateQueries() {
    const solution = new Solution(join(import.meta.dirname, '..'));
    const createTableSqls = Object.values(solution.reftabs).map(tab => generateCreateTableSQL(tab));
    const db = new DatabaseSync(':memory:');

    db.exec('begin transaction');
    for (const createTableSql of createTableSqls) {
        db.exec(createTableSql);
    }
    db.exec('commit');

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    db.function('removeaccents', { deterministic: true, varargs: false }, _ => null);

    let invalidQueries = 0;
    // A solution gyökeréhez képest keresünk, a .tsx fájlokat is (a TTA-ban a '../html_form/**/*.ts' a repón kívül keresett).
    const solutionDir = join(import.meta.dirname, '..');
    const tsFiles = await glob('html_form/**/*.{ts,tsx}', { cwd: solutionDir, ignore: ['html_form/db_schema.ts'] });
    console.log(`validateQueries: ${tsFiles.length} fájl`);
    for (const file of tsFiles) {
        const content = await readFile(join(solutionDir, file), 'utf-8');
        const queries = extractQueriesFromFile(file, content);

        for (const { query, line } of queries) {
            const normalizedQuery = query.replace(/:(\w+)/g, '?');

            try {
                db.prepare(normalizedQuery);
            } catch (error) {
                invalidQueries++;
                console.error(`✗ ${file}:${line}: ${error instanceof Error ? error.message : String(error)}`);
            }
        }
    }

    db.close();

    if (invalidQueries > 0) {
        process.exit(1);
    }
}

validateQueries();