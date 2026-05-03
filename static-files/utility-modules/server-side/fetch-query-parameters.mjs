export function fetch_query_parameters(url) {
  // Create a URL object

  const myURL = new URL(`https://example.org${url}`);

  const search_params = {};

  myURL.searchParams.forEach((value, name) => {
    search_params[name] = value;
  });

  return search_params;
}
