const https = require("https");

const url = "https://pixabay.com/videos/lights-shine-multicoloured-coloured-13306/";

https.get(url, {
  headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
  }
}, (res) => {
  console.log("Status:", res.statusCode, res.headers.location);
  let data = "";
  res.on("data", (chunk) => data += chunk);
  res.on("end", () => {
    console.log("Length:", data.length);
    console.log(data.slice(0, 300));
  });
});
