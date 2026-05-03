-- create table product_sub_categories_mapping
-- (
-- product_id integer,
-- sub_category_id integer,
-- PRIMARY KEY (product_id, sub_category_id),
-- FOREIGN key (product_id) REFERENCES products (product_id),
-- FOREIGN key (sub_category_id) REFERENCES product_sub_categories (sub_category_id)
-- );

-- select product_id, sub_category_id
-- from products;

-- Get sub category types available
select distinct psc.sub_category_id, sub_category_type 
from products as p 
join product_sub_categories_mapping as mapping
on p.product_id = mapping.product_id
join product_sub_categories psc 
on psc.sub_category_id = mapping.sub_category_id

-- Get sub category options available under each category type, for that group_id
select distinct psc.sub_category_name 
from products as p 
join product_sub_categories_mapping as mapping
on p.product_id = mapping.product_id
join product_sub_categories psc 
on psc.sub_category_id = mapping.sub_category_id
and psc.sub_category_type = 'Size';

-- Add new column 
-- ALTER table product_sub_categories_mapping
-- add product_group_id integer ;

-- Get all products 
select distinct p.product_id, p.product_name, p.product_quantity, p.product_description,
p.product_price, p.product_image_url, p.main_category_id, pmc.main_category_name, p.product_price_currency
from products as p 
join product_sub_categories_mapping as mapping
on p.product_id = mapping.product_id
join product_sub_categories psc 
on psc.sub_category_id = mapping.sub_category_id
join product_main_categories pmc
on pmc.main_category_id = p.main_category_id;







