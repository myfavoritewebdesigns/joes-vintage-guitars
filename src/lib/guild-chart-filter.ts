/** Letters and digits only, so "D25-12" and "d25 12" search the same way. */
export const normalizeChartText=(s:string)=>s.toUpperCase().replace(/[^A-Z0-9]/g,'');

/**
 * True when a chart row fits the normalized query. An empty query matches every
 * row. One or two letters are read as a serial prefix or the start of a model
 * name, so DD finds DD100212 but not NIGHTBIRD DX. Anything longer may appear
 * anywhere in a cell.
 */
export function chartRowMatches(cells:string[],q:string):boolean{
 if(!q)return true;
 if(!/^[A-Z]{1,2}$/.test(q))return cells.some(cell=>normalizeChartText(cell).includes(q));
 const prefix=new RegExp('(^|[^A-Z])'+q+'\\d');
 return normalizeChartText(cells[0]).startsWith(q)||cells.slice(1).some(cell=>prefix.test(cell.toUpperCase()));
}

/**
 * The query to filter with. A full serial such as DD100500 usually sits between
 * two printed numbers and appears in no cell, so its letter prefix is searched
 * instead and the typed serial is returned as `fallback` for the status line.
 */
export function chartQuery(raw:string,rows:string[][]):{q:string;fallback:string}{
 const q=normalizeChartText(raw);
 const serial=/^([A-Z]{1,2})\d{3,}$/.exec(q);
 if(!serial||rows.some(cells=>chartRowMatches(cells,q)))return {q,fallback:''};
 return {q:serial[1],fallback:q};
}
