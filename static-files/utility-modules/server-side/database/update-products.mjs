import { db } from "./fetch-database.mjs";

export function update_products(params) {
  params.product_id = Number(params.product_id);
  params.quantity = Number(params.quantity);
  // prepare query
  const stmt = db.prepare(`update products
    set product_quantity = product_quantity - @quantity
    where product_id = @product_id`);

  // execute query
  stmt.run(params);
}
