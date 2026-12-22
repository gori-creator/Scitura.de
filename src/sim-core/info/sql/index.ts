/** SQL-Baustein: kleine lesende SQL-Teilmenge mit Zwischenschritten und Relationenalgebra. */
export { algebraInputs, algebraLabel, algebraText, evalAlgebra, type AlgebraNode } from './algebra';
export { parseSql, SQL_KEYWORDS, tokenize as tokenizeSql, type Token as SqlToken, type TokenKind as SqlTokenKind } from './parse';
export { operands as conditionOperands, findTable, joinRelations, like as sqlLike, operandName, runSql, sameResult, type SqlRun, type Stage, type StageKind } from './run';
export { conditionText, operandText, queryLines, sqlLiteral } from './text';
export type { Aggregate, ColumnRef, Compare, Condition, Database, Operand, Query, Relation, ResultColumn, ResultRow, SelectItem, SqlError, SqlErrorCode, SqlValue, Table, TableColumn, TableRef } from './types';
