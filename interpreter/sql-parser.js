class Lexer {
  constructor(input) {
    this.input = input;
    this.position = 0;
    this.tokens = [];
    this.charClassDepth = 0;
    this.templateDepth = 0;
    this.templateBraceDepthStack = [];
    this._bucketsReady = false;
    this._firstCharBuckets = null;
    this._hasPureWs = false;
    this._wsSpace = false;
    this._wsTab = false;
    this._wsLf = false;
    this._wsCr = false;
    this._hasParenComment = false;
    this.tokenPatterns = [    { type: 'TOKEN__3B_', regex: /^;/ },    { type: 'TOKEN__2E_', regex: /^\./ },    { type: 'TOKEN__3D_', regex: /^=/ },    { type: 'TOKEN__28_', regex: /^\(/ },    { type: 'TOKEN__29_', regex: /^\)/ },    { type: 'TOKEN__2C_', regex: /^,/ },    { type: 'TOKEN__2B_', regex: /^\+/ },    { type: 'TOKEN__2D_', regex: /^-/ },    { type: 'TOKEN__2A_', regex: /^\*/ },    { type: 'TOKEN__2F_', regex: /^\// },    { type: 'TOKEN__25_', regex: /^%/ },    { type: 'TOKEN__3C_', regex: /^</ },    { type: 'TOKEN__3E_', regex: /^>/ },    { type: 'TOKEN__3C__3D_', regex: /^<=/ },    { type: 'TOKEN__3E__3D_', regex: /^>=/ },    { type: 'TOKEN__3C__3E_', regex: /^<>/ },    { type: 'TOKEN__21__3D_', regex: /^!=/ },    { type: 'TOKEN__7C__7C_', regex: /^\|\|/ },    { type: 'TOKEN__3A_', regex: /^:/ },    { type: 'TOKEN__40_', regex: /^@/ },    { type: 'TOKEN__24_', regex: /^\$/ },    { type: 'TOKEN__3D__3D_', regex: /^==/ },    { type: 'TOKEN__26_', regex: /^&/ },    { type: 'TOKEN__7C_', regex: /^\|/ },    { type: 'TOKEN__3C__3C_', regex: /^<</ },    { type: 'TOKEN__3E__3E_', regex: /^>>/ },    { type: 'TOKEN__2D__3E_', regex: /^->/ },    { type: 'TOKEN__2D__3E__3E_', regex: /^->>/ },    { type: 'TOKEN__7E_', regex: /^~/ },    { type: 'KW_SELECT', regex: /^[sS][eE][lL][eE][cC][tT]/ },    { type: 'KW_FROM', regex: /^[fF][rR][oO][mM]/ },    { type: 'KW_WHERE', regex: /^[wW][hH][eE][rR][eE]/ },    { type: 'KW_GROUP', regex: /^[gG][rR][oO][uU][pP]/ },    { type: 'KW_HAVING', regex: /^[hH][aA][vV][iI][nN][gG]/ },    { type: 'KW_ORDER', regex: /^[oO][rR][dD][eE][rR]/ },    { type: 'KW_BY', regex: /^[bB][yY]/ },    { type: 'KW_LIMIT', regex: /^[lL][iI][mM][iI][tT]/ },    { type: 'KW_OFFSET', regex: /^[oO][fF][fF][sS][eE][tT]/ },    { type: 'KW_DISTINCT', regex: /^[dD][iI][sS][tT][iI][nN][cC][tT]/ },    { type: 'KW_ALL', regex: /^[aA][lL][lL]/ },    { type: 'KW_AS', regex: /^[aA][sS]/ },    { type: 'KW_WINDOW', regex: /^[wW][iI][nN][dD][oO][wW]/ },    { type: 'KW_PARTITION', regex: /^[pP][aA][rR][tT][iI][tT][iI][oO][nN]/ },    { type: 'KW_OVER', regex: /^[oO][vV][eE][rR]/ },    { type: 'KW_FILTER', regex: /^[fF][iI][lL][tT][eE][rR]/ },    { type: 'KW_JOIN', regex: /^[jJ][oO][iI][nN]/ },    { type: 'KW_INNER', regex: /^[iI][nN][nN][eE][rR]/ },    { type: 'KW_LEFT', regex: /^[lL][eE][fF][tT]/ },    { type: 'KW_RIGHT', regex: /^[rR][iI][gG][hH][tT]/ },    { type: 'KW_FULL', regex: /^[fF][uU][lL][lL]/ },    { type: 'KW_OUTER', regex: /^[oO][uU][tT][eE][rR]/ },    { type: 'KW_CROSS', regex: /^[cC][rR][oO][sS][sS]/ },    { type: 'KW_NATURAL', regex: /^[nN][aA][tT][uU][rR][aA][lL]/ },    { type: 'KW_ON', regex: /^[oO][nN]/ },    { type: 'KW_USING', regex: /^[uU][sS][iI][nN][gG]/ },    { type: 'KW_INSERT', regex: /^[iI][nN][sS][eE][rR][tT]/ },    { type: 'KW_INTO', regex: /^[iI][nN][tT][oO]/ },    { type: 'KW_VALUES', regex: /^[vV][aA][lL][uU][eE][sS]/ },    { type: 'KW_UPDATE', regex: /^[uU][pP][dD][aA][tT][eE]/ },    { type: 'KW_SET', regex: /^[sS][eE][tT]/ },    { type: 'KW_DELETE', regex: /^[dD][eE][lL][eE][tT][eE]/ },    { type: 'KW_REPLACE', regex: /^[rR][eE][pP][lL][aA][cC][eE]/ },    { type: 'KW_RETURNING', regex: /^[rR][eE][tT][uU][rR][nN][iI][nN][gG]/ },    { type: 'KW_DO', regex: /^[dD][oO]/ },    { type: 'KW_NOTHING', regex: /^[nN][oO][tT][hH][iI][nN][gG]/ },    { type: 'KW_CONFLICT', regex: /^[cC][oO][nN][fF][lL][iI][cC][tT]/ },    { type: 'KW_CREATE', regex: /^[cC][rR][eE][aA][tT][eE]/ },    { type: 'KW_ALTER', regex: /^[aA][lL][tT][eE][rR]/ },    { type: 'KW_DROP', regex: /^[dD][rR][oO][pP]/ },    { type: 'KW_TABLE', regex: /^[tT][aA][bB][lL][eE]/ },    { type: 'KW_INDEX', regex: /^[iI][nN][dD][eE][xX]/ },    { type: 'KW_VIEW', regex: /^[vV][iI][eE][wW]/ },    { type: 'KW_TRIGGER', regex: /^[tT][rR][iI][gG][gG][eE][rR]/ },    { type: 'KW_VIRTUAL', regex: /^[vV][iI][rR][tT][uU][aA][lL]/ },    { type: 'KW_TEMP', regex: /^[tT][eE][mM][pP]/ },    { type: 'KW_TEMPORARY', regex: /^[tT][eE][mM][pP][oO][rR][aA][rR][yY]/ },    { type: 'KW_RENAME', regex: /^[rR][eE][nN][aA][mM][eE]/ },    { type: 'KW_COLUMN', regex: /^[cC][oO][lL][uU][mM][nN]/ },    { type: 'KW_ADD', regex: /^[aA][dD][dD]/ },    { type: 'KW_PRIMARY', regex: /^[pP][rR][iI][mM][aA][rR][yY]/ },    { type: 'KW_KEY', regex: /^[kK][eE][yY]/ },    { type: 'KW_UNIQUE', regex: /^[uU][nN][iI][qQ][uU][eE]/ },    { type: 'KW_CHECK', regex: /^[cC][hH][eE][cC][kK]/ },    { type: 'KW_DEFAULT', regex: /^[dD][eE][fF][aA][uU][lL][tT]/ },    { type: 'KW_COLLATE', regex: /^[cC][oO][lL][lL][aA][tT][eE]/ },    { type: 'KW_REFERENCES', regex: /^[rR][eE][fF][eE][rR][eE][nN][cC][eE][sS]/ },    { type: 'KW_FOREIGN', regex: /^[fF][oO][rR][eE][iI][gG][nN]/ },    { type: 'KW_AUTOINCREMENT', regex: /^[aA][uU][tT][oO][iI][nN][cC][rR][eE][mM][eE][nN][tT]/ },    { type: 'KW_CONSTRAINT', regex: /^[cC][oO][nN][sS][tT][rR][aA][iI][nN][tT]/ },    { type: 'KW_DEFERRABLE', regex: /^[dD][eE][fF][eE][rR][rR][aA][bB][lL][eE]/ },    { type: 'KW_INITIALLY', regex: /^[iI][nN][iI][tT][iI][aA][lL][lL][yY]/ },    { type: 'KW_DEFERRED', regex: /^[dD][eE][fF][eE][rR][rR][eE][dD]/ },    { type: 'KW_IMMEDIATE', regex: /^[iI][mM][mM][eE][dD][iI][aA][tT][eE]/ },    { type: 'KW_CASCADE', regex: /^[cC][aA][sS][cC][aA][dD][eE]/ },    { type: 'KW_RESTRICT', regex: /^[rR][eE][sS][tT][rR][iI][cC][tT]/ },    { type: 'KW_ACTION', regex: /^[aA][cC][tT][iI][oO][nN]/ },    { type: 'KW_GENERATED', regex: /^[gG][eE][nN][eE][rR][aA][tT][eE][dD]/ },    { type: 'KW_ALWAYS', regex: /^[aA][lL][wW][aA][yY][sS]/ },    { type: 'KW_STORED', regex: /^[sS][tT][oO][rR][eE][dD]/ },    { type: 'KW_STRICT', regex: /^[sS][tT][rR][iI][cC][tT]/ },    { type: 'KW_WITHOUT', regex: /^[wW][iI][tT][hH][oO][uU][tT]/ },    { type: 'KW_ROWID', regex: /^[rR][oO][wW][iI][dD]/ },    { type: 'KW_AND', regex: /^[aA][nN][dD]/ },    { type: 'KW_OR', regex: /^[oO][rR]/ },    { type: 'KW_NOT', regex: /^[nN][oO][tT]/ },    { type: 'KW_IS', regex: /^[iI][sS]/ },    { type: 'KW_NULL', regex: /^[nN][uU][lL][lL]/ },    { type: 'KW_ISNULL', regex: /^[iI][sS][nN][uU][lL][lL]/ },    { type: 'KW_NOTNULL', regex: /^[nN][oO][tT][nN][uU][lL][lL]/ },    { type: 'KW_BETWEEN', regex: /^[bB][eE][tT][wW][eE][eE][nN]/ },    { type: 'KW_IN', regex: /^[iI][nN]/ },    { type: 'KW_LIKE', regex: /^[lL][iI][kK][eE]/ },    { type: 'KW_GLOB', regex: /^[gG][lL][oO][bB]/ },    { type: 'KW_REGEXP', regex: /^[rR][eE][gG][eE][xX][pP]/ },    { type: 'KW_MATCH', regex: /^[mM][aA][tT][cC][hH]/ },    { type: 'KW_ESCAPE', regex: /^[eE][sS][cC][aA][pP][eE]/ },    { type: 'KW_EXISTS', regex: /^[eE][xX][iI][sS][tT][sS]/ },    { type: 'KW_TRUE', regex: /^[tT][rR][uU][eE]/ },    { type: 'KW_FALSE', regex: /^[fF][aA][lL][sS][eE]/ },    { type: 'KW_ANY', regex: /^[aA][nN][yY]/ },    { type: 'KW_SOME', regex: /^[sS][oO][mM][eE]/ },    { type: 'KW_CASE', regex: /^[cC][aA][sS][eE]/ },    { type: 'KW_WHEN', regex: /^[wW][hH][eE][nN]/ },    { type: 'KW_THEN', regex: /^[tT][hH][eE][nN]/ },    { type: 'KW_ELSE', regex: /^[eE][lL][sS][eE]/ },    { type: 'KW_END', regex: /^[eE][nN][dD]/ },    { type: 'KW_CAST', regex: /^[cC][aA][sS][tT]/ },    { type: 'KW_RAISE', regex: /^[rR][aA][iI][sS][eE]/ },    { type: 'KW_CURRENT_DATE', regex: /^[cC][uU][rR][rR][eE][nN][tT]_[dD][aA][tT][eE]/ },    { type: 'KW_CURRENT_TIME', regex: /^[cC][uU][rR][rR][eE][nN][tT]_[tT][iI][mM][eE]/ },    { type: 'KW_CURRENT_TIMESTAMP', regex: /^[cC][uU][rR][rR][eE][nN][tT]_[tT][iI][mM][eE][sS][tT][aA][mM][pP]/ },    { type: 'KW_BEGIN', regex: /^[bB][eE][gG][iI][nN]/ },    { type: 'KW_COMMIT', regex: /^[cC][oO][mM][mM][iI][tT]/ },    { type: 'KW_ROLLBACK', regex: /^[rR][oO][lL][lL][bB][aA][cC][kK]/ },    { type: 'KW_SAVEPOINT', regex: /^[sS][aA][vV][eE][pP][oO][iI][nN][tT]/ },    { type: 'KW_RELEASE', regex: /^[rR][eE][lL][eE][aA][sS][eE]/ },    { type: 'KW_TRANSACTION', regex: /^[tT][rR][aA][nN][sS][aA][cC][tT][iI][oO][nN]/ },    { type: 'KW_EXCLUSIVE', regex: /^[eE][xX][cC][lL][uU][sS][iI][vV][eE]/ },    { type: 'KW_PRAGMA', regex: /^[pP][rR][aA][gG][mM][aA]/ },    { type: 'KW_VACUUM', regex: /^[vV][aA][cC][uU][uU][mM]/ },    { type: 'KW_ANALYZE', regex: /^[aA][nN][aA][lL][yY][zZ][eE]/ },    { type: 'KW_REINDEX', regex: /^[rR][eE][iI][nN][dD][eE][xX]/ },    { type: 'KW_ATTACH', regex: /^[aA][tT][tT][aA][cC][hH]/ },    { type: 'KW_DETACH', regex: /^[dD][eE][tT][aA][cC][hH]/ },    { type: 'KW_DATABASE', regex: /^[dD][aA][tT][aA][bB][aA][sS][eE]/ },    { type: 'KW_EXPLAIN', regex: /^[eE][xX][pP][lL][aA][iI][nN]/ },    { type: 'KW_QUERY', regex: /^[qQ][uU][eE][rR][yY]/ },    { type: 'KW_PLAN', regex: /^[pP][lL][aA][nN]/ },    { type: 'KW_ROWS', regex: /^[rR][oO][wW][sS]/ },    { type: 'KW_RANGE', regex: /^[rR][aA][nN][gG][eE]/ },    { type: 'KW_GROUPS', regex: /^[gG][rR][oO][uU][pP][sS]/ },    { type: 'KW_UNBOUNDED', regex: /^[uU][nN][bB][oO][uU][nN][dD][eE][dD]/ },    { type: 'KW_PRECEDING', regex: /^[pP][rR][eE][cC][eE][dD][iI][nN][gG]/ },    { type: 'KW_FOLLOWING', regex: /^[fF][oO][lL][lL][oO][wW][iI][nN][gG]/ },    { type: 'KW_CURRENT', regex: /^[cC][uU][rR][rR][eE][nN][tT]/ },    { type: 'KW_ROW', regex: /^[rR][oO][wW]/ },    { type: 'KW_EXCLUDE', regex: /^[eE][xX][cC][lL][uU][dD][eE]/ },    { type: 'KW_NO', regex: /^[nN][oO]/ },    { type: 'KW_OTHERS', regex: /^[oO][tT][hH][eE][rR][sS]/ },    { type: 'KW_TIES', regex: /^[tT][iI][eE][sS]/ },    { type: 'KW_FIRST', regex: /^[fF][iI][rR][sS][tT]/ },    { type: 'KW_LAST', regex: /^[lL][aA][sS][tT]/ },    { type: 'KW_NULLS', regex: /^[nN][uU][lL][lL][sS]/ },    { type: 'KW_ABORT', regex: /^[aA][bB][oO][rR][tT]/ },    { type: 'KW_AFTER', regex: /^[aA][fF][tT][eE][rR]/ },    { type: 'KW_ASC', regex: /^[aA][sS][cC]/ },    { type: 'KW_BEFORE', regex: /^[bB][eE][fF][oO][rR][eE]/ },    { type: 'KW_BIG', regex: /^[bB][iI][gG]/ },    { type: 'KW_BIGINT', regex: /^[bB][iI][gG][iI][nN][tT]/ },    { type: 'KW_BINARY', regex: /^[bB][iI][nN][aA][rR][yY]/ },    { type: 'KW_BIT', regex: /^[bB][iI][tT]/ },    { type: 'KW_BLOB', regex: /^[bB][lL][oO][bB]/ },    { type: 'KW_BOOLEAN', regex: /^[bB][oO][oO][lL][eE][aA][nN]/ },    { type: 'KW_CHAR', regex: /^[cC][hH][aA][rR]/ },    { type: 'KW_CHARACTER', regex: /^[cC][hH][aA][rR][aA][cC][tT][eE][rR]/ },    { type: 'KW_CLOB', regex: /^[cC][lL][oO][bB]/ },    { type: 'KW_DATE', regex: /^[dD][aA][tT][eE]/ },    { type: 'KW_DATETIME', regex: /^[dD][aA][tT][eE][tT][iI][mM][eE]/ },    { type: 'KW_DECIMAL', regex: /^[dD][eE][cC][iI][mM][aA][lL]/ },    { type: 'KW_DESC', regex: /^[dD][eE][sS][cC]/ },    { type: 'KW_DOUBLE', regex: /^[dD][oO][uU][bB][lL][eE]/ },    { type: 'KW_EACH', regex: /^[eE][aA][cC][hH]/ },    { type: 'KW_EXCEPT', regex: /^[eE][xX][cC][eE][pP][tT]/ },    { type: 'KW_FAIL', regex: /^[fF][aA][iI][lL]/ },    { type: 'KW_FLOAT', regex: /^[fF][lL][oO][aA][tT]/ },    { type: 'KW_FOR', regex: /^[fF][oO][rR]/ },    { type: 'KW_IF', regex: /^[iI][fF]/ },    { type: 'KW_IGNORE', regex: /^[iI][gG][nN][oO][rR][eE]/ },    { type: 'KW_INDEXED', regex: /^[iI][nN][dD][eE][xX][eE][dD]/ },    { type: 'KW_INSTEAD', regex: /^[iI][nN][sS][tT][eE][aA][dD]/ },    { type: 'KW_INT', regex: /^[iI][nN][tT]/ },    { type: 'KW_INTEGER', regex: /^[iI][nN][tT][eE][gG][eE][rR]/ },    { type: 'KW_INTERSECT', regex: /^[iI][nN][tT][eE][rR][sS][eE][cC][tT]/ },    { type: 'KW_MATERIALIZED', regex: /^[mM][aA][tT][eE][rR][iI][aA][lL][iI][zZ][eE][dD]/ },    { type: 'KW_MEDIUMINT', regex: /^[mM][eE][dD][iI][uU][mM][iI][nN][tT]/ },    { type: 'KW_NATIONAL', regex: /^[nN][aA][tT][iI][oO][nN][aA][lL]/ },    { type: 'KW_NATIVE', regex: /^[nN][aA][tT][iI][vV][eE]/ },    { type: 'KW_NCHAR', regex: /^[nN][cC][hH][aA][rR]/ },    { type: 'KW_NUMERIC', regex: /^[nN][uU][mM][eE][rR][iI][cC]/ },    { type: 'KW_NVARCHAR', regex: /^[nN][vV][aA][rR][cC][hH][aA][rR]/ },    { type: 'KW_OF', regex: /^[oO][fF]/ },    { type: 'KW_OFF', regex: /^[oO][fF][fF]/ },    { type: 'KW_PRECISION', regex: /^[pP][rR][eE][cC][iI][sS][iI][oO][nN]/ },    { type: 'KW_REAL', regex: /^[rR][eE][aA][lL]/ },    { type: 'KW_RECURSIVE', regex: /^[rR][eE][cC][uU][rR][sS][iI][vV][eE]/ },    { type: 'KW_SMALLINT', regex: /^[sS][mM][aA][lL][lL][iI][nN][tT]/ },    { type: 'KW_TEXT', regex: /^[tT][eE][xX][tT]/ },    { type: 'KW_TIME', regex: /^[tT][iI][mM][eE]/ },    { type: 'KW_TIMESTAMP', regex: /^[tT][iI][mM][eE][sS][tT][aA][mM][pP]/ },    { type: 'KW_TINYINT', regex: /^[tT][iI][nN][yY][iI][nN][tT]/ },    { type: 'KW_TO', regex: /^[tT][oO]/ },    { type: 'KW_UNION', regex: /^[uU][nN][iI][oO][nN]/ },    { type: 'KW_UNSIGNED', regex: /^[uU][nN][sS][iI][gG][nN][eE][dD]/ },    { type: 'KW_VARBINARY', regex: /^[vV][aA][rR][bB][iI][nN][aA][rR][yY]/ },    { type: 'KW_VARCHAR', regex: /^[vV][aA][rR][cC][hH][aA][rR]/ },    { type: 'KW_VARYING', regex: /^[vV][aA][rR][yY][iI][nN][gG]/ },    { type: 'KW_WITH', regex: /^[wW][iI][tT][hH]/ },    { type: 'KW_YES', regex: /^[yY][eE][sS]/ },    { type: 'skip', regex: /^(?:(?:(?:[\u0009\u000a\u000d ])+|--(?:(?:\u0009|[\u0020-\ud7ff]|[\ue000-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udbfe][\udc00-\udfff]|[\udbff][\udc00-\udfff])))*(?:(?:\u000a|\u000d|\u000d\u000a)|(?![\s\S]))|\/\*(?:(?:(?:[^*])|(?:\*(?:[^/]))))*\*\/))+/, skip: true },    { type: 'Identifier', regex: /^(?:(?:[A-Z]|[a-z]|_|[\u0080-\ud7ff]|[\ue000-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udbfe][\udc00-\udfff]|[\udbff][\udc00-\udfff]))(?:(?:(?:[A-Z]|[a-z]|_|[\u0080-\ud7ff]|[\ue000-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udbfe][\udc00-\udfff]|[\udbff][\udc00-\udfff]))|[0-9]|\$))*|"(?:(?:""|(?:[^"])))*"|\[(?:[^\]])*\]|`(?:(?:``|(?:[^`])))*`)/ },    { type: 'StringLiteral', regex: /^'(?:(?:''|(?:[^'])))*'/ },    { type: 'BlobLiteral', regex: /^(?:X|x)'(?:[0-9A-Fa-f])*'/ },    { type: 'NumericLiteral', regex: /^(?:0(?:X|x)(?:[0-9A-Fa-f])+|(?:(?:[0-9])+(?:(?:\.(?:[0-9])*))?(?:(?:E|e)(?:(?:\+|-))?(?:[0-9])+)?|\.(?:[0-9])+(?:(?:E|e)(?:(?:\+|-))?(?:[0-9])+)?))/ },    { type: 'BindParameter', regex: /^(?:\?|\?(?:[0-9])+|(?::|@|\$)(?:[A-Z]|[a-z]|_|[\u0080-\ud7ff]|[\ue000-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udbfe][\udc00-\udfff]|[\udbff][\udc00-\udfff]))(?:(?:(?:[A-Z]|[a-z]|_|[\u0080-\ud7ff]|[\ue000-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udbfe][\udc00-\udfff]|[\udbff][\udc00-\udfff]))|[0-9]|\$))*|\$(?:[A-Z]|[a-z]|_|[\u0080-\ud7ff]|[\ue000-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udbfe][\udc00-\udfff]|[\udbff][\udc00-\udfff]))(?:(?:(?:[A-Z]|[a-z]|_|[\u0080-\ud7ff]|[\ue000-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udbfe][\udc00-\udfff]|[\udbff][\udc00-\udfff]))|[0-9]|\$))*::(?:[A-Z]|[a-z]|_|[\u0080-\ud7ff]|[\ue000-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udbfe][\udc00-\udfff]|[\udbff][\udc00-\udfff]))(?:(?:(?:[A-Z]|[a-z]|_|[\u0080-\ud7ff]|[\ue000-\ufffd]|(?:[\ud800][\udc00-\udfff]|[\ud801-\udbfe][\udc00-\udfff]|[\udbff][\udc00-\udfff]))|[0-9]|\$))*(?:(?:\((?:[^)])*\)))?)/ },    ];
  }

  isTemplateSpanPattern(pos, kind) {
    // Deterministic scan to avoid regex escaping issues in generated code.
    if (this.input[pos] !== '}') return false;
    const BACKTICK = String.fromCharCode(96);
    const max = Math.min(this.input.length, pos + 256);
    let i = pos + 1;
    while (i < max) {
      const ch = this.input[i];
      const next = this.input[i + 1];

      if (ch === '\\') {
        i += 2;
        continue;
      }

      if (ch === '$' && next === '{') {
        return kind === 'TemplateMiddle';
      }

      if (ch === BACKTICK) {
        return kind === 'TemplateTail';
      }

      i++;
    }
    return false;
  }

  enterTemplateSpan() {
    this.templateDepth++;
    this.templateBraceDepthStack.push(0);
  }

  exitTemplateSpan() {
    if (this.templateDepth > 0) {
      this.templateDepth--;
    }
    if (this.templateBraceDepthStack.length > 0) {
      this.templateBraceDepthStack.pop();
    }
  }

  currentTemplateBraceDepth() {
    return this.templateBraceDepthStack.length === 0
      ? 0
      : this.templateBraceDepthStack[this.templateBraceDepthStack.length - 1];
  }

  incrementTemplateBraceDepth() {
    if (this.templateBraceDepthStack.length > 0) {
      this.templateBraceDepthStack[this.templateBraceDepthStack.length - 1] += 1;
    }
  }

  decrementTemplateBraceDepth() {
    const index = this.templateBraceDepthStack.length - 1;
    if (index >= 0 && this.templateBraceDepthStack[index] > 0) {
      this.templateBraceDepthStack[index] -= 1;
    }
  }
  
  _isHexDigit(code) {
    return (code >= 48 && code <= 57) || (code >= 65 && code <= 70) || (code >= 97 && code <= 102);
  }

  _hexVal(code) {
    if (code >= 48 && code <= 57) return code - 48;
    if (code >= 65 && code <= 70) return code - 55;
    return code - 87;
  }

  _pushCaseCode(arr, code, ignoreCase) {
    if (code >= 0 && code < 128) {
      arr.push(code);
      if (ignoreCase) {
        if (code >= 65 && code <= 90) arr.push(code + 32);
        else if (code >= 97 && code <= 122) arr.push(code - 32);
      }
    }
  }

  _extractLiteral(src, ignoreCase) {
    if (ignoreCase || !src || src.charCodeAt(0) !== 94) return '';
    let out = '';
    let i = 1;
    const len = src.length;
    while (i < len) {
      const c = src.charCodeAt(i);
      let ch = '';
      if (c === 92) {
        i++;
        if (i >= len) return '';
        const esc = src.charCodeAt(i);
        if (esc === 110) ch = String.fromCharCode(10);
        else if (esc === 114) ch = String.fromCharCode(13);
        else if (esc === 116) ch = String.fromCharCode(9);
        else if (esc === 102) ch = String.fromCharCode(12);
        else if (esc === 118) ch = String.fromCharCode(11);
        else if (esc === 120) {
          if (i + 2 >= len || !this._isHexDigit(src.charCodeAt(i + 1)) || !this._isHexDigit(src.charCodeAt(i + 2))) return '';
          ch = String.fromCharCode((this._hexVal(src.charCodeAt(i + 1)) * 16) + this._hexVal(src.charCodeAt(i + 2)));
          i += 2;
        } else if (esc === 117) {
          if (i + 4 >= len || src.charCodeAt(i + 1) === 123) return '';
          let u = 0;
          for (let k = 1; k <= 4; k++) {
            const hc = src.charCodeAt(i + k);
            if (!this._isHexDigit(hc)) return '';
            u = (u * 16) + this._hexVal(hc);
          }
          ch = String.fromCharCode(u);
          i += 4;
        } else if (
          esc === 100 || esc === 68 || esc === 119 || esc === 87 ||
          esc === 115 || esc === 83 || esc === 98 || esc === 66 ||
          esc === 112 || esc === 80 || esc === 107 || esc === 99 ||
          (esc >= 48 && esc <= 57)
        ) {
          return '';
        } else {
          ch = String.fromCharCode(esc);
        }
        i++;
      } else if (
        c === 46 || c === 42 || c === 43 || c === 63 ||
        c === 91 || c === 93 || c === 40 || c === 41 ||
        c === 123 || c === 125 || c === 124 || c === 94 || c === 36
      ) {
        return '';
      } else {
        ch = String.fromCharCode(c);
        i++;
      }
      if (i < len) {
        const next = src.charCodeAt(i);
        if (next === 63 || next === 42 || next === 43 || next === 123) return '';
      }
      out += ch;
    }
    return out;
  }

  _analyzeLeadingChars(src, ignoreCase) {
    if (!src || src.length < 2 || src.charCodeAt(0) !== 94) return null;
    const len = src.length;
    let parenDepth = 0;
    let inBracket = false;
    let k = 1;
    while (k < len) {
      const kc = src.charCodeAt(k);
      if (kc === 92) {
        k += 2;
        continue;
      }
      if (inBracket) {
        if (kc === 93) inBracket = false;
      } else {
        if (kc === 91) inBracket = true;
        else if (kc === 40) parenDepth++;
        else if (kc === 41 && parenDepth > 0) parenDepth--;
        else if (kc === 124 && parenDepth === 0) return null;
      }
      k++;
    }

    const isOptionalAt = (idx) => {
      if (idx >= len) return false;
      const nc = src.charCodeAt(idx);
      if (nc === 63 || nc === 42) return true;
      if (nc === 123 && idx + 1 < len && src.charCodeAt(idx + 1) === 48) return true;
      return false;
    };

    const codes = [];
    const c1 = src.charCodeAt(1);
    if (c1 === 91) {
      if (len < 4 || src.charCodeAt(2) === 94) return null;
      let j = 2;
      let closed = false;
      const items = [];
      while (j < len) {
        const jc = src.charCodeAt(j);
        if (jc === 93) {
          closed = true;
          j++;
          break;
        }
        if (jc === 92) {
          j++;
          if (j >= len) return null;
          const esc = src.charCodeAt(j);
          if (esc === 100) {
            for (let d = 48; d <= 57; d++) codes.push(d);
            items.push(-1);
          } else if (esc === 119) {
            for (let d = 48; d <= 57; d++) codes.push(d);
            for (let d = 65; d <= 90; d++) codes.push(d);
            codes.push(95);
            for (let d = 97; d <= 122; d++) codes.push(d);
            items.push(-1);
          } else if (esc === 115) {
            codes.push(9); codes.push(10); codes.push(11); codes.push(12); codes.push(13); codes.push(32);
            items.push(-1);
          } else if (esc === 110) { items.push(10); }
          else if (esc === 114) { items.push(13); }
          else if (esc === 116) { items.push(9); }
          else if (esc === 102) { items.push(12); }
          else if (esc === 118) { items.push(11); }
          else if (esc === 120) {
            if (j + 2 >= len || !this._isHexDigit(src.charCodeAt(j + 1)) || !this._isHexDigit(src.charCodeAt(j + 2))) return null;
            items.push((this._hexVal(src.charCodeAt(j + 1)) * 16) + this._hexVal(src.charCodeAt(j + 2)));
            j += 2;
          } else if (esc === 117) {
            if (j + 4 >= len || src.charCodeAt(j + 1) === 123) return null;
            let u = 0;
            for (let m = 1; m <= 4; m++) {
              const hc = src.charCodeAt(j + m);
              if (!this._isHexDigit(hc)) return null;
              u = (u * 16) + this._hexVal(hc);
            }
            if (u >= 128) return null;
            items.push(u);
            j += 4;
          } else if (esc === 68 || esc === 87 || esc === 83 || esc === 112 || esc === 80) {
            return null;
          } else {
            items.push(esc);
          }
          j++;
        } else {
          if (jc >= 128) return null;
          items.push(jc);
          j++;
        }
      }
      if (!closed || isOptionalAt(j)) return null;
      let idx = 0;
      while (idx < items.length) {
        const cur = items[idx];
        if (cur === -1) {
          idx++;
          continue;
        }
        if (idx + 2 < items.length && items[idx + 1] === 45 && items[idx + 2] >= 0) {
          const endCode = items[idx + 2];
          for (let r = cur; r <= endCode; r++) {
            this._pushCaseCode(codes, r, ignoreCase);
          }
          idx += 3;
        } else {
          this._pushCaseCode(codes, cur, ignoreCase);
          idx++;
        }
      }
      return codes;
    }

    if (c1 === 92) {
      if (len < 3) return null;
      const esc = src.charCodeAt(2);
      let nextIdx = 3;
      if (esc === 115) {
        if (isOptionalAt(nextIdx)) return null;
        return [9, 10, 11, 12, 13, 32];
      }
      if (esc === 100) {
        if (isOptionalAt(nextIdx)) return null;
        for (let d = 48; d <= 57; d++) codes.push(d);
        return codes;
      }
      if (esc === 119) {
        if (isOptionalAt(nextIdx)) return null;
        for (let d = 48; d <= 57; d++) codes.push(d);
        for (let d = 65; d <= 90; d++) codes.push(d);
        codes.push(95);
        for (let d = 97; d <= 122; d++) codes.push(d);
        return codes;
      }
      let chCode = -1;
      if (esc === 110) chCode = 10;
      else if (esc === 114) chCode = 13;
      else if (esc === 116) chCode = 9;
      else if (esc === 102) chCode = 12;
      else if (esc === 118) chCode = 11;
      else if (esc === 120) {
        if (len < 5 || !this._isHexDigit(src.charCodeAt(3)) || !this._isHexDigit(src.charCodeAt(4))) return null;
        chCode = (this._hexVal(src.charCodeAt(3)) * 16) + this._hexVal(src.charCodeAt(4));
        nextIdx = 5;
      } else if (esc === 117) {
        if (len < 7 || src.charCodeAt(3) === 123) return null;
        let u = 0;
        for (let m = 3; m <= 6; m++) {
          const hc = src.charCodeAt(m);
          if (!this._isHexDigit(hc)) return null;
          u = (u * 16) + this._hexVal(hc);
        }
        chCode = u;
        nextIdx = 7;
      } else if (
        esc === 83 || esc === 68 || esc === 87 || esc === 98 || esc === 66 ||
        esc === 112 || esc === 80 || esc === 107 || esc === 99 ||
        (esc >= 48 && esc <= 57)
      ) {
        return null;
      } else {
        chCode = esc;
      }
      if (chCode < 0 || chCode >= 128 || isOptionalAt(nextIdx)) return null;
      this._pushCaseCode(codes, chCode, ignoreCase);
      return codes;
    }

    if (
      c1 === 46 || c1 === 40 || c1 === 94 || c1 === 36 ||
      c1 === 42 || c1 === 43 || c1 === 63 || c1 === 123 || c1 >= 128
    ) {
      return null;
    }
    if (isOptionalAt(2)) return null;
    this._pushCaseCode(codes, c1, ignoreCase);
    return codes;
  }

  _ensureBuckets() {
    if (this._bucketsReady) return;
    const buckets = [];
    for (let i = 0; i < 128; i++) {
      buckets.push([]);
    }
    const patterns = this.tokenPatterns;
    for (let i = 0; i < patterns.length; i++) {
      const pat = patterns[i];
      if (pat.type === 'TemplateMiddle' || pat.type === 'TemplateTail') {
        continue;
      }
      const rawSrc = pat.regex && pat.regex.source ? String(pat.regex.source) : '';
      const ignoreCase = !!(pat.regex && pat.regex.ignoreCase);
      pat._literal = this._extractLiteral(rawSrc, ignoreCase);
      const codes = this._analyzeLeadingChars(rawSrc, ignoreCase);
      if (!codes) {
        for (let b = 0; b < 128; b++) {
          buckets[b].push(pat);
        }
      } else {
        const seen = [];
        for (let c = 0; c < codes.length; c++) {
          const code = codes[c];
          if (code >= 0 && code < 128 && seen.indexOf(code) < 0) {
            seen.push(code);
            buckets[code].push(pat);
          }
        }
      }
    }
    this._firstCharBuckets = buckets;

    const wsCodes = [32, 9, 10, 13];
    let hasPureWs = false;
    this._wsSpace = false;
    this._wsTab = false;
    this._wsLf = false;
    this._wsCr = false;
    for (let w = 0; w < 4; w++) {
      const code = wsCodes[w];
      const bucket = buckets[code];
      if (bucket.length > 0) {
        let allSkip = true;
        let anyMatches = false;
        const chStr = String.fromCharCode(code);
        for (let j = 0; j < bucket.length; j++) {
          if (!bucket[j].skip) {
            allSkip = false;
            break;
          }
          if (bucket[j].regex.test(chStr)) {
            anyMatches = true;
          }
        }
        if (allSkip && anyMatches) {
          hasPureWs = true;
          if (w === 0) this._wsSpace = true;
          else if (w === 1) this._wsTab = true;
          else if (w === 2) this._wsLf = true;
          else if (w === 3) this._wsCr = true;
        }
      }
    }
    this._hasPureWs = hasPureWs;

    let hasParenComment = false;
    const b40 = buckets[40];
    for (let j = 0; j < b40.length; j++) {
      const p40 = b40[j];
      if (!p40._literal && p40.regex && p40.regex.source && String(p40.regex.source).indexOf(';') >= 0) {
        hasParenComment = true;
        break;
      }
    }
    this._hasParenComment = hasParenComment;
    this._bucketsReady = true;
  }

  _matchLiteralAt(input, pos, len, lit) {
    const litLen = lit.length;
    if (pos + litLen > len) return false;
    for (let k = 0; k < litLen; k++) {
      if (input.charCodeAt(pos + k) !== lit.charCodeAt(k)) {
        return false;
      }
    }
    return true;
  }

  _tokenizeChunk(chunk, baseOffset, isFinalChunk) {
    const input = String(chunk || '');
    const len = input.length;
    let pos = 0;
    const hasPureWs = this._hasPureWs;
    const wsSpace = this._wsSpace;
    const wsTab = this._wsTab;
    const wsLf = this._wsLf;
    const wsCr = this._wsCr;
    const buckets = this._firstCharBuckets;
    const isGenericNameType = (type) => (
      type === 'Name' || type === 'NameChar' || type === 'NameStartChar'
    );

    while (pos < len) {
      let ch = input.charCodeAt(pos);

      if (this.charClassDepth === 0 && hasPureWs) {
        if (
          (ch === 32 && wsSpace) ||
          (ch === 9 && wsTab) ||
          (ch === 10 && wsLf) ||
          (ch === 13 && wsCr)
        ) {
          pos++;
          while (pos < len) {
            ch = input.charCodeAt(pos);
            if (
              (ch === 32 && wsSpace) ||
              (ch === 9 && wsTab) ||
              (ch === 10 && wsLf) ||
              (ch === 13 && wsCr)
            ) {
              pos++;
            } else {
              break;
            }
          }
          this.position = baseOffset + pos;
          continue;
        }
      }

      if (!isFinalChunk && this.templateDepth > 0 && ch === 125 && pos + 256 > len) {
        return baseOffset + pos;
      }

      if (!isFinalChunk) {
        if (ch === 47 && (pos + 1 >= len || (input.charCodeAt(pos + 1) === 42 && input.indexOf('*/', pos + 2) < 0))) {
          return baseOffset + pos;
        }
        if (this._hasParenComment && ch === 40 && (pos + 1 >= len || (input.charCodeAt(pos + 1) === 59 && input.indexOf(';)', pos + 2) < 0))) {
          return baseOffset + pos;
        }
        if (ch === 60 && (pos + 3 >= len || (input.charCodeAt(pos + 1) === 33 && input.charCodeAt(pos + 2) === 45 && input.charCodeAt(pos + 3) === 45 && input.indexOf('-->', pos + 4) < 0))) {
          return baseOffset + pos;
        }
        if ((ch === 34 || ch === 39 || ch === 96) && input.indexOf(input[pos], pos + 1) < 0) {
          return baseOffset + pos;
        }
      }

      let bestPattern = null;
      let bestLen = 0;
      const candidates = [];
      const remainingLen = len - pos;
      let windowSize = remainingLen < 4096 ? remainingLen : 4096;
      let lockWindow = false;
      const startCh = input[pos];
      if (startCh === '"' || startCh === "'" || startCh === String.fromCharCode(96)) {
        let j = pos + 1;
        while (j < len) {
          const c = input[j];
          if (c === '\\') {
            j += 2;
            continue;
          }
          if (c === startCh) {
            j++;
            break;
          }
          j++;
        }
        const needed = j - pos;
        if (needed > windowSize) {
          windowSize = needed < remainingLen ? needed : remainingLen;
        }
      } else if (startCh === '/') {
        if (input[pos + 1] === '*') {
          const closeComment = input.indexOf('*/', pos + 2);
          if (closeComment >= 0) {
            windowSize = closeComment + 2 - pos;
            lockWindow = true;
          }
        } else if (input[pos + 1] !== '/') {
          const nlPos = input.indexOf('\n', pos + 1);
          const needed = nlPos >= 0 ? (nlPos + 1 - pos) : remainingLen;
          if (needed > windowSize) {
            windowSize = needed < remainingLen ? needed : remainingLen;
          }
        }
      } else if (this._hasParenComment && startCh === '(' && input[pos + 1] === ';') {
        const closeComment = input.indexOf(';)', pos + 2);
        if (closeComment >= 0) {
          windowSize = closeComment + 2 - pos;
          lockWindow = true;
        }
      }

      const activePatterns = ch < 128 ? buckets[ch] : this.tokenPatterns;

      while (true) {
        let remainingInput = null;
        bestPattern = null;
        bestLen = 0;
        candidates.length = 0;

        for (let pi = 0; pi < activePatterns.length; pi++) {
          const pattern = activePatterns[pi];
          if (pattern.type === 'TemplateMiddle' || pattern.type === 'TemplateTail') {
            continue;
          }

          let matchLen = 0;
          const lit = pattern._literal;
          if (lit && lit.length > 0 && !(this.templateDepth > 0 && pattern.type === 'TOKEN__7D_')) {
            if (this._matchLiteralAt(input, pos, len, lit)) {
              matchLen = lit.length;
            }
          } else {
            if (remainingInput === null) {
              remainingInput = windowSize === remainingLen
                ? (pos === 0 ? input : input.slice(pos))
                : input.slice(pos, pos + windowSize);
            }
            const regex = pattern.regex;
            let match = remainingInput.match(regex);
            while (!lockWindow && match && match.index === 0 && match[0].length === windowSize && pos + windowSize < len) {
              const nextWindowSize = windowSize * 2;
              windowSize = nextWindowSize < remainingLen ? nextWindowSize : remainingLen;
              remainingInput = input.slice(pos, pos + windowSize);
              match = remainingInput.match(regex);
            }
            if (match && match.index === 0 && match[0].length > 0) {
              matchLen = match[0].length;
            }
          }

          if (matchLen > 0) {
            let effectivePattern = pattern;
            let effectiveLen = matchLen;
            if (this.templateDepth > 0
              && pattern.type === 'TOKEN__7D_'
              && this.currentTemplateBraceDepth() === 0) {
              if (this.isTemplateSpanPattern(baseOffset + pos, 'TemplateMiddle')) {
                const templateMiddle = this.tokenPatterns.find((candidate) => candidate.type === 'TemplateMiddle');
                if (remainingInput === null) {
                  remainingInput = input.slice(pos, pos + windowSize);
                }
                let templateMatch = templateMiddle
                  ? remainingInput.match(templateMiddle.regex)
                  : null;
                while (templateMatch && templateMatch.index === 0 && templateMatch[0].length === windowSize && pos + windowSize < len) {
                  const nextWindowSize = windowSize * 2;
                  windowSize = nextWindowSize < remainingLen ? nextWindowSize : remainingLen;
                  remainingInput = input.slice(pos, pos + windowSize);
                  templateMatch = remainingInput.match(templateMiddle.regex);
                }
                if (templateMatch && templateMatch.index === 0 && templateMatch[0].length > 0) {
                  effectivePattern = templateMiddle;
                  effectiveLen = templateMatch[0].length;
                }
              } else if (this.isTemplateSpanPattern(baseOffset + pos, 'TemplateTail')) {
                const templateTail = this.tokenPatterns.find((candidate) => candidate.type === 'TemplateTail');
                if (remainingInput === null) {
                  remainingInput = input.slice(pos, pos + windowSize);
                }
                let templateMatch = templateTail
                  ? remainingInput.match(templateTail.regex)
                  : null;
                while (templateMatch && templateMatch.index === 0 && templateMatch[0].length === windowSize && pos + windowSize < len) {
                  const nextWindowSize = windowSize * 2;
                  windowSize = nextWindowSize < remainingLen ? nextWindowSize : remainingLen;
                  remainingInput = input.slice(pos, pos + windowSize);
                  templateMatch = remainingInput.match(templateTail.regex);
                }
                if (templateMatch && templateMatch.index === 0 && templateMatch[0].length > 0) {
                  effectivePattern = templateTail;
                  effectiveLen = templateMatch[0].length;
                }
              }
            }

            candidates.push({ pattern: effectivePattern, matchLen: effectiveLen });
            if (!bestPattern
                || effectiveLen > bestLen
                || (effectiveLen === bestLen && effectivePattern.skip && !bestPattern.skip)
                || (effectiveLen === bestLen
                    && bestPattern
                    && isGenericNameType(bestPattern.type)
                    && !isGenericNameType(effectivePattern.type))) {
              bestPattern = effectivePattern;
              bestLen = effectiveLen;
            }
          }
        }

        if (bestPattern || windowSize >= remainingLen) {
          break;
        }
        const nextWindowSize = windowSize * 2;
        windowSize = nextWindowSize < remainingLen ? nextWindowSize : remainingLen;
      }

      if (this.charClassDepth > 0 && candidates.length > 0) {
        let localBest = null;
        for (let ci = 0; ci < candidates.length; ci++) {
          const c = candidates[ci];
          const t = c.pattern.type;
          if (t === 'CharCodeRange' || t === 'CharRange' || t === 'CharCode' || t === 'Char' || t === 'TOKEN__5D_') {
            if (!localBest || c.matchLen > localBest.matchLen) {
              localBest = c;
            }
          }
        }
        if (localBest) {
          bestPattern = localBest.pattern;
          bestLen = localBest.matchLen;
        }
      }

      if (candidates.length > 0 && (ch === 32 || ch === 9 || ch === 10 || ch === 13 || ch === 12 || ch === 11)) {
        let localBest = null;
        for (let ci = 0; ci < candidates.length; ci++) {
          const c = candidates[ci];
          if (c.pattern.skip) {
            if (!localBest || c.matchLen > localBest.matchLen) {
              localBest = c;
            }
          }
        }
        if (localBest) {
          bestPattern = localBest.pattern;
          bestLen = localBest.matchLen;
        }
      }

      if (!bestPattern) {
        if (!isFinalChunk) {
          return baseOffset + pos;
        }
        throw new Error(`Unexpected character at position ${baseOffset + pos}: '${input[pos]}'`);
      }

      if (!isFinalChunk && !bestPattern.skip && pos + bestLen === len) {
        return baseOffset + pos;
      }

      if (!bestPattern.skip) {
        const val = bestPattern._literal && bestPattern._literal.length === bestLen
          ? bestPattern._literal
          : input.slice(pos, pos + bestLen);
        const matchedToken = {
          type: bestPattern.type,
          value: val,
          start: baseOffset + pos,
          end: baseOffset + pos + bestLen
        };
        this.tokens.push(matchedToken);

        if (bestPattern.type === 'TOKEN__5B_' || bestPattern.type === 'TOKEN__5B__5E_') {
          this.charClassDepth++;
        } else if (bestPattern.type === 'TOKEN__5D_' && this.charClassDepth > 0) {
          this.charClassDepth--;
        } else if (bestPattern.type === 'TOKEN__7B_' && this.templateDepth > 0) {
          this.incrementTemplateBraceDepth();
        } else if (bestPattern.type === 'TOKEN__7D_' && this.templateDepth > 0) {
          this.decrementTemplateBraceDepth();
        } else if (bestPattern.type === 'TemplateHead') {
          this.enterTemplateSpan();
        } else if (bestPattern.type === 'TemplateTail') {
          this.exitTemplateSpan();
        }
      }

      pos += bestLen;
      this.position = baseOffset + pos;
    }
    return baseOffset + pos;
  }

  tokenize() {
    this._ensureBuckets();
    const fullInput = String(this.input || '');
    const fullLen = fullInput.length;
    if (fullLen <= 512) {
      this._tokenizeChunk(fullInput, 0, true);
    } else {
      let lineStart = 0;
      let linesPerChunk = 1;
      while (lineStart < fullLen) {
        let searchFrom = lineStart;
        let lineEnd = fullLen;
        for (let l = 0; l < linesPerChunk; l++) {
          const nlPos = fullInput.indexOf('\n', searchFrom);
          if (nlPos < 0) {
            lineEnd = fullLen;
            break;
          }
          lineEnd = nlPos + 1;
          searchFrom = lineEnd;
          if (searchFrom >= fullLen) break;
        }
        const isFinal = lineEnd >= fullLen;
        const nextPos = this._tokenizeChunk(fullInput.slice(lineStart, lineEnd), lineStart, isFinal);
        if (nextPos < lineEnd && !isFinal) {
          lineStart = nextPos;
          linesPerChunk = linesPerChunk * 2;
        } else {
          lineStart = nextPos;
          linesPerChunk = 1;
        }
      }
    }

    this.position = fullLen;
    // Add EOF token
    this.tokens.push({
      type: 'EOF',
      value: '',
      start: this.position,
      end: this.position
    });

    return this.tokens;
  }
}

class Parser {
  constructor(input, eventHandler = null) {
    this.lexer = new Lexer(input);
    this.tokens = this.lexer.tokenize();
    this.position = 0;
    this.errors = [];
    this._lastError = null;
    this.eventHandler = eventHandler;
    this.failureMemo = new Set();
    this.successMemo = new Map();
    this._canMemoSuccess = !eventHandler || typeof eventHandler.appendNode === 'function';
  }
  
  peek(offset = 0) {
    return this.tokens[this.position + offset];
  }
  
  consume(expectedType) {
    const token = this.peek();
    if (!token || token.type !== expectedType) {
      const errObj = {
        expected: expectedType,
        found: token ? token.type : 'EOF',
        position: this.position
      };
      this._lastError = errObj;
      if (this.errors.length === 0 || this.position >= this.errors[this.errors.length - 1].position) {
        this.errors.length = 0;
        this.errors.push(errObj);
      }
      return false;
    }
    if (this.eventHandler && typeof this.eventHandler.terminal === 'function') {
      this.eventHandler.terminal(expectedType, token.value, this.position);
    }
    this.position++;
    return true;
  }
  
  match(expectedType) {
    const token = this.peek();
    if (token && token.type === expectedType) {
      if (this.eventHandler && typeof this.eventHandler.terminal === 'function') {
        this.eventHandler.terminal(expectedType, token.value, this.position);
      }
      this.position++;
      return true;
    }
    return false;
  }

  consumeContextual(expectedType) {
    const token = this.peek();
    if (token && token.type === expectedType) {
      return this.consume(expectedType);
    }

    const pattern = this.lexer.tokenPatterns.find((candidate) => candidate.type === expectedType);
    const match = pattern && token ? token.value.match(pattern.regex) : null;
    if (!match || match.index !== 0 || match[0].length !== token.value.length) {
      const errObj = {
        expected: expectedType,
        found: token ? token.type : 'EOF',
        position: this.position
      };
      this._lastError = errObj;
      if (this.errors.length === 0 || this.position >= this.errors[this.errors.length - 1].position) {
        this.errors.length = 0;
        this.errors.push(errObj);
      }
      return false;
    }

    if (this.eventHandler && typeof this.eventHandler.terminal === 'function') {
      this.eventHandler.terminal(token.type, token.value, this.position);
    }
    this.position++;
    return true;
  }

  markEventState() {
    if (this.eventHandler && typeof this.eventHandler.checkpoint === 'function') {
      return this.eventHandler.checkpoint();
    }
    return null;
  }

  restoreEventState(mark) {
    if (mark !== null && this.eventHandler && typeof this.eventHandler.restore === 'function') {
      this.eventHandler.restore(mark);
    }
  }
  
  getErrorMessage() {
    if (this.errors.length === 0) return 'No errors';
    const err = this.errors[0];
    return `Syntax error: expected ${err.expected}, got ${err.found}`;
  }
  parse() {
    if (!this.parseSqlScript()) {
      const err = this._lastError || this.errors[this.errors.length - 1];
      throw new Error(err ? `Expected '${err.expected}', got '${err.found}'` : this.getErrorMessage());
    }
    const next = this.peek();
    if (!next && this.position === this.tokens.length) {
      return undefined;
    }
    if (!next || next.type !== 'EOF') {
      throw new Error(`Unexpected token at end: ${next ? next.type : 'EOF(consumed)'}`);
    }
    return undefined;
  }
  parseSqlScript() {
    const __memoStart = this.position;
    const __memoKey = 'SqlScript@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('SqlScript', this.position);
    }
    const __ok = this._parseSqlScriptBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('SqlScript', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('SqlScript', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseSqlScriptBody() {
    while (this.match('TOKEN__3B_')) { /* zero or more matched */ }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseSqlStatement()) { _ok_1 = false; }
      if (_ok_1) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__3B_')) { _ok_2 = false; }
      if (_ok_2) {
    while (this.match('TOKEN__3B_')) { /* zero or more matched */ }
      }
      if (_ok_2) {
    if (!this.parseSqlStatement()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_1) {
    while (this.match('TOKEN__3B_')) { /* zero or more matched */ }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('EOF')) { return false; }

    return true;
  }
  parseSqlStatement() {
    const __memoStart = this.position;
    const __memoKey = 'SqlStatement@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('SqlStatement', this.position);
    }
    const __ok = this._parseSqlStatementBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('SqlStatement', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('SqlStatement', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseSqlStatementBody() {
    // Optional: try parsing ExplainPrefix
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseExplainPrefix()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_1 = true;
    if (!this.parseAlterTableStmt()) { _ok_1 = false; }
        if (_ok_1) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.parseAnalyzeStmt()) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.parseAttachStmt()) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.parseBeginStmt()) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.parseCommitStmt()) { _ok_5 = false; }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_6 = true;
    if (!this.parseCreateIndexStmt()) { _ok_6 = false; }
        if (_ok_6) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_7 = true;
    if (!this.parseCreateTableStmt()) { _ok_7 = false; }
        if (_ok_7) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_8 = true;
    if (!this.parseCreateTriggerStmt()) { _ok_8 = false; }
        if (_ok_8) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_9 = true;
    if (!this.parseCreateViewStmt()) { _ok_9 = false; }
        if (_ok_9) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_10 = true;
    if (!this.parseCreateVirtualTableStmt()) { _ok_10 = false; }
        if (_ok_10) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_11 = true;
    if (!this.parseDeleteStmt()) { _ok_11 = false; }
        if (_ok_11) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_12 = true;
    if (!this.parseDetachStmt()) { _ok_12 = false; }
        if (_ok_12) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_13 = true;
    if (!this.parseDropIndexStmt()) { _ok_13 = false; }
        if (_ok_13) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_14 = true;
    if (!this.parseDropTableStmt()) { _ok_14 = false; }
        if (_ok_14) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_15 = true;
    if (!this.parseDropTriggerStmt()) { _ok_15 = false; }
        if (_ok_15) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_16 = true;
    if (!this.parseDropViewStmt()) { _ok_16 = false; }
        if (_ok_16) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_17 = true;
    if (!this.parseInsertStmt()) { _ok_17 = false; }
        if (_ok_17) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_18 = true;
    if (!this.parsePragmaStmt()) { _ok_18 = false; }
        if (_ok_18) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_19 = true;
    if (!this.parseReindexStmt()) { _ok_19 = false; }
        if (_ok_19) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_20 = true;
    if (!this.parseReleaseStmt()) { _ok_20 = false; }
        if (_ok_20) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_21 = true;
    if (!this.parseRollbackStmt()) { _ok_21 = false; }
        if (_ok_21) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_22 = true;
    if (!this.parseSavepointStmt()) { _ok_22 = false; }
        if (_ok_22) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_23 = true;
    if (!this.parseSelectStmt()) { _ok_23 = false; }
        if (_ok_23) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_24 = true;
    if (!this.parseUpdateStmt()) { _ok_24 = false; }
        if (_ok_24) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_25 = true;
    if (!this.parseVacuumStmt()) { _ok_25 = false; }
        if (_ok_25) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }

    return true;
  }
  parseExplainPrefix() {
    const __memoStart = this.position;
    const __memoKey = 'ExplainPrefix@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ExplainPrefix', this.position);
    }
    const __ok = this._parseExplainPrefixBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ExplainPrefix', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ExplainPrefix', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseExplainPrefixBody() {
    if (!this.consume('KW_EXPLAIN')) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_QUERY')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('KW_PLAN')) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseAlterTableStmt() {
    const __memoStart = this.position;
    const __memoKey = 'AlterTableStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('AlterTableStmt', this.position);
    }
    const __ok = this._parseAlterTableStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('AlterTableStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('AlterTableStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseAlterTableStmtBody() {
    if (!this.consume('KW_ALTER')) { return false; }
    if (!this.consume('KW_TABLE')) { return false; }
    if (!this.parseQualifiedTableRef()) { return false; }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_1 = true;
    if (!this.consume('KW_RENAME')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('KW_TO')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseTableName()) { _ok_1 = false; }
      }
        if (_ok_1) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_RENAME')) { _ok_2 = false; }
      if (_ok_2) {
    if (this.match('KW_COLUMN')) { /* optional token matched */ }
      }
      if (_ok_2) {
    if (!this.parseColumnName()) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('KW_TO')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseColumnName()) { _ok_2 = false; }
      }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_ADD')) { _ok_3 = false; }
      if (_ok_3) {
    if (this.match('KW_COLUMN')) { /* optional token matched */ }
      }
      if (_ok_3) {
    if (!this.parseColumnDef()) { _ok_3 = false; }
      }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_DROP')) { _ok_4 = false; }
      if (_ok_4) {
    if (this.match('KW_COLUMN')) { /* optional token matched */ }
      }
      if (_ok_4) {
    if (!this.parseColumnName()) { _ok_4 = false; }
      }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }

    return true;
  }
  parseAnalyzeStmt() {
    const __memoStart = this.position;
    const __memoKey = 'AnalyzeStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('AnalyzeStmt', this.position);
    }
    const __ok = this._parseAnalyzeStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('AnalyzeStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('AnalyzeStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseAnalyzeStmtBody() {
    if (!this.consume('KW_ANALYZE')) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.parseSchemaName()) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.parseTableOrIndexName()) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.parseSchemaName()) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.consume('TOKEN__2E_')) { _ok_4 = false; }
      }
      if (_ok_4) {
    if (!this.parseTableOrIndexName()) { _ok_4 = false; }
      }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseAttachStmt() {
    const __memoStart = this.position;
    const __memoKey = 'AttachStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('AttachStmt', this.position);
    }
    const __ok = this._parseAttachStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('AttachStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('AttachStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseAttachStmtBody() {
    if (!this.consume('KW_ATTACH')) { return false; }
    if (this.match('KW_DATABASE')) { /* optional token matched */ }
    if (!this.parseExpr()) { return false; }
    if (!this.consume('KW_AS')) { return false; }
    if (!this.parseSchemaName()) { return false; }

    return true;
  }
  parseBeginStmt() {
    const __memoStart = this.position;
    const __memoKey = 'BeginStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('BeginStmt', this.position);
    }
    const __ok = this._parseBeginStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('BeginStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('BeginStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseBeginStmtBody() {
    if (!this.consume('KW_BEGIN')) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_DEFERRED')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_IMMEDIATE')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_EXCLUSIVE')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (this.match('KW_TRANSACTION')) { /* optional token matched */ }

    return true;
  }
  parseCommitStmt() {
    const __memoStart = this.position;
    const __memoKey = 'CommitStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CommitStmt', this.position);
    }
    const __ok = this._parseCommitStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CommitStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CommitStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCommitStmtBody() {
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_1 = true;
    if (!this.consume('KW_COMMIT')) { _ok_1 = false; }
        if (_ok_1) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_END')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }
    if (this.match('KW_TRANSACTION')) { /* optional token matched */ }

    return true;
  }
  parseRollbackStmt() {
    const __memoStart = this.position;
    const __memoKey = 'RollbackStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('RollbackStmt', this.position);
    }
    const __ok = this._parseRollbackStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('RollbackStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('RollbackStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseRollbackStmtBody() {
    if (!this.consume('KW_ROLLBACK')) { return false; }
    if (this.match('KW_TRANSACTION')) { /* optional token matched */ }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_TO')) { _ok_1 = false; }
      if (_ok_1) {
    if (this.match('KW_SAVEPOINT')) { /* optional token matched */ }
      }
      if (_ok_1) {
    if (!this.parseSavepointName()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseSavepointStmt() {
    const __memoStart = this.position;
    const __memoKey = 'SavepointStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('SavepointStmt', this.position);
    }
    const __ok = this._parseSavepointStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('SavepointStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('SavepointStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseSavepointStmtBody() {
    if (!this.consume('KW_SAVEPOINT')) { return false; }
    if (!this.parseSavepointName()) { return false; }

    return true;
  }
  parseReleaseStmt() {
    const __memoStart = this.position;
    const __memoKey = 'ReleaseStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ReleaseStmt', this.position);
    }
    const __ok = this._parseReleaseStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ReleaseStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ReleaseStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseReleaseStmtBody() {
    if (!this.consume('KW_RELEASE')) { return false; }
    if (this.match('KW_SAVEPOINT')) { /* optional token matched */ }
    if (!this.parseSavepointName()) { return false; }

    return true;
  }
  parseDetachStmt() {
    const __memoStart = this.position;
    const __memoKey = 'DetachStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('DetachStmt', this.position);
    }
    const __ok = this._parseDetachStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('DetachStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('DetachStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseDetachStmtBody() {
    if (!this.consume('KW_DETACH')) { return false; }
    if (this.match('KW_DATABASE')) { /* optional token matched */ }
    if (!this.parseSchemaName()) { return false; }

    return true;
  }
  parseVacuumStmt() {
    const __memoStart = this.position;
    const __memoKey = 'VacuumStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('VacuumStmt', this.position);
    }
    const __ok = this._parseVacuumStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('VacuumStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('VacuumStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseVacuumStmtBody() {
    if (!this.consume('KW_VACUUM')) { return false; }
    // Optional: try parsing SchemaName
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaName()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_INTO')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseFilename()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseReindexStmt() {
    const __memoStart = this.position;
    const __memoKey = 'ReindexStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ReindexStmt', this.position);
    }
    const __ok = this._parseReindexStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ReindexStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ReindexStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseReindexStmtBody() {
    if (!this.consume('KW_REINDEX')) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.parseCollationName()) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.parseSchemaName()) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.consume('TOKEN__2E_')) { _ok_3 = false; }
      }
      if (_ok_3) {
    if (!this.parseTableOrIndexName()) { _ok_3 = false; }
      }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.parseTableOrIndexName()) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parsePragmaStmt() {
    const __memoStart = this.position;
    const __memoKey = 'PragmaStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('PragmaStmt', this.position);
    }
    const __ok = this._parsePragmaStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('PragmaStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('PragmaStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsePragmaStmtBody() {
    if (!this.consume('KW_PRAGMA')) { return false; }
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parsePragmaName()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__3D_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parsePragmaValue()) { _ok_2 = false; }
      }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__28_')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.parsePragmaValue()) { _ok_3 = false; }
      }
      if (_ok_3) {
    if (!this.consume('TOKEN__29_')) { _ok_3 = false; }
      }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parsePragmaValue() {
    const __memoStart = this.position;
    const __memoKey = 'PragmaValue@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('PragmaValue', this.position);
    }
    const __ok = this._parsePragmaValueBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('PragmaValue', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('PragmaValue', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsePragmaValueBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseSignedNumber()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parseName()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('StringLiteral')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('KW_ON')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('KW_OFF')) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('KW_TRUE')) { _ok_6 = false; }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    if (!this.consume('KW_FALSE')) { _ok_7 = false; }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_8 = true;
    if (!this.consume('KW_YES')) { _ok_8 = false; }
      if (_ok_8) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_9 = true;
    if (!this.consume('KW_NO')) { _ok_9 = false; }
      if (_ok_9) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseCreateIndexStmt() {
    const __memoStart = this.position;
    const __memoKey = 'CreateIndexStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CreateIndexStmt', this.position);
    }
    const __ok = this._parseCreateIndexStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CreateIndexStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CreateIndexStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCreateIndexStmtBody() {
    if (!this.consume('KW_CREATE')) { return false; }
    if (this.match('KW_UNIQUE')) { /* optional token matched */ }
    if (!this.consume('KW_INDEX')) { return false; }
    // Optional: try parsing IfNotExists
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseIfNotExists()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseIndexName()) { return false; }
    if (!this.consume('KW_ON')) { return false; }
    if (!this.parseTableName()) { return false; }
    if (!this.consume('TOKEN__28_')) { return false; }
    if (!this.parseIndexedColumn()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseIndexedColumn()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
    if (!this.consume('TOKEN__29_')) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_WHERE')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseExpr()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseCreateTableStmt() {
    const __memoStart = this.position;
    const __memoKey = 'CreateTableStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CreateTableStmt', this.position);
    }
    const __ok = this._parseCreateTableStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CreateTableStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CreateTableStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCreateTableStmtBody() {
    if (!this.consume('KW_CREATE')) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_TEMP')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_TEMPORARY')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('KW_TABLE')) { return false; }
    // Optional: try parsing IfNotExists
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseIfNotExists()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseTableName()) { return false; }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('TOKEN__28_')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.parseColumnDef()) { _ok_4 = false; }
      }
      if (_ok_4) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_5 = false; }
      if (_ok_5) {
    if (!this.parseColumnDef()) { _ok_5 = false; }
      }
      if (!_ok_5) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_4) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_6 = false; }
      if (_ok_6) {
    if (!this.parseTableConstraint()) { _ok_6 = false; }
      }
      if (!_ok_6) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_4) {
    if (!this.consume('TOKEN__29_')) { _ok_4 = false; }
      }
      if (_ok_4) {
    // Optional: try parsing TableOptions
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseTableOptions()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_7 = true;
    if (!this.consume('KW_AS')) { _ok_7 = false; }
      if (_ok_7) {
    if (!this.parseSelectStmt()) { _ok_7 = false; }
      }
        if (_ok_7) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }

    return true;
  }
  parseColumnDef() {
    const __memoStart = this.position;
    const __memoKey = 'ColumnDef@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ColumnDef', this.position);
    }
    const __ok = this._parseColumnDefBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ColumnDef', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ColumnDef', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseColumnDefBody() {
    if (!this.parseColumnName()) { return false; }
    // Optional: try parsing TypeName
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseTypeName()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseColumnConstraint()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }

    return true;
  }
  parseTypeName() {
    const __memoStart = this.position;
    const __memoKey = 'TypeName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TypeName', this.position);
    }
    const __ok = this._parseTypeNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TypeName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TypeName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTypeNameBody() {
    {
      let count = 0;
      while (true) {
        const savePos = this.position;
        const saveMark = this.markEventState();
        if (!this.parseTypeNameWord()) {
          this.position = savePos;
          this.restoreEventState(saveMark);
          break;
        }
        if (this.position === savePos) break;
        count++;
      }
      if (count === 0) {
        return false;
      }
    }
    // Optional: try parsing TypeParameters
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseTypeParameters()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }

    return true;
  }
  parseTypeNameWord() {
    const __memoStart = this.position;
    const __memoKey = 'TypeNameWord@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TypeNameWord', this.position);
    }
    const __ok = this._parseTypeNameWordBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TypeNameWord', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TypeNameWord', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTypeNameWordBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('Identifier')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_BIG')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_BIGINT')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('KW_BINARY')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('KW_BIT')) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('KW_BLOB')) { _ok_6 = false; }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    if (!this.consume('KW_BOOLEAN')) { _ok_7 = false; }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_8 = true;
    if (!this.consume('KW_CHAR')) { _ok_8 = false; }
      if (_ok_8) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_9 = true;
    if (!this.consume('KW_CHARACTER')) { _ok_9 = false; }
      if (_ok_9) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_10 = true;
    if (!this.consume('KW_CLOB')) { _ok_10 = false; }
      if (_ok_10) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_11 = true;
    if (!this.consume('KW_DATE')) { _ok_11 = false; }
      if (_ok_11) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_12 = true;
    if (!this.consume('KW_DATETIME')) { _ok_12 = false; }
      if (_ok_12) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_13 = true;
    if (!this.consume('KW_DECIMAL')) { _ok_13 = false; }
      if (_ok_13) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_14 = true;
    if (!this.consume('KW_DOUBLE')) { _ok_14 = false; }
      if (_ok_14) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_15 = true;
    if (!this.consume('KW_FLOAT')) { _ok_15 = false; }
      if (_ok_15) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_16 = true;
    if (!this.consume('KW_INT')) { _ok_16 = false; }
      if (_ok_16) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_17 = true;
    if (!this.consume('KW_INTEGER')) { _ok_17 = false; }
      if (_ok_17) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_18 = true;
    if (!this.consume('KW_MEDIUMINT')) { _ok_18 = false; }
      if (_ok_18) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_19 = true;
    if (!this.consume('KW_NATIONAL')) { _ok_19 = false; }
      if (_ok_19) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_20 = true;
    if (!this.consume('KW_NATIVE')) { _ok_20 = false; }
      if (_ok_20) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_21 = true;
    if (!this.consume('KW_NCHAR')) { _ok_21 = false; }
      if (_ok_21) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_22 = true;
    if (!this.consume('KW_NUMERIC')) { _ok_22 = false; }
      if (_ok_22) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_23 = true;
    if (!this.consume('KW_NVARCHAR')) { _ok_23 = false; }
      if (_ok_23) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_24 = true;
    if (!this.consume('KW_PRECISION')) { _ok_24 = false; }
      if (_ok_24) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_25 = true;
    if (!this.consume('KW_REAL')) { _ok_25 = false; }
      if (_ok_25) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_26 = true;
    if (!this.consume('KW_SMALLINT')) { _ok_26 = false; }
      if (_ok_26) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_27 = true;
    if (!this.consume('KW_TEXT')) { _ok_27 = false; }
      if (_ok_27) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_28 = true;
    if (!this.consume('KW_TIME')) { _ok_28 = false; }
      if (_ok_28) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_29 = true;
    if (!this.consume('KW_TIMESTAMP')) { _ok_29 = false; }
      if (_ok_29) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_30 = true;
    if (!this.consume('KW_TINYINT')) { _ok_30 = false; }
      if (_ok_30) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_31 = true;
    if (!this.consume('KW_UNSIGNED')) { _ok_31 = false; }
      if (_ok_31) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_32 = true;
    if (!this.consume('KW_VARBINARY')) { _ok_32 = false; }
      if (_ok_32) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_33 = true;
    if (!this.consume('KW_VARCHAR')) { _ok_33 = false; }
      if (_ok_33) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_34 = true;
    if (!this.consume('KW_VARYING')) { _ok_34 = false; }
      if (_ok_34) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseTypeParameters() {
    const __memoStart = this.position;
    const __memoKey = 'TypeParameters@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TypeParameters', this.position);
    }
    const __ok = this._parseTypeParametersBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TypeParameters', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TypeParameters', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTypeParametersBody() {
    if (!this.consume('TOKEN__28_')) { return false; }
    if (!this.parseSignedNumber()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseSignedNumber()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('TOKEN__29_')) { return false; }

    return true;
  }
  parseColumnConstraint() {
    const __memoStart = this.position;
    const __memoKey = 'ColumnConstraint@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ColumnConstraint', this.position);
    }
    const __ok = this._parseColumnConstraintBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ColumnConstraint', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ColumnConstraint', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseColumnConstraintBody() {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_CONSTRAINT')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseConstraintName()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_PRIMARY')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('KW_KEY')) { _ok_2 = false; }
      }
      if (_ok_2) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_3 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_ASC')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.consume('KW_DESC')) { _ok_5 = false; }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_3 = false; }
      if (!_ok_3) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_2) {
    // Optional: try parsing ConflictClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseConflictClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_2) {
    if (this.match('KW_AUTOINCREMENT')) { /* optional token matched */ }
      }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_6 = true;
    if (!this.consume('KW_NOT')) { _ok_6 = false; }
      if (_ok_6) {
    if (!this.consume('KW_NULL')) { _ok_6 = false; }
      }
      if (_ok_6) {
    // Optional: try parsing ConflictClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseConflictClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
        if (_ok_6) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_7 = true;
    if (!this.consume('KW_UNIQUE')) { _ok_7 = false; }
      if (_ok_7) {
    // Optional: try parsing ConflictClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseConflictClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
        if (_ok_7) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_8 = true;
    if (!this.consume('KW_CHECK')) { _ok_8 = false; }
      if (_ok_8) {
    if (!this.consume('TOKEN__28_')) { _ok_8 = false; }
      }
      if (_ok_8) {
    if (!this.parseExpr()) { _ok_8 = false; }
      }
      if (_ok_8) {
    if (!this.consume('TOKEN__29_')) { _ok_8 = false; }
      }
        if (_ok_8) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_9 = true;
    if (!this.consume('KW_DEFAULT')) { _ok_9 = false; }
      if (_ok_9) {
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_10 = true;
    if (!this.parseSignedNumber()) { _ok_10 = false; }
        if (_ok_10) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_11 = true;
    if (!this.parseLiteralValue()) { _ok_11 = false; }
        if (_ok_11) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_12 = true;
    if (!this.consume('TOKEN__28_')) { _ok_12 = false; }
      if (_ok_12) {
    if (!this.parseExpr()) { _ok_12 = false; }
      }
      if (_ok_12) {
    if (!this.consume('TOKEN__29_')) { _ok_12 = false; }
      }
        if (_ok_12) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_9 = false; }
    }
      }
        if (_ok_9) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_13 = true;
    if (!this.consume('KW_COLLATE')) { _ok_13 = false; }
      if (_ok_13) {
    if (!this.parseCollationName()) { _ok_13 = false; }
      }
        if (_ok_13) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_14 = true;
    if (!this.parseForeignKeyClause()) { _ok_14 = false; }
        if (_ok_14) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_15 = true;
    if (!this.parseGeneratedColumnConstraint()) { _ok_15 = false; }
        if (_ok_15) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }

    return true;
  }
  parseGeneratedColumnConstraint() {
    const __memoStart = this.position;
    const __memoKey = 'GeneratedColumnConstraint@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('GeneratedColumnConstraint', this.position);
    }
    const __ok = this._parseGeneratedColumnConstraintBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('GeneratedColumnConstraint', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('GeneratedColumnConstraint', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseGeneratedColumnConstraintBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_GENERATED')) { _ok_1 = false; }
      if (_ok_1) {
    if (this.match('KW_ALWAYS')) { /* optional token matched */ }
      }
      if (_ok_1) {
    if (!this.consume('KW_AS')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__28_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseExpr()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__29_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_2 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_STORED')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_VIRTUAL')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_2 = false; }
      if (!_ok_2) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('KW_AS')) { _ok_5 = false; }
      if (_ok_5) {
    if (!this.consume('TOKEN__28_')) { _ok_5 = false; }
      }
      if (_ok_5) {
    if (!this.parseExpr()) { _ok_5 = false; }
      }
      if (_ok_5) {
    if (!this.consume('TOKEN__29_')) { _ok_5 = false; }
      }
      if (_ok_5) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_6 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_7 = true;
    if (!this.consume('KW_STORED')) { _ok_7 = false; }
        if (_ok_7) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_8 = true;
    if (!this.consume('KW_VIRTUAL')) { _ok_8 = false; }
        if (_ok_8) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_6 = false; }
      if (!_ok_6) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseTableConstraint() {
    const __memoStart = this.position;
    const __memoKey = 'TableConstraint@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TableConstraint', this.position);
    }
    const __ok = this._parseTableConstraintBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TableConstraint', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TableConstraint', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTableConstraintBody() {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_CONSTRAINT')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseConstraintName()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_PRIMARY')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.consume('KW_KEY')) { _ok_3 = false; }
      }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_UNIQUE')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_2 = false; }
    }
      if (_ok_2) {
    if (!this.consume('TOKEN__28_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseIndexedColumn()) { _ok_2 = false; }
      }
      if (_ok_2) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_5 = false; }
      if (_ok_5) {
    if (!this.parseIndexedColumn()) { _ok_5 = false; }
      }
      if (!_ok_5) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__29_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    // Optional: try parsing ConflictClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseConflictClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_6 = true;
    if (!this.consume('KW_CHECK')) { _ok_6 = false; }
      if (_ok_6) {
    if (!this.consume('TOKEN__28_')) { _ok_6 = false; }
      }
      if (_ok_6) {
    if (!this.parseExpr()) { _ok_6 = false; }
      }
      if (_ok_6) {
    if (!this.consume('TOKEN__29_')) { _ok_6 = false; }
      }
        if (_ok_6) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_7 = true;
    if (!this.consume('KW_FOREIGN')) { _ok_7 = false; }
      if (_ok_7) {
    if (!this.consume('KW_KEY')) { _ok_7 = false; }
      }
      if (_ok_7) {
    if (!this.consume('TOKEN__28_')) { _ok_7 = false; }
      }
      if (_ok_7) {
    if (!this.parseColumnName()) { _ok_7 = false; }
      }
      if (_ok_7) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_8 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_8 = false; }
      if (_ok_8) {
    if (!this.parseColumnName()) { _ok_8 = false; }
      }
      if (!_ok_8) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_7) {
    if (!this.consume('TOKEN__29_')) { _ok_7 = false; }
      }
      if (_ok_7) {
    if (!this.parseForeignKeyClause()) { _ok_7 = false; }
      }
        if (_ok_7) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }

    return true;
  }
  parseTableOptions() {
    const __memoStart = this.position;
    const __memoKey = 'TableOptions@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TableOptions', this.position);
    }
    const __ok = this._parseTableOptionsBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TableOptions', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TableOptions', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTableOptionsBody() {
    if (!this.parseTableOption()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseTableOption()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseTableOption() {
    const __memoStart = this.position;
    const __memoKey = 'TableOption@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TableOption', this.position);
    }
    const __ok = this._parseTableOptionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TableOption', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TableOption', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTableOptionBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_WITHOUT')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('KW_ROWID')) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_STRICT')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseConflictClause() {
    const __memoStart = this.position;
    const __memoKey = 'ConflictClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ConflictClause', this.position);
    }
    const __ok = this._parseConflictClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ConflictClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ConflictClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseConflictClauseBody() {
    if (!this.consume('KW_ON')) { return false; }
    if (!this.consume('KW_CONFLICT')) { return false; }
    if (!this.parseConflictAction()) { return false; }

    return true;
  }
  parseConflictAction() {
    const __memoStart = this.position;
    const __memoKey = 'ConflictAction@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ConflictAction', this.position);
    }
    const __ok = this._parseConflictActionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ConflictAction', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ConflictAction', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseConflictActionBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_ROLLBACK')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_ABORT')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_FAIL')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('KW_IGNORE')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('KW_REPLACE')) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseForeignKeyClause() {
    const __memoStart = this.position;
    const __memoKey = 'ForeignKeyClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ForeignKeyClause', this.position);
    }
    const __ok = this._parseForeignKeyClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ForeignKeyClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ForeignKeyClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseForeignKeyClauseBody() {
    if (!this.consume('KW_REFERENCES')) { return false; }
    if (!this.parseForeignTable()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__28_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseColumnName()) { _ok_1 = false; }
      }
      if (_ok_1) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseColumnName()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__29_')) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseForeignKeyAction()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }
    // Optional: try parsing ForeignKeyMatch
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseForeignKeyMatch()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing ForeignKeyDeferrable
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseForeignKeyDeferrable()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }

    return true;
  }
  parseForeignKeyAction() {
    const __memoStart = this.position;
    const __memoKey = 'ForeignKeyAction@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ForeignKeyAction', this.position);
    }
    const __ok = this._parseForeignKeyActionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ForeignKeyAction', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ForeignKeyAction', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseForeignKeyActionBody() {
    if (!this.consume('KW_ON')) { return false; }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_1 = true;
    if (!this.consume('KW_DELETE')) { _ok_1 = false; }
        if (_ok_1) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_UPDATE')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_SET')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.consume('KW_NULL')) { _ok_3 = false; }
      }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_SET')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.consume('KW_DEFAULT')) { _ok_4 = false; }
      }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.consume('KW_CASCADE')) { _ok_5 = false; }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_6 = true;
    if (!this.consume('KW_RESTRICT')) { _ok_6 = false; }
        if (_ok_6) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_7 = true;
    if (!this.consume('KW_NO')) { _ok_7 = false; }
      if (_ok_7) {
    if (!this.consume('KW_ACTION')) { _ok_7 = false; }
      }
        if (_ok_7) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }

    return true;
  }
  parseForeignKeyMatch() {
    const __memoStart = this.position;
    const __memoKey = 'ForeignKeyMatch@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ForeignKeyMatch', this.position);
    }
    const __ok = this._parseForeignKeyMatchBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ForeignKeyMatch', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ForeignKeyMatch', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseForeignKeyMatchBody() {
    if (!this.consume('KW_MATCH')) { return false; }
    if (!this.parseName()) { return false; }

    return true;
  }
  parseForeignKeyDeferrable() {
    const __memoStart = this.position;
    const __memoKey = 'ForeignKeyDeferrable@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ForeignKeyDeferrable', this.position);
    }
    const __ok = this._parseForeignKeyDeferrableBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ForeignKeyDeferrable', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ForeignKeyDeferrable', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseForeignKeyDeferrableBody() {
    if (this.match('KW_NOT')) { /* optional token matched */ }
    if (!this.consume('KW_DEFERRABLE')) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_INITIALLY')) { _ok_1 = false; }
      if (_ok_1) {
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_DEFERRED')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_IMMEDIATE')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
    }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseCreateViewStmt() {
    const __memoStart = this.position;
    const __memoKey = 'CreateViewStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CreateViewStmt', this.position);
    }
    const __ok = this._parseCreateViewStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CreateViewStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CreateViewStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCreateViewStmtBody() {
    if (!this.consume('KW_CREATE')) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_TEMP')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_TEMPORARY')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('KW_VIEW')) { return false; }
    // Optional: try parsing IfNotExists
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseIfNotExists()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseViewName()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN__28_')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.parseColumnName()) { _ok_4 = false; }
      }
      if (_ok_4) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_5 = false; }
      if (_ok_5) {
    if (!this.parseColumnName()) { _ok_5 = false; }
      }
      if (!_ok_5) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_4) {
    if (!this.consume('TOKEN__29_')) { _ok_4 = false; }
      }
      if (!_ok_4) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('KW_AS')) { return false; }
    if (!this.parseSelectStmt()) { return false; }

    return true;
  }
  parseCreateVirtualTableStmt() {
    const __memoStart = this.position;
    const __memoKey = 'CreateVirtualTableStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CreateVirtualTableStmt', this.position);
    }
    const __ok = this._parseCreateVirtualTableStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CreateVirtualTableStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CreateVirtualTableStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCreateVirtualTableStmtBody() {
    if (!this.consume('KW_CREATE')) { return false; }
    if (!this.consume('KW_VIRTUAL')) { return false; }
    if (!this.consume('KW_TABLE')) { return false; }
    // Optional: try parsing IfNotExists
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseIfNotExists()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseTableName()) { return false; }
    if (!this.consume('KW_USING')) { return false; }
    if (!this.parseModuleName()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__28_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseModuleArgument()) { _ok_1 = false; }
      }
      if (_ok_1) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseModuleArgument()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__29_')) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseModuleArgument() {
    const __memoStart = this.position;
    const __memoKey = 'ModuleArgument@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ModuleArgument', this.position);
    }
    const __ok = this._parseModuleArgumentBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ModuleArgument', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ModuleArgument', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseModuleArgumentBody() {
    {
      let count = 0;
      while (true) {
        const savePos = this.position;
        const saveMark = this.markEventState();
        if (!this.parseModuleArgToken()) {
          this.position = savePos;
          this.restoreEventState(saveMark);
          break;
        }
        if (this.position === savePos) break;
        count++;
      }
      if (count === 0) {
        return false;
      }
    }

    return true;
  }
  parseModuleArgToken() {
    const __memoStart = this.position;
    const __memoKey = 'ModuleArgToken@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ModuleArgToken', this.position);
    }
    const __ok = this._parseModuleArgTokenBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ModuleArgToken', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ModuleArgToken', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseModuleArgTokenBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseName()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('NumericLiteral')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('StringLiteral')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('BlobLiteral')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN__2E_')) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('TOKEN__2B_')) { _ok_6 = false; }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    if (!this.consume('TOKEN__2D_')) { _ok_7 = false; }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_8 = true;
    if (!this.consume('TOKEN__2A_')) { _ok_8 = false; }
      if (_ok_8) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_9 = true;
    if (!this.consume('TOKEN__2F_')) { _ok_9 = false; }
      if (_ok_9) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_10 = true;
    if (!this.consume('TOKEN__25_')) { _ok_10 = false; }
      if (_ok_10) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_11 = true;
    if (!this.consume('TOKEN__3D_')) { _ok_11 = false; }
      if (_ok_11) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_12 = true;
    if (!this.consume('TOKEN__3C_')) { _ok_12 = false; }
      if (_ok_12) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_13 = true;
    if (!this.consume('TOKEN__3E_')) { _ok_13 = false; }
      if (_ok_13) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_14 = true;
    if (!this.consume('TOKEN__3C__3D_')) { _ok_14 = false; }
      if (_ok_14) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_15 = true;
    if (!this.consume('TOKEN__3E__3D_')) { _ok_15 = false; }
      if (_ok_15) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_16 = true;
    if (!this.consume('TOKEN__3C__3E_')) { _ok_16 = false; }
      if (_ok_16) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_17 = true;
    if (!this.consume('TOKEN__21__3D_')) { _ok_17 = false; }
      if (_ok_17) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_18 = true;
    if (!this.consume('TOKEN__7C__7C_')) { _ok_18 = false; }
      if (_ok_18) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_19 = true;
    if (!this.consume('TOKEN__3A_')) { _ok_19 = false; }
      if (_ok_19) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_20 = true;
    if (!this.consume('TOKEN__40_')) { _ok_20 = false; }
      if (_ok_20) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_21 = true;
    if (!this.consume('TOKEN__24_')) { _ok_21 = false; }
      if (_ok_21) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseCreateTriggerStmt() {
    const __memoStart = this.position;
    const __memoKey = 'CreateTriggerStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CreateTriggerStmt', this.position);
    }
    const __ok = this._parseCreateTriggerStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CreateTriggerStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CreateTriggerStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCreateTriggerStmtBody() {
    if (!this.consume('KW_CREATE')) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_TEMP')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_TEMPORARY')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('KW_TRIGGER')) { return false; }
    // Optional: try parsing IfNotExists
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseIfNotExists()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseTriggerName()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_4 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.consume('KW_BEFORE')) { _ok_5 = false; }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_6 = true;
    if (!this.consume('KW_AFTER')) { _ok_6 = false; }
        if (_ok_6) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_7 = true;
    if (!this.consume('KW_INSTEAD')) { _ok_7 = false; }
      if (_ok_7) {
    if (!this.consume('KW_OF')) { _ok_7 = false; }
      }
        if (_ok_7) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_4 = false; }
      if (!_ok_4) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_8 = true;
    if (!this.consume('KW_DELETE')) { _ok_8 = false; }
        if (_ok_8) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_9 = true;
    if (!this.consume('KW_INSERT')) { _ok_9 = false; }
        if (_ok_9) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_10 = true;
    if (!this.consume('KW_UPDATE')) { _ok_10 = false; }
      if (_ok_10) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_11 = true;
    if (!this.consume('KW_OF')) { _ok_11 = false; }
      if (_ok_11) {
    if (!this.parseColumnName()) { _ok_11 = false; }
      }
      if (_ok_11) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_12 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_12 = false; }
      if (_ok_12) {
    if (!this.parseColumnName()) { _ok_12 = false; }
      }
      if (!_ok_12) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (!_ok_11) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
        if (_ok_10) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }
    if (!this.consume('KW_ON')) { return false; }
    if (!this.parseTableName()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_13 = true;
    if (!this.consume('KW_FOR')) { _ok_13 = false; }
      if (_ok_13) {
    if (!this.consume('KW_EACH')) { _ok_13 = false; }
      }
      if (_ok_13) {
    if (!this.consume('KW_ROW')) { _ok_13 = false; }
      }
      if (!_ok_13) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_14 = true;
    if (!this.consume('KW_WHEN')) { _ok_14 = false; }
      if (_ok_14) {
    if (!this.parseExpr()) { _ok_14 = false; }
      }
      if (!_ok_14) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('KW_BEGIN')) { return false; }
    if (!this.parseTriggerStep()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_15 = true;
    if (!this.consume('TOKEN__3B_')) { _ok_15 = false; }
      if (_ok_15) {
    if (!this.parseTriggerStep()) { _ok_15 = false; }
      }
      if (!_ok_15) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
    if (this.match('TOKEN__3B_')) { /* optional matched */ }
    if (!this.consume('KW_END')) { return false; }

    return true;
  }
  parseTriggerStep() {
    const __memoStart = this.position;
    const __memoKey = 'TriggerStep@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TriggerStep', this.position);
    }
    const __ok = this._parseTriggerStepBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TriggerStep', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TriggerStep', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTriggerStepBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseUpdateStmt()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parseInsertStmt()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.parseDeleteStmt()) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.parseSelectStmt()) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseDropIndexStmt() {
    const __memoStart = this.position;
    const __memoKey = 'DropIndexStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('DropIndexStmt', this.position);
    }
    const __ok = this._parseDropIndexStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('DropIndexStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('DropIndexStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseDropIndexStmtBody() {
    if (!this.consume('KW_DROP')) { return false; }
    if (!this.consume('KW_INDEX')) { return false; }
    // Optional: try parsing IfExists
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseIfExists()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseIndexName()) { return false; }

    return true;
  }
  parseDropTableStmt() {
    const __memoStart = this.position;
    const __memoKey = 'DropTableStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('DropTableStmt', this.position);
    }
    const __ok = this._parseDropTableStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('DropTableStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('DropTableStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseDropTableStmtBody() {
    if (!this.consume('KW_DROP')) { return false; }
    if (!this.consume('KW_TABLE')) { return false; }
    // Optional: try parsing IfExists
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseIfExists()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseTableName()) { return false; }

    return true;
  }
  parseDropTriggerStmt() {
    const __memoStart = this.position;
    const __memoKey = 'DropTriggerStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('DropTriggerStmt', this.position);
    }
    const __ok = this._parseDropTriggerStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('DropTriggerStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('DropTriggerStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseDropTriggerStmtBody() {
    if (!this.consume('KW_DROP')) { return false; }
    if (!this.consume('KW_TRIGGER')) { return false; }
    // Optional: try parsing IfExists
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseIfExists()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseTriggerName()) { return false; }

    return true;
  }
  parseDropViewStmt() {
    const __memoStart = this.position;
    const __memoKey = 'DropViewStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('DropViewStmt', this.position);
    }
    const __ok = this._parseDropViewStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('DropViewStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('DropViewStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseDropViewStmtBody() {
    if (!this.consume('KW_DROP')) { return false; }
    if (!this.consume('KW_VIEW')) { return false; }
    // Optional: try parsing IfExists
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseIfExists()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseViewName()) { return false; }

    return true;
  }
  parseInsertStmt() {
    const __memoStart = this.position;
    const __memoKey = 'InsertStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('InsertStmt', this.position);
    }
    const __ok = this._parseInsertStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('InsertStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('InsertStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseInsertStmtBody() {
    // Optional: try parsing WithClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseWithClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_1 = true;
    if (!this.consume('KW_INSERT')) { _ok_1 = false; }
      if (_ok_1) {
    // Optional: try parsing ConflictModifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseConflictModifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
        if (_ok_1) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_REPLACE')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }
    if (!this.consume('KW_INTO')) { return false; }
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseTableName()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_AS')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.parseTableAlias()) { _ok_3 = false; }
      }
      if (!_ok_3) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN__28_')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.parseColumnName()) { _ok_4 = false; }
      }
      if (_ok_4) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_5 = false; }
      if (_ok_5) {
    if (!this.parseColumnName()) { _ok_5 = false; }
      }
      if (!_ok_5) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_4) {
    if (!this.consume('TOKEN__29_')) { _ok_4 = false; }
      }
      if (!_ok_4) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_6 = true;
    if (!this.parseDefaultValues()) { _ok_6 = false; }
        if (_ok_6) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_7 = true;
    if (!this.parseValuesClause()) { _ok_7 = false; }
        if (_ok_7) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_8 = true;
    if (!this.parseSelectStmt()) { _ok_8 = false; }
        if (_ok_8) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseUpsertClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }
    // Optional: try parsing ReturningClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseReturningClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }

    return true;
  }
  parseConflictModifier() {
    const __memoStart = this.position;
    const __memoKey = 'ConflictModifier@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ConflictModifier', this.position);
    }
    const __ok = this._parseConflictModifierBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ConflictModifier', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ConflictModifier', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseConflictModifierBody() {
    if (!this.consume('KW_OR')) { return false; }
    if (!this.parseConflictAction()) { return false; }

    return true;
  }
  parseDefaultValues() {
    const __memoStart = this.position;
    const __memoKey = 'DefaultValues@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('DefaultValues', this.position);
    }
    const __ok = this._parseDefaultValuesBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('DefaultValues', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('DefaultValues', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseDefaultValuesBody() {
    if (!this.consume('KW_DEFAULT')) { return false; }
    if (!this.consume('KW_VALUES')) { return false; }

    return true;
  }
  parseValuesClause() {
    const __memoStart = this.position;
    const __memoKey = 'ValuesClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ValuesClause', this.position);
    }
    const __ok = this._parseValuesClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ValuesClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ValuesClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseValuesClauseBody() {
    if (!this.consume('KW_VALUES')) { return false; }
    if (!this.parseParenthesizedExprList()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseParenthesizedExprList()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseParenthesizedExprList() {
    const __memoStart = this.position;
    const __memoKey = 'ParenthesizedExprList@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ParenthesizedExprList', this.position);
    }
    const __ok = this._parseParenthesizedExprListBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ParenthesizedExprList', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ParenthesizedExprList', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseParenthesizedExprListBody() {
    if (!this.consume('TOKEN__28_')) { return false; }
    if (!this.parseExpr()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseExpr()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
    if (!this.consume('TOKEN__29_')) { return false; }

    return true;
  }
  parseUpsertClause() {
    const __memoStart = this.position;
    const __memoKey = 'UpsertClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('UpsertClause', this.position);
    }
    const __ok = this._parseUpsertClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('UpsertClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('UpsertClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseUpsertClauseBody() {
    if (!this.consume('KW_ON')) { return false; }
    if (!this.consume('KW_CONFLICT')) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__28_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseIndexedColumn()) { _ok_1 = false; }
      }
      if (_ok_1) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseIndexedColumn()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__29_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_WHERE')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.parseExpr()) { _ok_3 = false; }
      }
      if (!_ok_3) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('KW_DO')) { return false; }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_NOTHING')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.consume('KW_UPDATE')) { _ok_5 = false; }
      if (_ok_5) {
    if (!this.consume('KW_SET')) { _ok_5 = false; }
      }
      if (_ok_5) {
    if (!this.parseUpdateAssignment()) { _ok_5 = false; }
      }
      if (_ok_5) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_6 = false; }
      if (_ok_6) {
    if (!this.parseUpdateAssignment()) { _ok_6 = false; }
      }
      if (!_ok_6) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_5) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_7 = true;
    if (!this.consume('KW_WHERE')) { _ok_7 = false; }
      if (_ok_7) {
    if (!this.parseExpr()) { _ok_7 = false; }
      }
      if (!_ok_7) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }

    return true;
  }
  parseUpdateStmt() {
    const __memoStart = this.position;
    const __memoKey = 'UpdateStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('UpdateStmt', this.position);
    }
    const __ok = this._parseUpdateStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('UpdateStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('UpdateStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseUpdateStmtBody() {
    // Optional: try parsing WithClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseWithClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.consume('KW_UPDATE')) { return false; }
    // Optional: try parsing ConflictModifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseConflictModifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseQualifiedTableName()) { return false; }
    if (!this.consume('KW_SET')) { return false; }
    if (!this.parseUpdateAssignment()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseUpdateAssignment()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
    // Optional: try parsing UpdateFromClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseUpdateFromClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_WHERE')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseExpr()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Optional: try parsing ReturningClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseReturningClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing UpdateDeleteLimitClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseUpdateDeleteLimitClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }

    return true;
  }
  parseUpdateAssignment() {
    const __memoStart = this.position;
    const __memoKey = 'UpdateAssignment@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('UpdateAssignment', this.position);
    }
    const __ok = this._parseUpdateAssignmentBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('UpdateAssignment', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('UpdateAssignment', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseUpdateAssignmentBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseColumnName()) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('TOKEN__3D_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseExpr()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__28_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseColumnName()) { _ok_2 = false; }
      }
      if (_ok_2) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.parseColumnName()) { _ok_3 = false; }
      }
      if (!_ok_3) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__29_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__3D_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseExpr()) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseUpdateFromClause() {
    const __memoStart = this.position;
    const __memoKey = 'UpdateFromClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('UpdateFromClause', this.position);
    }
    const __ok = this._parseUpdateFromClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('UpdateFromClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('UpdateFromClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseUpdateFromClauseBody() {
    if (!this.consume('KW_FROM')) { return false; }
    if (!this.parseTableOrSubquery()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseTableOrSubquery()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseDeleteStmt() {
    const __memoStart = this.position;
    const __memoKey = 'DeleteStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('DeleteStmt', this.position);
    }
    const __ok = this._parseDeleteStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('DeleteStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('DeleteStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseDeleteStmtBody() {
    // Optional: try parsing WithClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseWithClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.consume('KW_DELETE')) { return false; }
    if (!this.consume('KW_FROM')) { return false; }
    if (!this.parseQualifiedTableName()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_WHERE')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseExpr()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Optional: try parsing ReturningClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseReturningClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing UpdateDeleteLimitClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseUpdateDeleteLimitClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }

    return true;
  }
  parseUpdateDeleteLimitClause() {
    const __memoStart = this.position;
    const __memoKey = 'UpdateDeleteLimitClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('UpdateDeleteLimitClause', this.position);
    }
    const __ok = this._parseUpdateDeleteLimitClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('UpdateDeleteLimitClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('UpdateDeleteLimitClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseUpdateDeleteLimitClauseBody() {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_ORDER')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('KW_BY')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseOrderingTerm()) { _ok_1 = false; }
      }
      if (_ok_1) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseOrderingTerm()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('KW_LIMIT')) { return false; }
    if (!this.parseExpr()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_3 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    // Group
    {
    if (!this.consume('KW_OFFSET')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.parseExpr()) { _ok_4 = false; }
      }
    }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    // Group
    {
    if (!this.consume('TOKEN__2C_')) { _ok_5 = false; }
      if (_ok_5) {
    if (!this.parseExpr()) { _ok_5 = false; }
      }
    }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_3 = false; }
      if (!_ok_3) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseQualifiedTableName() {
    const __memoStart = this.position;
    const __memoKey = 'QualifiedTableName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('QualifiedTableName', this.position);
    }
    const __ok = this._parseQualifiedTableNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('QualifiedTableName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('QualifiedTableName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseQualifiedTableNameBody() {
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseTableName()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_INDEXED')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('KW_BY')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseIndexName()) { _ok_2 = false; }
      }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_NOT')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.consume('KW_INDEXED')) { _ok_3 = false; }
      }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseReturningClause() {
    const __memoStart = this.position;
    const __memoKey = 'ReturningClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ReturningClause', this.position);
    }
    const __ok = this._parseReturningClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ReturningClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ReturningClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseReturningClauseBody() {
    if (!this.consume('KW_RETURNING')) { return false; }
    if (!this.parseResultColumn()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseResultColumn()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseSelectStmt() {
    const __memoStart = this.position;
    const __memoKey = 'SelectStmt@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('SelectStmt', this.position);
    }
    const __ok = this._parseSelectStmtBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('SelectStmt', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('SelectStmt', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseSelectStmtBody() {
    // Optional: try parsing WithClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseWithClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseSelectCore()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseCompoundOperator()) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseSelectCore()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_ORDER')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('KW_BY')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseOrderingTerm()) { _ok_2 = false; }
      }
      if (_ok_2) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.parseOrderingTerm()) { _ok_3 = false; }
      }
      if (!_ok_3) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (!_ok_2) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Optional: try parsing LimitClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseLimitClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }

    return true;
  }
  parseWithClause() {
    const __memoStart = this.position;
    const __memoKey = 'WithClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('WithClause', this.position);
    }
    const __ok = this._parseWithClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('WithClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('WithClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseWithClauseBody() {
    if (!this.consume('KW_WITH')) { return false; }
    if (this.match('KW_RECURSIVE')) { /* optional token matched */ }
    if (!this.parseCommonTableExpression()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseCommonTableExpression()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseCommonTableExpression() {
    const __memoStart = this.position;
    const __memoKey = 'CommonTableExpression@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CommonTableExpression', this.position);
    }
    const __ok = this._parseCommonTableExpressionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CommonTableExpression', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CommonTableExpression', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCommonTableExpressionBody() {
    if (!this.parseTableName()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__28_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseColumnName()) { _ok_1 = false; }
      }
      if (_ok_1) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseColumnName()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__29_')) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('KW_AS')) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_3 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_NOT')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.consume('KW_MATERIALIZED')) { _ok_4 = false; }
      }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.consume('KW_MATERIALIZED')) { _ok_5 = false; }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_3 = false; }
      if (!_ok_3) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('TOKEN__28_')) { return false; }
    if (!this.parseSelectStmt()) { return false; }
    if (!this.consume('TOKEN__29_')) { return false; }

    return true;
  }
  parseSelectCore() {
    const __memoStart = this.position;
    const __memoKey = 'SelectCore@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('SelectCore', this.position);
    }
    const __ok = this._parseSelectCoreBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('SelectCore', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('SelectCore', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseSelectCoreBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_SELECT')) { _ok_1 = false; }
      if (_ok_1) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_2 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_DISTINCT')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_ALL')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_2 = false; }
      if (!_ok_2) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_1) {
    if (!this.parseResultColumn()) { _ok_1 = false; }
      }
      if (_ok_1) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_5 = false; }
      if (_ok_5) {
    if (!this.parseResultColumn()) { _ok_5 = false; }
      }
      if (!_ok_5) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_1) {
    // Optional: try parsing FromClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseFromClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_1) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('KW_WHERE')) { _ok_6 = false; }
      if (_ok_6) {
    if (!this.parseExpr()) { _ok_6 = false; }
      }
      if (!_ok_6) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_1) {
    // Optional: try parsing GroupByClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseGroupByClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_1) {
    // Optional: try parsing WindowClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseWindowClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    if (!this.parseValuesClause()) { _ok_7 = false; }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseFromClause() {
    const __memoStart = this.position;
    const __memoKey = 'FromClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('FromClause', this.position);
    }
    const __ok = this._parseFromClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('FromClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('FromClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseFromClauseBody() {
    if (!this.consume('KW_FROM')) { return false; }
    if (!this.parseJoinClause()) { return false; }

    return true;
  }
  parseGroupByClause() {
    const __memoStart = this.position;
    const __memoKey = 'GroupByClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('GroupByClause', this.position);
    }
    const __ok = this._parseGroupByClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('GroupByClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('GroupByClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseGroupByClauseBody() {
    if (!this.consume('KW_GROUP')) { return false; }
    if (!this.consume('KW_BY')) { return false; }
    if (!this.parseExpr()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseExpr()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_HAVING')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseExpr()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseWindowClause() {
    const __memoStart = this.position;
    const __memoKey = 'WindowClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('WindowClause', this.position);
    }
    const __ok = this._parseWindowClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('WindowClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('WindowClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseWindowClauseBody() {
    if (!this.consume('KW_WINDOW')) { return false; }
    if (!this.parseNamedWindow()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseNamedWindow()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseNamedWindow() {
    const __memoStart = this.position;
    const __memoKey = 'NamedWindow@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('NamedWindow', this.position);
    }
    const __ok = this._parseNamedWindowBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('NamedWindow', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('NamedWindow', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseNamedWindowBody() {
    if (!this.parseWindowName()) { return false; }
    if (!this.consume('KW_AS')) { return false; }
    if (!this.parseWindowDefn()) { return false; }

    return true;
  }
  parseCompoundOperator() {
    const __memoStart = this.position;
    const __memoKey = 'CompoundOperator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CompoundOperator', this.position);
    }
    const __ok = this._parseCompoundOperatorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CompoundOperator', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CompoundOperator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCompoundOperatorBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_UNION')) { _ok_1 = false; }
      if (_ok_1) {
    if (this.match('KW_ALL')) { /* optional token matched */ }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_INTERSECT')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_EXCEPT')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseLimitClause() {
    const __memoStart = this.position;
    const __memoKey = 'LimitClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('LimitClause', this.position);
    }
    const __ok = this._parseLimitClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('LimitClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('LimitClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseLimitClauseBody() {
    if (!this.consume('KW_LIMIT')) { return false; }
    if (!this.parseExpr()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    // Group
    {
    if (!this.consume('KW_OFFSET')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseExpr()) { _ok_2 = false; }
      }
    }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    // Group
    {
    if (!this.consume('TOKEN__2C_')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.parseExpr()) { _ok_3 = false; }
      }
    }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseResultColumn() {
    const __memoStart = this.position;
    const __memoKey = 'ResultColumn@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ResultColumn', this.position);
    }
    const __ok = this._parseResultColumnBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ResultColumn', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ResultColumn', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseResultColumnBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2A_')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parseTableName()) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('TOKEN__2E_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__2A_')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.parseExpr()) { _ok_3 = false; }
      if (_ok_3) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_4 = true;
    if (this.match('KW_AS')) { /* optional token matched */ }
      if (_ok_4) {
    if (!this.parseColumnAlias()) { _ok_4 = false; }
      }
      if (!_ok_4) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseTableOrSubquery() {
    const __memoStart = this.position;
    const __memoKey = 'TableOrSubquery@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TableOrSubquery', this.position);
    }
    const __ok = this._parseTableOrSubqueryBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TableOrSubquery', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TableOrSubquery', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTableOrSubqueryBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      if (_ok_1) {
    if (!this.parseTableFunctionName()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__28_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    // Optional: try parsing FunctionArguments
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseFunctionArguments()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__29_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_2 = true;
    if (this.match('KW_AS')) { /* optional token matched */ }
      if (_ok_2) {
    if (!this.parseTableAlias()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      if (_ok_3) {
    if (!this.parseTableName()) { _ok_3 = false; }
      }
      if (_ok_3) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_4 = true;
    if (this.match('KW_AS')) { /* optional token matched */ }
      if (_ok_4) {
    if (!this.parseTableAlias()) { _ok_4 = false; }
      }
      if (!_ok_4) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_3) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_5 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_6 = true;
    if (!this.consume('KW_INDEXED')) { _ok_6 = false; }
      if (_ok_6) {
    if (!this.consume('KW_BY')) { _ok_6 = false; }
      }
      if (_ok_6) {
    if (!this.parseIndexName()) { _ok_6 = false; }
      }
        if (_ok_6) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_7 = true;
    if (!this.consume('KW_NOT')) { _ok_7 = false; }
      if (_ok_7) {
    if (!this.consume('KW_INDEXED')) { _ok_7 = false; }
      }
        if (_ok_7) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_5 = false; }
      if (!_ok_5) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_8 = true;
    if (!this.consume('TOKEN__28_')) { _ok_8 = false; }
      if (_ok_8) {
    if (!this.parseSelectStmt()) { _ok_8 = false; }
      }
      if (_ok_8) {
    if (!this.consume('TOKEN__29_')) { _ok_8 = false; }
      }
      if (_ok_8) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_9 = true;
    if (this.match('KW_AS')) { /* optional token matched */ }
      if (_ok_9) {
    if (!this.parseTableAlias()) { _ok_9 = false; }
      }
      if (!_ok_9) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_8) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_10 = true;
    if (!this.consume('TOKEN__28_')) { _ok_10 = false; }
      if (_ok_10) {
    if (!this.parseJoinClause()) { _ok_10 = false; }
      }
      if (_ok_10) {
    if (!this.consume('TOKEN__29_')) { _ok_10 = false; }
      }
      if (_ok_10) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_11 = true;
    if (this.match('KW_AS')) { /* optional token matched */ }
      if (_ok_11) {
    if (!this.parseTableAlias()) { _ok_11 = false; }
      }
      if (!_ok_11) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_10) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_12 = true;
    if (!this.consume('TOKEN__28_')) { _ok_12 = false; }
      if (_ok_12) {
    if (!this.parseTableOrSubquery()) { _ok_12 = false; }
      }
      if (_ok_12) {
    // Group +
    {
      let _count = 0;
      while (true) {
        const _loopStart = this.position;
        const _loopMark = this.markEventState();
        let _ok_13 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_13 = false; }
      if (_ok_13) {
    if (!this.parseTableOrSubquery()) { _ok_13 = false; }
      }
        if (!_ok_13) {
          this.position = _loopStart;
          this.restoreEventState(_loopMark);
          break;
        }
        if (this.position === _loopStart) break;
        _count++;
      }
      if (_count === 0) { _ok_12 = false; }
    }
      }
      if (_ok_12) {
    if (!this.consume('TOKEN__29_')) { _ok_12 = false; }
      }
      if (_ok_12) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_14 = true;
    if (this.match('KW_AS')) { /* optional token matched */ }
      if (_ok_14) {
    if (!this.parseTableAlias()) { _ok_14 = false; }
      }
      if (!_ok_14) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_12) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseJoinClause() {
    const __memoStart = this.position;
    const __memoKey = 'JoinClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('JoinClause', this.position);
    }
    const __ok = this._parseJoinClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('JoinClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('JoinClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseJoinClauseBody() {
    if (!this.parseTableOrSubquery()) { return false; }
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseJoinTail()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }

    return true;
  }
  parseJoinTail() {
    const __memoStart = this.position;
    const __memoKey = 'JoinTail@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('JoinTail', this.position);
    }
    const __ok = this._parseJoinTailBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('JoinTail', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('JoinTail', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseJoinTailBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseTableOrSubquery()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parseCrossJoinTail()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.parseNaturalJoinTail()) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.parseQualifiedJoinTail()) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseCrossJoinTail() {
    const __memoStart = this.position;
    const __memoKey = 'CrossJoinTail@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CrossJoinTail', this.position);
    }
    const __ok = this._parseCrossJoinTailBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CrossJoinTail', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CrossJoinTail', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCrossJoinTailBody() {
    if (!this.consume('KW_CROSS')) { return false; }
    if (!this.consume('KW_JOIN')) { return false; }
    if (!this.parseTableOrSubquery()) { return false; }

    return true;
  }
  parseNaturalJoinTail() {
    const __memoStart = this.position;
    const __memoKey = 'NaturalJoinTail@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('NaturalJoinTail', this.position);
    }
    const __ok = this._parseNaturalJoinTailBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('NaturalJoinTail', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('NaturalJoinTail', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseNaturalJoinTailBody() {
    if (!this.consume('KW_NATURAL')) { return false; }
    // Optional: try parsing NaturalJoinType
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseNaturalJoinType()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.consume('KW_JOIN')) { return false; }
    if (!this.parseTableOrSubquery()) { return false; }

    return true;
  }
  parseNaturalJoinType() {
    const __memoStart = this.position;
    const __memoKey = 'NaturalJoinType@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('NaturalJoinType', this.position);
    }
    const __ok = this._parseNaturalJoinTypeBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('NaturalJoinType', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('NaturalJoinType', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseNaturalJoinTypeBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_INNER')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_LEFT')) { _ok_2 = false; }
      if (_ok_2) {
    if (this.match('KW_OUTER')) { /* optional token matched */ }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_RIGHT')) { _ok_3 = false; }
      if (_ok_3) {
    if (this.match('KW_OUTER')) { /* optional token matched */ }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('KW_FULL')) { _ok_4 = false; }
      if (_ok_4) {
    if (this.match('KW_OUTER')) { /* optional token matched */ }
      }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseQualifiedJoinTail() {
    const __memoStart = this.position;
    const __memoKey = 'QualifiedJoinTail@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('QualifiedJoinTail', this.position);
    }
    const __ok = this._parseQualifiedJoinTailBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('QualifiedJoinTail', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('QualifiedJoinTail', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseQualifiedJoinTailBody() {
    // Optional: try parsing QualifiedJoinType
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseQualifiedJoinType()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.consume('KW_JOIN')) { return false; }
    if (!this.parseTableOrSubquery()) { return false; }
    // Optional: try parsing JoinConstraint
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseJoinConstraint()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }

    return true;
  }
  parseQualifiedJoinType() {
    const __memoStart = this.position;
    const __memoKey = 'QualifiedJoinType@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('QualifiedJoinType', this.position);
    }
    const __ok = this._parseQualifiedJoinTypeBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('QualifiedJoinType', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('QualifiedJoinType', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseQualifiedJoinTypeBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_INNER')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_LEFT')) { _ok_2 = false; }
      if (_ok_2) {
    if (this.match('KW_OUTER')) { /* optional token matched */ }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_RIGHT')) { _ok_3 = false; }
      if (_ok_3) {
    if (this.match('KW_OUTER')) { /* optional token matched */ }
      }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('KW_FULL')) { _ok_4 = false; }
      if (_ok_4) {
    if (this.match('KW_OUTER')) { /* optional token matched */ }
      }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseJoinConstraint() {
    const __memoStart = this.position;
    const __memoKey = 'JoinConstraint@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('JoinConstraint', this.position);
    }
    const __ok = this._parseJoinConstraintBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('JoinConstraint', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('JoinConstraint', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseJoinConstraintBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_ON')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseExpr()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_USING')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('TOKEN__28_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseColumnName()) { _ok_2 = false; }
      }
      if (_ok_2) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.parseColumnName()) { _ok_3 = false; }
      }
      if (!_ok_3) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_2) {
    if (!this.consume('TOKEN__29_')) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseOrderingTerm() {
    const __memoStart = this.position;
    const __memoKey = 'OrderingTerm@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('OrderingTerm', this.position);
    }
    const __ok = this._parseOrderingTermBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('OrderingTerm', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('OrderingTerm', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseOrderingTermBody() {
    if (!this.parseExpr()) { return false; }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_COLLATE')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseCollationName()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_2 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_ASC')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_DESC')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_2 = false; }
      if (!_ok_2) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('KW_NULLS')) { _ok_5 = false; }
      if (_ok_5) {
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_6 = true;
    if (!this.consume('KW_FIRST')) { _ok_6 = false; }
        if (_ok_6) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_7 = true;
    if (!this.consume('KW_LAST')) { _ok_7 = false; }
        if (_ok_7) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_5 = false; }
    }
      }
      if (!_ok_5) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseIndexedColumn() {
    const __memoStart = this.position;
    const __memoKey = 'IndexedColumn@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('IndexedColumn', this.position);
    }
    const __ok = this._parseIndexedColumnBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('IndexedColumn', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('IndexedColumn', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseIndexedColumnBody() {
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_1 = true;
    if (!this.parseColumnName()) { _ok_1 = false; }
        if (_ok_1) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.parseExpr()) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_COLLATE')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.parseCollationName()) { _ok_3 = false; }
      }
      if (!_ok_3) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_4 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.consume('KW_ASC')) { _ok_5 = false; }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_6 = true;
    if (!this.consume('KW_DESC')) { _ok_6 = false; }
        if (_ok_6) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_4 = false; }
      if (!_ok_4) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }

    return true;
  }
  parseWindowDefn() {
    const __memoStart = this.position;
    const __memoKey = 'WindowDefn@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('WindowDefn', this.position);
    }
    const __ok = this._parseWindowDefnBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('WindowDefn', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('WindowDefn', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseWindowDefnBody() {
    if (!this.consume('TOKEN__28_')) { return false; }
    // Optional: try parsing BaseWindowName
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseBaseWindowName()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_PARTITION')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('KW_BY')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseExpr()) { _ok_1 = false; }
      }
      if (_ok_1) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseExpr()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_ORDER')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.consume('KW_BY')) { _ok_3 = false; }
      }
      if (_ok_3) {
    if (!this.parseOrderingTerm()) { _ok_3 = false; }
      }
      if (_ok_3) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.parseOrderingTerm()) { _ok_4 = false; }
      }
      if (!_ok_4) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (!_ok_3) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    // Optional: try parsing FrameSpec
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseFrameSpec()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.consume('TOKEN__29_')) { return false; }

    return true;
  }
  parseOverClause() {
    const __memoStart = this.position;
    const __memoKey = 'OverClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('OverClause', this.position);
    }
    const __ok = this._parseOverClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('OverClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('OverClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseOverClauseBody() {
    if (!this.consume('KW_OVER')) { return false; }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_1 = true;
    if (!this.parseWindowName()) { _ok_1 = false; }
        if (_ok_1) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.parseWindowDefn()) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }

    return true;
  }
  parseFilterClause() {
    const __memoStart = this.position;
    const __memoKey = 'FilterClause@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('FilterClause', this.position);
    }
    const __ok = this._parseFilterClauseBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('FilterClause', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('FilterClause', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseFilterClauseBody() {
    if (!this.consume('KW_FILTER')) { return false; }
    if (!this.consume('TOKEN__28_')) { return false; }
    if (!this.consume('KW_WHERE')) { return false; }
    if (!this.parseExpr()) { return false; }
    if (!this.consume('TOKEN__29_')) { return false; }

    return true;
  }
  parseFrameSpec() {
    const __memoStart = this.position;
    const __memoKey = 'FrameSpec@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('FrameSpec', this.position);
    }
    const __ok = this._parseFrameSpecBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('FrameSpec', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('FrameSpec', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseFrameSpecBody() {
    if (!this.parseFrameUnit()) { return false; }
    if (!this.parseFrameExtent()) { return false; }
    // Optional: try parsing FrameExclude
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseFrameExclude()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }

    return true;
  }
  parseFrameUnit() {
    const __memoStart = this.position;
    const __memoKey = 'FrameUnit@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('FrameUnit', this.position);
    }
    const __ok = this._parseFrameUnitBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('FrameUnit', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('FrameUnit', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseFrameUnitBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_ROWS')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_RANGE')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_GROUPS')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseFrameExtent() {
    const __memoStart = this.position;
    const __memoKey = 'FrameExtent@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('FrameExtent', this.position);
    }
    const __ok = this._parseFrameExtentBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('FrameExtent', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('FrameExtent', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseFrameExtentBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseFrameBoundary()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_BETWEEN')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseFrameBoundary()) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.consume('KW_AND')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseFrameBoundary()) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseFrameBoundary() {
    const __memoStart = this.position;
    const __memoKey = 'FrameBoundary@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('FrameBoundary', this.position);
    }
    const __ok = this._parseFrameBoundaryBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('FrameBoundary', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('FrameBoundary', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseFrameBoundaryBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_UNBOUNDED')) { _ok_1 = false; }
      if (_ok_1) {
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_PRECEDING')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_FOLLOWING')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
    }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('KW_CURRENT')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.consume('KW_ROW')) { _ok_4 = false; }
      }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.parseExpr()) { _ok_5 = false; }
      if (_ok_5) {
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_6 = true;
    if (!this.consume('KW_PRECEDING')) { _ok_6 = false; }
        if (_ok_6) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_7 = true;
    if (!this.consume('KW_FOLLOWING')) { _ok_7 = false; }
        if (_ok_7) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_5 = false; }
    }
      }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseFrameExclude() {
    const __memoStart = this.position;
    const __memoKey = 'FrameExclude@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('FrameExclude', this.position);
    }
    const __ok = this._parseFrameExcludeBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('FrameExclude', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('FrameExclude', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseFrameExcludeBody() {
    if (!this.consume('KW_EXCLUDE')) { return false; }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_1 = true;
    if (!this.consume('KW_NO')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('KW_OTHERS')) { _ok_1 = false; }
      }
        if (_ok_1) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('KW_CURRENT')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('KW_ROW')) { _ok_2 = false; }
      }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_GROUP')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_TIES')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }

    return true;
  }
  parseExpr() {
    const __memoStart = this.position;
    const __memoKey = 'Expr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('Expr', this.position);
    }
    const __ok = this._parseExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('Expr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('Expr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseExprBody() {
    if (!this.parseOrExpr()) { return false; }

    return true;
  }
  parseOrExpr() {
    const __memoStart = this.position;
    const __memoKey = 'OrExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('OrExpr', this.position);
    }
    const __ok = this._parseOrExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('OrExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('OrExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseOrExprBody() {
    if (!this.parseAndExpr()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_OR')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseAndExpr()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseAndExpr() {
    const __memoStart = this.position;
    const __memoKey = 'AndExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('AndExpr', this.position);
    }
    const __ok = this._parseAndExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('AndExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('AndExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseAndExprBody() {
    if (!this.parseNotExpr()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_AND')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseNotExpr()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseNotExpr() {
    const __memoStart = this.position;
    const __memoKey = 'NotExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('NotExpr', this.position);
    }
    const __ok = this._parseNotExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('NotExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('NotExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseNotExprBody() {
    while (this.match('KW_NOT')) { /* zero or more */ }
    if (!this.parsePredicateExpr()) { return false; }

    return true;
  }
  parsePredicateExpr() {
    const __memoStart = this.position;
    const __memoKey = 'PredicateExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('PredicateExpr', this.position);
    }
    const __ok = this._parsePredicateExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('PredicateExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('PredicateExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsePredicateExprBody() {
    if (!this.parseEqualityExpr()) { return false; }
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parsePredicateTail()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }

    return true;
  }
  parsePredicateTail() {
    const __memoStart = this.position;
    const __memoKey = 'PredicateTail@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('PredicateTail', this.position);
    }
    const __ok = this._parsePredicateTailBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('PredicateTail', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('PredicateTail', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsePredicateTailBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseQuantifiedComparisonTail()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_ISNULL')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_NOTNULL')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('KW_NOT')) { _ok_4 = false; }
      if (_ok_4) {
    if (!this.consume('KW_NULL')) { _ok_4 = false; }
      }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (this.match('KW_NOT')) { /* optional token matched */ }
      if (_ok_5) {
    if (!this.consume('KW_BETWEEN')) { _ok_5 = false; }
      }
      if (_ok_5) {
    if (!this.parseEqualityExpr()) { _ok_5 = false; }
      }
      if (_ok_5) {
    if (!this.consume('KW_AND')) { _ok_5 = false; }
      }
      if (_ok_5) {
    if (!this.parseEqualityExpr()) { _ok_5 = false; }
      }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (this.match('KW_NOT')) { /* optional token matched */ }
      if (_ok_6) {
    if (!this.consume('KW_IN')) { _ok_6 = false; }
      }
      if (_ok_6) {
    if (!this.parseInRhs()) { _ok_6 = false; }
      }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    if (this.match('KW_NOT')) { /* optional token matched */ }
      if (_ok_7) {
    if (!this.consume('KW_LIKE')) { _ok_7 = false; }
      }
      if (_ok_7) {
    if (!this.parseEqualityExpr()) { _ok_7 = false; }
      }
      if (_ok_7) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_8 = true;
    if (!this.consume('KW_ESCAPE')) { _ok_8 = false; }
      if (_ok_8) {
    if (!this.parseEqualityExpr()) { _ok_8 = false; }
      }
      if (!_ok_8) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_9 = true;
    if (this.match('KW_NOT')) { /* optional token matched */ }
      if (_ok_9) {
    if (!this.consume('KW_GLOB')) { _ok_9 = false; }
      }
      if (_ok_9) {
    if (!this.parseEqualityExpr()) { _ok_9 = false; }
      }
      if (_ok_9) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_10 = true;
    if (this.match('KW_NOT')) { /* optional token matched */ }
      if (_ok_10) {
    if (!this.consume('KW_REGEXP')) { _ok_10 = false; }
      }
      if (_ok_10) {
    if (!this.parseEqualityExpr()) { _ok_10 = false; }
      }
      if (_ok_10) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_11 = true;
    if (this.match('KW_NOT')) { /* optional token matched */ }
      if (_ok_11) {
    if (!this.consume('KW_MATCH')) { _ok_11 = false; }
      }
      if (_ok_11) {
    if (!this.parseEqualityExpr()) { _ok_11 = false; }
      }
      if (_ok_11) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseQuantifiedComparisonTail() {
    const __memoStart = this.position;
    const __memoKey = 'QuantifiedComparisonTail@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('QuantifiedComparisonTail', this.position);
    }
    const __ok = this._parseQuantifiedComparisonTailBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('QuantifiedComparisonTail', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('QuantifiedComparisonTail', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseQuantifiedComparisonTailBody() {
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_1 = true;
    if (!this.parseEqualityOperator()) { _ok_1 = false; }
        if (_ok_1) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.parseRelationalOperator()) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_ALL')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_ANY')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.consume('KW_SOME')) { _ok_5 = false; }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }
    if (!this.consume('TOKEN__28_')) { return false; }
    if (!this.parseSelectStmt()) { return false; }
    if (!this.consume('TOKEN__29_')) { return false; }

    return true;
  }
  parseEqualityExpr() {
    const __memoStart = this.position;
    const __memoKey = 'EqualityExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('EqualityExpr', this.position);
    }
    const __ok = this._parseEqualityExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('EqualityExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('EqualityExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseEqualityExprBody() {
    if (!this.parseRelationalExpr()) { return false; }
    while (true) {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseEqualityTail()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
        break;
      }
      if (this.position === savePos) break;
    }

    return true;
  }
  parseEqualityTail() {
    const __memoStart = this.position;
    const __memoKey = 'EqualityTail@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('EqualityTail', this.position);
    }
    const __ok = this._parseEqualityTailBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('EqualityTail', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('EqualityTail', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseEqualityTailBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseEqualityOperator()) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseRelationalExpr()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_IS')) { _ok_2 = false; }
      if (_ok_2) {
    if (this.match('KW_NOT')) { /* optional token matched */ }
      }
      if (_ok_2) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('KW_DISTINCT')) { _ok_3 = false; }
      if (_ok_3) {
    if (!this.consume('KW_FROM')) { _ok_3 = false; }
      }
      if (!_ok_3) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_2) {
    if (!this.parseRelationalExpr()) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseEqualityOperator() {
    const __memoStart = this.position;
    const __memoKey = 'EqualityOperator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('EqualityOperator', this.position);
    }
    const __ok = this._parseEqualityOperatorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('EqualityOperator', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('EqualityOperator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseEqualityOperatorBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__3D_')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__3D__3D_')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN__3C__3E_')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN__21__3D_')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseRelationalExpr() {
    const __memoStart = this.position;
    const __memoKey = 'RelationalExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('RelationalExpr', this.position);
    }
    const __ok = this._parseRelationalExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('RelationalExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('RelationalExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseRelationalExprBody() {
    if (!this.parseBitwiseExpr()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseRelationalOperator()) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseBitwiseExpr()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseRelationalOperator() {
    const __memoStart = this.position;
    const __memoKey = 'RelationalOperator@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('RelationalOperator', this.position);
    }
    const __ok = this._parseRelationalOperatorBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('RelationalOperator', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('RelationalOperator', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseRelationalOperatorBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__3C_')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('TOKEN__3C__3D_')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('TOKEN__3E_')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('TOKEN__3E__3D_')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseInRhs() {
    const __memoStart = this.position;
    const __memoKey = 'InRhs@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('InRhs', this.position);
    }
    const __ok = this._parseInRhsBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('InRhs', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('InRhs', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseInRhsBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__28_')) { _ok_1 = false; }
      if (_ok_1) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_2 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.parseSelectStmt()) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.parseExpr()) { _ok_4 = false; }
      if (_ok_4) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_5 = false; }
      if (_ok_5) {
    if (!this.parseExpr()) { _ok_5 = false; }
      }
      if (!_ok_5) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_2 = false; }
      if (!_ok_2) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__29_')) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      if (_ok_6) {
    if (!this.parseTableFunctionName()) { _ok_6 = false; }
      }
      if (_ok_6) {
    if (!this.consume('TOKEN__28_')) { _ok_6 = false; }
      }
      if (_ok_6) {
    // Optional: try parsing FunctionArguments
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseFunctionArguments()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      }
      if (_ok_6) {
    if (!this.consume('TOKEN__29_')) { _ok_6 = false; }
      }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
      if (_ok_7) {
    if (!this.parseTableName()) { _ok_7 = false; }
      }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseBitwiseExpr() {
    const __memoStart = this.position;
    const __memoKey = 'BitwiseExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('BitwiseExpr', this.position);
    }
    const __ok = this._parseBitwiseExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('BitwiseExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('BitwiseExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseBitwiseExprBody() {
    if (!this.parseAddExpr()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__26_')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__7C_')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('TOKEN__3C__3C_')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.consume('TOKEN__3E__3E_')) { _ok_5 = false; }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
    }
      if (_ok_1) {
    if (!this.parseAddExpr()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseAddExpr() {
    const __memoStart = this.position;
    const __memoKey = 'AddExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('AddExpr', this.position);
    }
    const __ok = this._parseAddExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('AddExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('AddExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseAddExprBody() {
    if (!this.parseMultiplyExpr()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__2B_')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__2D_')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
    }
      if (_ok_1) {
    if (!this.parseMultiplyExpr()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseMultiplyExpr() {
    const __memoStart = this.position;
    const __memoKey = 'MultiplyExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('MultiplyExpr', this.position);
    }
    const __ok = this._parseMultiplyExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('MultiplyExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('MultiplyExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseMultiplyExprBody() {
    if (!this.parseConcatExpr()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__2A_')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__2F_')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('TOKEN__25_')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
    }
      if (_ok_1) {
    if (!this.parseConcatExpr()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseConcatExpr() {
    const __memoStart = this.position;
    const __memoKey = 'ConcatExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ConcatExpr', this.position);
    }
    const __ok = this._parseConcatExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ConcatExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ConcatExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseConcatExprBody() {
    if (!this.parseCollateExpr()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__7C__7C_')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__2D__3E_')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('TOKEN__2D__3E__3E_')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
    }
      if (_ok_1) {
    if (!this.parseCollateExpr()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseCollateExpr() {
    const __memoStart = this.position;
    const __memoKey = 'CollateExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CollateExpr', this.position);
    }
    const __ok = this._parseCollateExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CollateExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CollateExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCollateExprBody() {
    if (!this.parseUnaryExpr()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('KW_COLLATE')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseCollationName()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }

    return true;
  }
  parseUnaryExpr() {
    const __memoStart = this.position;
    const __memoKey = 'UnaryExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('UnaryExpr', this.position);
    }
    const __ok = this._parseUnaryExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('UnaryExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('UnaryExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseUnaryExprBody() {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__2B_')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__2D_')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('TOKEN__7E_')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
    if (!this.parsePrimaryExpr()) { return false; }

    return true;
  }
  parsePrimaryExpr() {
    const __memoStart = this.position;
    const __memoKey = 'PrimaryExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('PrimaryExpr', this.position);
    }
    const __ok = this._parsePrimaryExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('PrimaryExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('PrimaryExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsePrimaryExprBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseLiteralValue()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('BindParameter')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.parseFunctionInvocation()) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.parseQualifiedColumnRef()) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.parseCastExpr()) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (!this.parseCaseExpr()) { _ok_6 = false; }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    if (!this.parseExistsExpr()) { _ok_7 = false; }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_8 = true;
    if (!this.parseRaiseFunction()) { _ok_8 = false; }
      if (_ok_8) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_9 = true;
    if (!this.consume('TOKEN__28_')) { _ok_9 = false; }
      if (_ok_9) {
    if (!this.parseSelectStmt()) { _ok_9 = false; }
      }
      if (_ok_9) {
    if (!this.consume('TOKEN__29_')) { _ok_9 = false; }
      }
      if (_ok_9) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_10 = true;
    if (!this.parseRowValueExpr()) { _ok_10 = false; }
      if (_ok_10) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_11 = true;
    if (!this.consume('TOKEN__28_')) { _ok_11 = false; }
      if (_ok_11) {
    if (!this.parseExpr()) { _ok_11 = false; }
      }
      if (_ok_11) {
    if (!this.consume('TOKEN__29_')) { _ok_11 = false; }
      }
      if (_ok_11) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseRowValueExpr() {
    const __memoStart = this.position;
    const __memoKey = 'RowValueExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('RowValueExpr', this.position);
    }
    const __ok = this._parseRowValueExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('RowValueExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('RowValueExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseRowValueExprBody() {
    if (!this.consume('TOKEN__28_')) { return false; }
    if (!this.parseExpr()) { return false; }
    if (!this.consume('TOKEN__2C_')) { return false; }
    if (!this.parseExpr()) { return false; }
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseExpr()) { _ok_1 = false; }
      }
      if (!_ok_1) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
    if (!this.consume('TOKEN__29_')) { return false; }

    return true;
  }
  parseQualifiedColumnRef() {
    const __memoStart = this.position;
    const __memoKey = 'QualifiedColumnRef@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('QualifiedColumnRef', this.position);
    }
    const __ok = this._parseQualifiedColumnRefBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('QualifiedColumnRef', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('QualifiedColumnRef', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseQualifiedColumnRefBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseSchemaName()) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.consume('TOKEN__2E_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseTableName()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('TOKEN__2E_')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseColumnName()) { _ok_1 = false; }
      }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parseTableName()) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.consume('TOKEN__2E_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseColumnName()) { _ok_2 = false; }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.parseColumnName()) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseFunctionInvocation() {
    const __memoStart = this.position;
    const __memoKey = 'FunctionInvocation@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('FunctionInvocation', this.position);
    }
    const __ok = this._parseFunctionInvocationBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('FunctionInvocation', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('FunctionInvocation', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseFunctionInvocationBody() {
    if (!this.parseFunctionName()) { return false; }
    if (!this.consume('TOKEN__28_')) { return false; }
    // Optional: try parsing FunctionArguments
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseFunctionArguments()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.consume('TOKEN__29_')) { return false; }
    // Optional: try parsing FilterClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseFilterClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Optional: try parsing OverClause
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseOverClause()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }

    return true;
  }
  parseFunctionArguments() {
    const __memoStart = this.position;
    const __memoKey = 'FunctionArguments@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('FunctionArguments', this.position);
    }
    const __ok = this._parseFunctionArgumentsBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('FunctionArguments', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('FunctionArguments', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseFunctionArgumentsBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('TOKEN__2A_')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_3 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_DISTINCT')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.consume('KW_ALL')) { _ok_5 = false; }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_3 = false; }
      if (!_ok_3) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      if (_ok_2) {
    if (!this.parseExpr()) { _ok_2 = false; }
      }
      if (_ok_2) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_6 = false; }
      if (_ok_6) {
    if (!this.parseExpr()) { _ok_6 = false; }
      }
      if (!_ok_6) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (_ok_2) {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_7 = true;
    if (!this.consume('KW_ORDER')) { _ok_7 = false; }
      if (_ok_7) {
    if (!this.consume('KW_BY')) { _ok_7 = false; }
      }
      if (_ok_7) {
    if (!this.parseOrderingTerm()) { _ok_7 = false; }
      }
      if (_ok_7) {
    // Group *
    while (true) {
      const _loopStart = this.position;
      const _loopMark = this.markEventState();
      let _ok_8 = true;
    if (!this.consume('TOKEN__2C_')) { _ok_8 = false; }
      if (_ok_8) {
    if (!this.parseOrderingTerm()) { _ok_8 = false; }
      }
      if (!_ok_8) {
        this.position = _loopStart;
        this.restoreEventState(_loopMark);
        break;
      }
      if (this.position === _loopStart) break;
    }
      }
      if (!_ok_7) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
      }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseCastExpr() {
    const __memoStart = this.position;
    const __memoKey = 'CastExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CastExpr', this.position);
    }
    const __ok = this._parseCastExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CastExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CastExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCastExprBody() {
    if (!this.consume('KW_CAST')) { return false; }
    if (!this.consume('TOKEN__28_')) { return false; }
    if (!this.parseExpr()) { return false; }
    if (!this.consume('KW_AS')) { return false; }
    if (!this.parseTypeName()) { return false; }
    if (!this.consume('TOKEN__29_')) { return false; }

    return true;
  }
  parseCaseExpr() {
    const __memoStart = this.position;
    const __memoKey = 'CaseExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CaseExpr', this.position);
    }
    const __ok = this._parseCaseExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CaseExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CaseExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCaseExprBody() {
    if (!this.consume('KW_CASE')) { return false; }
    // Optional: try parsing Expr
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseExpr()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    // Group +
    {
      let _count = 0;
      while (true) {
        const _loopStart = this.position;
        const _loopMark = this.markEventState();
        let _ok_1 = true;
    if (!this.consume('KW_WHEN')) { _ok_1 = false; }
      if (_ok_1) {
    if (!this.parseExpr()) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.consume('KW_THEN')) { _ok_1 = false; }
      }
      if (_ok_1) {
    if (!this.parseExpr()) { _ok_1 = false; }
      }
        if (!_ok_1) {
          this.position = _loopStart;
          this.restoreEventState(_loopMark);
          break;
        }
        if (this.position === _loopStart) break;
        _count++;
      }
      if (_count === 0) { return false; }
    }
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('KW_ELSE')) { _ok_2 = false; }
      if (_ok_2) {
    if (!this.parseExpr()) { _ok_2 = false; }
      }
      if (!_ok_2) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('KW_END')) { return false; }

    return true;
  }
  parseExistsExpr() {
    const __memoStart = this.position;
    const __memoKey = 'ExistsExpr@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ExistsExpr', this.position);
    }
    const __ok = this._parseExistsExprBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ExistsExpr', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ExistsExpr', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseExistsExprBody() {
    if (!this.consume('KW_EXISTS')) { return false; }
    if (!this.consume('TOKEN__28_')) { return false; }
    if (!this.parseSelectStmt()) { return false; }
    if (!this.consume('TOKEN__29_')) { return false; }

    return true;
  }
  parseRaiseFunction() {
    const __memoStart = this.position;
    const __memoKey = 'RaiseFunction@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('RaiseFunction', this.position);
    }
    const __ok = this._parseRaiseFunctionBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('RaiseFunction', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('RaiseFunction', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseRaiseFunctionBody() {
    if (!this.consume('KW_RAISE')) { return false; }
    if (!this.consume('TOKEN__28_')) { return false; }
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_1 = true;
    if (!this.consume('KW_IGNORE')) { _ok_1 = false; }
        if (_ok_1) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    // Group
    {
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('KW_ROLLBACK')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_4 = true;
    if (!this.consume('KW_ABORT')) { _ok_4 = false; }
        if (_ok_4) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_5 = true;
    if (!this.consume('KW_FAIL')) { _ok_5 = false; }
        if (_ok_5) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_2 = false; }
    }
      if (_ok_2) {
    if (!this.consume('TOKEN__2C_')) { _ok_2 = false; }
      }
      if (_ok_2) {
    if (!this.parseExpr()) { _ok_2 = false; }
      }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { return false; }
    }
    if (!this.consume('TOKEN__29_')) { return false; }

    return true;
  }
  parseLiteralValue() {
    const __memoStart = this.position;
    const __memoKey = 'LiteralValue@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('LiteralValue', this.position);
    }
    const __ok = this._parseLiteralValueBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('LiteralValue', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('LiteralValue', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseLiteralValueBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('NumericLiteral')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('StringLiteral')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_3 = true;
    if (!this.consume('BlobLiteral')) { _ok_3 = false; }
      if (_ok_3) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_4 = true;
    if (!this.consume('KW_NULL')) { _ok_4 = false; }
      if (_ok_4) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_5 = true;
    if (!this.consume('KW_TRUE')) { _ok_5 = false; }
      if (_ok_5) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_6 = true;
    if (!this.consume('KW_FALSE')) { _ok_6 = false; }
      if (_ok_6) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_7 = true;
    if (!this.consume('KW_CURRENT_TIME')) { _ok_7 = false; }
      if (_ok_7) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_8 = true;
    if (!this.consume('KW_CURRENT_DATE')) { _ok_8 = false; }
      if (_ok_8) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_9 = true;
    if (!this.consume('KW_CURRENT_TIMESTAMP')) { _ok_9 = false; }
      if (_ok_9) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseSignedNumber() {
    const __memoStart = this.position;
    const __memoKey = 'SignedNumber@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('SignedNumber', this.position);
    }
    const __ok = this._parseSignedNumberBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('SignedNumber', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('SignedNumber', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseSignedNumberBody() {
    // Group ?
    {
      const _optStart = this.position;
      const _optMark = this.markEventState();
      let _ok_1 = true;
      let _matchedAlt = false;
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_2 = true;
    if (!this.consume('TOKEN__2B_')) { _ok_2 = false; }
        if (_ok_2) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) {
        const _altStart = this.position;
        const _altMark = this.markEventState();
        let _ok_3 = true;
    if (!this.consume('TOKEN__2D_')) { _ok_3 = false; }
        if (_ok_3) {
          _matchedAlt = true;
        } else {
          this.position = _altStart;
          this.restoreEventState(_altMark);
        }
      }
      if (!_matchedAlt) { _ok_1 = false; }
      if (!_ok_1) {
        this.position = _optStart;
        this.restoreEventState(_optMark);
      }
    }
    if (!this.consume('NumericLiteral')) { return false; }

    return true;
  }
  parseSchemaQualifier() {
    const __memoStart = this.position;
    const __memoKey = 'SchemaQualifier@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('SchemaQualifier', this.position);
    }
    const __ok = this._parseSchemaQualifierBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('SchemaQualifier', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('SchemaQualifier', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseSchemaQualifierBody() {
    if (!this.parseSchemaName()) { return false; }
    if (!this.consume('TOKEN__2E_')) { return false; }

    return true;
  }
  parseQualifiedTableRef() {
    const __memoStart = this.position;
    const __memoKey = 'QualifiedTableRef@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('QualifiedTableRef', this.position);
    }
    const __ok = this._parseQualifiedTableRefBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('QualifiedTableRef', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('QualifiedTableRef', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseQualifiedTableRefBody() {
    // Optional: try parsing SchemaQualifier
    {
      const savePos = this.position;
      const saveMark = this.markEventState();
      if (!this.parseSchemaQualifier()) {
        this.position = savePos;
        this.restoreEventState(saveMark);
      }
    }
    if (!this.parseTableName()) { return false; }

    return true;
  }
  parseIfExists() {
    const __memoStart = this.position;
    const __memoKey = 'IfExists@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('IfExists', this.position);
    }
    const __ok = this._parseIfExistsBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('IfExists', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('IfExists', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseIfExistsBody() {
    if (!this.consume('KW_IF')) { return false; }
    if (!this.consume('KW_EXISTS')) { return false; }

    return true;
  }
  parseIfNotExists() {
    const __memoStart = this.position;
    const __memoKey = 'IfNotExists@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('IfNotExists', this.position);
    }
    const __ok = this._parseIfNotExistsBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('IfNotExists', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('IfNotExists', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseIfNotExistsBody() {
    if (!this.consume('KW_IF')) { return false; }
    if (!this.consume('KW_NOT')) { return false; }
    if (!this.consume('KW_EXISTS')) { return false; }

    return true;
  }
  parseName() {
    const __memoStart = this.position;
    const __memoKey = 'Name@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('Name', this.position);
    }
    const __ok = this._parseNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('Name', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('Name', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseNameBody() {
    if (!this.consume('Identifier')) { return false; }

    return true;
  }
  parseSchemaName() {
    const __memoStart = this.position;
    const __memoKey = 'SchemaName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('SchemaName', this.position);
    }
    const __ok = this._parseSchemaNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('SchemaName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('SchemaName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseSchemaNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseTableName() {
    const __memoStart = this.position;
    const __memoKey = 'TableName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TableName', this.position);
    }
    const __ok = this._parseTableNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TableName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TableName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTableNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseTableOrIndexName() {
    const __memoStart = this.position;
    const __memoKey = 'TableOrIndexName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TableOrIndexName', this.position);
    }
    const __ok = this._parseTableOrIndexNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TableOrIndexName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TableOrIndexName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTableOrIndexNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseIndexName() {
    const __memoStart = this.position;
    const __memoKey = 'IndexName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('IndexName', this.position);
    }
    const __ok = this._parseIndexNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('IndexName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('IndexName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseIndexNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseViewName() {
    const __memoStart = this.position;
    const __memoKey = 'ViewName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ViewName', this.position);
    }
    const __ok = this._parseViewNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ViewName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ViewName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseViewNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseTriggerName() {
    const __memoStart = this.position;
    const __memoKey = 'TriggerName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TriggerName', this.position);
    }
    const __ok = this._parseTriggerNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TriggerName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TriggerName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTriggerNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseColumnName() {
    const __memoStart = this.position;
    const __memoKey = 'ColumnName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ColumnName', this.position);
    }
    const __ok = this._parseColumnNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ColumnName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ColumnName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseColumnNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseColumnAlias() {
    const __memoStart = this.position;
    const __memoKey = 'ColumnAlias@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ColumnAlias', this.position);
    }
    const __ok = this._parseColumnAliasBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ColumnAlias', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ColumnAlias', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseColumnAliasBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.parseName()) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.consume('StringLiteral')) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
  parseTableAlias() {
    const __memoStart = this.position;
    const __memoKey = 'TableAlias@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TableAlias', this.position);
    }
    const __ok = this._parseTableAliasBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TableAlias', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TableAlias', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTableAliasBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseConstraintName() {
    const __memoStart = this.position;
    const __memoKey = 'ConstraintName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ConstraintName', this.position);
    }
    const __ok = this._parseConstraintNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ConstraintName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ConstraintName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseConstraintNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseCollationName() {
    const __memoStart = this.position;
    const __memoKey = 'CollationName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('CollationName', this.position);
    }
    const __ok = this._parseCollationNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('CollationName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('CollationName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseCollationNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseForeignTable() {
    const __memoStart = this.position;
    const __memoKey = 'ForeignTable@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ForeignTable', this.position);
    }
    const __ok = this._parseForeignTableBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ForeignTable', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ForeignTable', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseForeignTableBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseSavepointName() {
    const __memoStart = this.position;
    const __memoKey = 'SavepointName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('SavepointName', this.position);
    }
    const __ok = this._parseSavepointNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('SavepointName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('SavepointName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseSavepointNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parsePragmaName() {
    const __memoStart = this.position;
    const __memoKey = 'PragmaName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('PragmaName', this.position);
    }
    const __ok = this._parsePragmaNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('PragmaName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('PragmaName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parsePragmaNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseModuleName() {
    const __memoStart = this.position;
    const __memoKey = 'ModuleName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('ModuleName', this.position);
    }
    const __ok = this._parseModuleNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('ModuleName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('ModuleName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseModuleNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseTableFunctionName() {
    const __memoStart = this.position;
    const __memoKey = 'TableFunctionName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('TableFunctionName', this.position);
    }
    const __ok = this._parseTableFunctionNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('TableFunctionName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('TableFunctionName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseTableFunctionNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseFunctionName() {
    const __memoStart = this.position;
    const __memoKey = 'FunctionName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('FunctionName', this.position);
    }
    const __ok = this._parseFunctionNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('FunctionName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('FunctionName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseFunctionNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseWindowName() {
    const __memoStart = this.position;
    const __memoKey = 'WindowName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('WindowName', this.position);
    }
    const __ok = this._parseWindowNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('WindowName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('WindowName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseWindowNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseBaseWindowName() {
    const __memoStart = this.position;
    const __memoKey = 'BaseWindowName@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('BaseWindowName', this.position);
    }
    const __ok = this._parseBaseWindowNameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('BaseWindowName', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('BaseWindowName', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseBaseWindowNameBody() {
    if (!this.parseName()) { return false; }

    return true;
  }
  parseFilename() {
    const __memoStart = this.position;
    const __memoKey = 'Filename@' + __memoStart;
    if (this.failureMemo.has(__memoKey)) {
      return false;
    }
    if (this._canMemoSuccess) {
      const __memoHit = this.successMemo.get(__memoKey);
      if (__memoHit !== undefined) {
        this.position = __memoHit.endPos;
        if (this.eventHandler && __memoHit.node) {
          this.eventHandler.appendNode(__memoHit.node);
        }
        return true;
      }
    }
    if (this.eventHandler && typeof this.eventHandler.startNonterminal === 'function') {
      this.eventHandler.startNonterminal('Filename', this.position);
    }
    const __ok = this._parseFilenameBody();
    if (!__ok) {
      if (this.failureMemo.size > 200000) {
        this.failureMemo.clear();
      }
      this.failureMemo.add(__memoKey);
    }
    if (this.eventHandler) {
      if (__ok && typeof this.eventHandler.endNonterminal === 'function') {
        this.eventHandler.endNonterminal('Filename', this.position);
      }
      if (!__ok && typeof this.eventHandler.abortNonterminal === 'function') {
        this.eventHandler.abortNonterminal('Filename', this.position);
      }
    }
    if (__ok && this._canMemoSuccess) {
      if (this.successMemo.size > 200000) {
        this.successMemo.clear();
      }
      this.successMemo.set(__memoKey, {
        endPos: this.position,
        node: this.eventHandler ? this.eventHandler.lastClosedNode : null
      });
    }
    return __ok;
  }

  _parseFilenameBody() {
    const _ruleStart = this.position;
    let _matched = false;
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_1 = true;
    if (!this.consume('StringLiteral')) { _ok_1 = false; }
      if (_ok_1) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      const _ruleMark = this.markEventState();
      let _ok_2 = true;
    if (!this.parseName()) { _ok_2 = false; }
      if (_ok_2) {
        _matched = true;
      } else {
        this.position = _ruleStart;
        this.restoreEventState(_ruleMark);
      }
    }
    if (!_matched) {
      return false;
    }

    return true;
  }
}

module.exports = Parser;