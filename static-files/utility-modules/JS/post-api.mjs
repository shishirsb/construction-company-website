// Function to call API
export async function post(endPoint, body) {
  try {
    // Make a POST request to the given endPoint
    const response = await fetch(endPoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    return data;
  } catch (err) {
    console.log(`Error while posting API: ${endPoint}. Error: ${err}`);
    return `Error while Posting: ${url}`;
  }
}
