// Backend operations
// ------------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Import http module

import http from "node:http";
// Import File system modules
// const fs = require("node:fs");
import fs from "node:fs";
// const { open } = require("node:fs/promises");
import { open } from "node:fs/promises";
//-------------------------------
// Import path object
// const path = require("node:path");
import path from "node:path";

import { fetch_data } from "./static-files/utility-modules/server-side/database/fetch-data.mjs";

import { fetch_query_parameters } from "./static-files/utility-modules/server-side/fetch-query-parameters.mjs";

// Import the built-in sqlite module
// const Database = require("better-sqlite3");
import Database from "better-sqlite3";

// Create a new database object.
const db = new Database("db.db", { verbose: console.log });

//Set Pragma values
db.pragma("journal_mode = WAL");

// Getting the PORT number if it is defined.
const PORT = process.env.PORT || 10000;

// Create a server
const server = http
  .createServer(async (request, response) => {
    // -------------------------------------------------------------------------
    //Handling pre-flight request OPTIONS
    if (request.method === "OPTIONS") {
      response.writeHead(204, {
        // "Access-Control-Allow-Origin":
        //   "https://concert-tracker-nw6r.onrender.com",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      });
      response.end();
      return;
    }

    // ------------------------------------------------------------------
    // -----------------------------------------------------------------------
    // ************************** END POINT ********************************
    // Root
    if (
      request.method === "POST" &&
      request.url.startsWith("/api/update-products")
    ) {
      let body = [];
      request
        .on("data", (chunk) => {
          body.push(chunk);
        })
        .on("end", () => {
          try {
            body = Buffer.concat(body).toString();
            let body_content_json = JSON.parse(body);
            // at this point, `body` has the entire request body stored in it as a string
            update_products(body_content_json);

            // Send response
            response.writeHead(200, {
              "Content-Type": "application/json",
            });

            // send response
            let reply = {
              message: "success",
            };
            response.end(JSON.stringify(reply));
            return;
          } catch (err) {
            console.log(err);
            // Set header
            response.writeHead(401, {
              "Content-Type": "application/json",
            });

            // send response
            let reply = {
              message: "fail",
              error: err,
            };
            response.end(JSON.stringify(reply));
            return;
          }
        });
      return;
    }

    // ------------------------------------------------------------------
    // -----------------------------------------------------------------------
    // ************************** END POINT ********************************
    // Root
    if (
      request.method === "GET" &&
      request.url.startsWith("/api/verify-signature")
    ) {
      try {
        // Read query params
        let params = fetch_query_parameters(request.url);

        // verify signature
        let result = verify_signature(
          params.order_id,
          params.razorpay_payment_id,
          params.razorpay_signature,
        );

        if (result) {
          // Return response
          let reply = {
            message: "success",
          };
          // Set header
          response.writeHead(200, {
            "Content-Type": "application/json",
          });
          response.end(JSON.stringify(reply));
          return;
        } else {
          throw new Error("Signature verification failed");
        }
      } catch (err) {
        console.log(err);
        // Set header
        response.writeHead(401, {
          "Content-Type": "application/json",
        });

        // send response
        let reply = {
          message: "fail",
          error: err,
        };
        response.end(JSON.stringify(reply));
        return;
      }
    }

    // ------------------------------------------------------------------
    // -----------------------------------------------------------------------
    // ************************** END POINT ********************************
    // Root
    if (
      request.method === "GET" &&
      request.url.startsWith("/api/create-order")
    ) {
      try {
        // Fetch parameters
        let params = fetch_query_parameters(request.url);

        // Create order
        let order = await create_order(
          Number(params.total_price) * 100,
          params.currency,
        );

        // Set header
        response.writeHead(200, {
          "Content-Type": "application/json",
        });

        // send response
        let reply = {
          message: "success",
          data: order,
        };
        response.end(JSON.stringify(reply));
        return;
      } catch (err) {
        console.log(err);
        // Set header
        response.writeHead(401, {
          "Content-Type": "application/json",
        });

        // send response
        let reply = {
          message: "fail",
          error: err,
        };
        response.end(JSON.stringify(reply));

        return;
      }
    }

    // ------------------------------------------------------------------
    // -----------------------------------------------------------------------
    // ************************** END POINT ********************************
    // Root
    if (
      request.method === "GET" &&
      request.url.startsWith("/api/get-product-details")
    ) {
      // Add a try...catch block
      try {
        let all_products_select_query = `
        select distinct p.product_id, p.product_name, p.product_quantity, p.product_description,
        p.product_price, p.product_image_url, p.main_category_id, pmc.main_category_name, p.product_price_currency
        from products as p 
        join product_sub_categories_mapping as mapping
        on p.product_id = mapping.product_id
        join product_sub_categories psc 
        on psc.sub_category_id = mapping.sub_category_id
        join product_main_categories pmc
        on pmc.main_category_id = p.main_category_id
        `;

        // Fetch the parameters
        let parameters = fetch_query_parameters(request.url);

        // Form the condition
        let order_by = "";

        // Test for filter condition
        if (parameters.sort_value === "a-z") {
          order_by = order_by + ` Order by product_name asc`;
        } else if (parameters.sort_value === "z-a") {
          order_by = order_by + ` Order by product_name desc`;
        } else if (parameters.sort_value === "price-lowest-first") {
          order_by = order_by + ` Order by product_price asc`;
        } else if (parameters.sort_value === "price-highest-first") {
          order_by = order_by + ` Order by product_price desc`;
        }

        // fetch all the product details from database
        let all_products = fetch_data(`
          ${all_products_select_query}
          ${order_by}`);

        // Get all the available sub category types
        let all_sub_category_types = fetch_data(`
          select distinct sub_category_type 
          from products as p 
          join product_sub_categories_mapping as mapping
          on p.product_id = mapping.product_id
          join product_sub_categories psc 
          on psc.sub_category_id = mapping.sub_category_id
          `);

        // Get sub category options
        let all_filters = {};
        for (const item of all_sub_category_types) {
          // Get options
          let options = fetch_data(`
            select distinct psc.sub_category_name 
            from products as p 
            join product_sub_categories_mapping as mapping
            on p.product_id = mapping.product_id
            join product_sub_categories psc 
            on psc.sub_category_id = mapping.sub_category_id
            where psc.sub_category_type = '${item.sub_category_type}'
            `);

          all_filters[`${item.sub_category_type}`] = options;
        }

        // Get all the main categories available
        let all_main_categories = fetch_data(`
          select * from product_main_categories`);

        // Fetch only relevant products based on query parameters

        let where_condition = " WHERE TRUE ";

        for (const [key, value] of Object.entries(parameters)) {
          if (value === "All") {
            continue;
          } else if (key === "sub_category_name" && value != "()") {
            where_condition = where_condition + ` AND ${key} IN ${value}`;
          } else if (key === "sub_category_name" && value === "()") {
            continue;
          } else if (key === "price_range") {
            if (value === "< 1000") {
              where_condition = where_condition + ` AND product_price < 1000`;
            } else if (value === "1000 to 5000") {
              where_condition =
                where_condition + ` AND product_price between 1000 and 5000`;
            } else if (value === "> 5000") {
              where_condition = where_condition + ` AND product_price > 5000`;
            } else if (value === "") {
              continue;
            }
          } else if (key === "sort_value") {
            continue;
          } else if (key === "search_value") {
            where_condition =
              where_condition + ` AND product_name LIKE '%${value}%'`;
          } else if (key === "product_group_id") {
            where_condition = where_condition + ` AND ${key} = ${value}`;
          } else {
            where_condition = where_condition + ` AND ${key} = '${value}'`;
          }
        }

        let filtered_products = fetch_data(`
          ${all_products_select_query}
          ${where_condition}
          ${order_by}`);

        // Get filtered sub category options
        let filtered_filters = {};

        // Get sub category types available

        // Prepare response
        let reply = {
          message: "success",
          all_products: all_products,
          all_filters: all_filters,
          all_main_categories: all_main_categories,
          filtered_products: filtered_products,
        };

        // Send response

        response.writeHead(200, {
          "Content-Type": "application/json",
        });
        response.end(JSON.stringify(reply));

        return;
      } catch (err) {
        console.log(err);
        // Set header
        response.writeHead(200, {
          "Content-Type": "application/json",
        });

        // send response
        let reply = {
          message: "fail",
          error: err,
        };
        response.end(JSON.stringify(reply));

        return;
      }
    }

    // ------------------------------------------------------------------
    // -----------------------------------------------------------------------
    // ************************** END POINT ********************************
    // Root
    if (request.method === "GET" && request.url.startsWith("/api/get-data")) {
      // Add a try...catch block
      try {
        // Do operation
        const stmt = db.prepare(`select * from example`);
        let output = stmt.get();

        // Set header
        response.writeHead(200, {
          "Content-Type": "application/json",
        });

        // Send response
        let reply = {
          message: "Hello from the database",
          output: output,
        };

        response.end(JSON.stringify(reply));
        return;
      } catch (err) {
        console.log(err);
        // Set header
        response.writeHead(200, {
          "Content-Type": "application/json",
        });

        // send response
        let reply = {
          message: "fail",
          error: err,
        };
        response.end(JSON.stringify(reply));

        return;
      }
    }

    // -----------------------------------------------------------------------
    // ************************** END POINT ********************************
    // Root
    if (request.method === "GET" && request.url === "/") {
      // Add a try...catch block
      try {
        // Back-end operations start when the request is completed.
        // --------------------------------------------------
        // console.log(
        //   path.join(import.meta.dirname, "static-files", "home", "home.html"),
        // );

        // Serve html file
        fs.readFile(
          path.join(import.meta.dirname, "static-files", "home", "home.html"),
          "utf8",
          (err, data) => {
            // Catch error and leave the function
            if (err) {
              // Set status code and headers for response
              response.writeHead(401, {
                "Content-Type": "plain/text",
                // "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET",
                "Access-Control-Allow-Headers": "Content-Type",
              });
              // Send response
              response.write("FAILED_TO_LOAD_PAGE");
              // --------------------------------------------
              // Finish sending response body
              response.end();
              console.error(err);
              return;
            }

            // Set status code and headers for response
            response.writeHead(200, {
              "Content-Type": "text/html",
              // "Access-Control-Allow-Origin": "*",
              "Access-Control-Allow-Methods": "GET",
              "Access-Control-Allow-Headers": "Content-Type",
            });

            // Send response
            response.write(data);
            // --------------------------------------------
            // Finish sending response body
            response.end();
          },
        );

        return;

        // -----------------------------------------------------
        // Catch errors encountered during backend operations.
      } catch (error) {
        response.write("ERROR_FETCHING_RESOURCE");
        // End response
        response.end();
        console.error(error);
        return;
      }
    }
    // ------------------------------------------------------------------
    // ************************** END POINT ********************************
    // Capture any GET request (for serving any other static files or resources)
    if (request.method === "GET") {
      // Add a try...catch block
      try {
        // Back-end operations start when the request is completed.

        // Get only the resource pathname
        const url = new URL(`http://example.com${request.url}`);
        const pathname = url.pathname;
        // ----------------
        // Get the full uri of the requested resource.
        const uri = path.join(import.meta.dirname, pathname);
        // ------------------

        // Read the file contents of the requested resource.
        // Serve html file
        fs.readFile(uri, (err, data) => {
          // Catch error and leave the function
          if (err) {
            // Send response
            response.write("FAILED_TO_GET_REQUESTED_RESOURCE");
            // --------------------------------------------
            // Finish sending response body
            response.end();
            console.error(err);
            return;
          }
          // -----------------------------------

          // Get the extention of the requested resource
          const extension = path.extname(uri);
          // -------------------------------------

          // Initialize content-type as text/html
          let contentType = "text/html";
          // --------------------------------------

          // Set contentType based on the file extension
          if (extension == ".css") {
            contentType = "text/css";
          } else if (extension == ".js") {
            contentType = "text/javascript";
          } else if (extension == ".png") {
            contentType = "image/png";
          } else if (extension == ".jpeg") {
            contentType = "image/jpeg";
          } else if (extension == ".jpg") {
            contentType = "image/jpeg";
          } else if (extension == ".mjs") {
            contentType = "text/javascript";
          }

          // Set content type in headers and respond
          response.writeHead(200, {
            "Content-Type": contentType,
          });
          // -----------------------------------
          // Send response
          response.write(data);
          // --------------------------------------------
          // Finish sending response body
          response.end();
          // --------------------------------------------
        });

        // Safely return the control out of the current function.
        return;
      } catch (error) {
        // -----------------------------------------------------
        //Write header
        response.writeHead(401);
        // Catch errors encountered during backend operations.
        response.write("ERROR_FETCHING_RESOURCE");
        // End response
        response.end();
        console.error(error);
        return;
      }
    }
    // --------------------------------------------------------------------
  })
  .listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on ${PORT}`);
  });
