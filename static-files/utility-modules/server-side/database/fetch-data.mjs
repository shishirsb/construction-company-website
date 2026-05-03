import { db } from "./fetch-database.mjs";

export function fetch_data(sql_query) {
  // prepare query
  const stmt = db.prepare(sql_query);

  return stmt.all();
}
