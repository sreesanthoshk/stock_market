const fs = require('fs');
const path = require('path');

const files = [
  {
    path: 'postman/collections/Stock-Market-Dashboard/Portfolio-API/Health-Check.request.yaml',
    content: `$kind: http-request
name: Health Check
method: GET
url: '{{portfolioBaseUrl}}/'
order: 1000
scripts:
  - type: afterResponse
    language: text/javascript
    code: |-
      pm.test("Status code is 200", function () {
        pm.response.to.have.status(200);
      });

      pm.test("Response time is acceptable", function () {
        pm.expect(pm.response.responseTime).to.be.below(2000);
      });

      pm.test("Response has message field", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("message");
      });

      pm.test("API is running", function () {
        const json = pm.response.json();
        pm.expect(json.message).to.include("Running");
      });
`
  },
  {
    path: 'postman/collections/Stock-Market-Dashboard/Portfolio-API/Buy-Stock.request.yaml',
    content: `$kind: http-request
name: Buy Stock
method: POST
url: '{{portfolioBaseUrl}}/buy'
order: 2000
headers:
  - key: Content-Type
    value: application/json
body:
  type: json
  content: |-
    {
      "symbol": "AAPL",
      "quantity": 10,
      "buy_price": 150.00
    }
scripts:
  - type: afterResponse
    language: text/javascript
    code: |-
      pm.test("Status code is 200", function () {
        pm.response.to.have.status(200);
      });

      pm.test("Response time is acceptable", function () {
        pm.expect(pm.response.responseTime).to.be.below(3000);
      });

      pm.test("Response has message field", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("message");
      });

      pm.test("Purchase confirmation message", function () {
        const json = pm.response.json();
        pm.expect(json.message).to.equal("Stock Purchased");
      });

      pm.test("Response has data field", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("data");
      });

      pm.test("Data contains correct symbol", function () {
        const json = pm.response.json();
        pm.expect(json.data.symbol).to.equal("AAPL");
      });

      pm.test("Data contains quantity", function () {
        const json = pm.response.json();
        pm.expect(json.data).to.have.property("quantity");
        pm.expect(json.data.quantity).to.be.a("number");
      });

      pm.test("Data contains buy_price", function () {
        const json = pm.response.json();
        pm.expect(json.data).to.have.property("buy_price");
        pm.expect(json.data.buy_price).to.be.a("number");
      });
`
  },
  {
    path: 'postman/collections/Stock-Market-Dashboard/Portfolio-API/Get-Portfolio.request.yaml',
    content: `$kind: http-request
name: Get Portfolio
method: GET
url: '{{portfolioBaseUrl}}/portfolio'
order: 3000
scripts:
  - type: afterResponse
    language: text/javascript
    code: |-
      pm.test("Status code is 200", function () {
        pm.response.to.have.status(200);
      });

      pm.test("Response time is acceptable", function () {
        pm.expect(pm.response.responseTime).to.be.below(2000);
      });

      pm.test("Response is an array", function () {
        const json = pm.response.json();
        pm.expect(json).to.be.an("array");
      });

      pm.test("Each holding has required fields", function () {
        const json = pm.response.json();
        json.forEach(function (holding) {
          pm.expect(holding).to.have.property("id");
          pm.expect(holding).to.have.property("symbol");
          pm.expect(holding).to.have.property("quantity");
          pm.expect(holding).to.have.property("buy_price");
        });
      });

      pm.test("Holding fields have correct types", function () {
        const json = pm.response.json();
        json.forEach(function (holding) {
          pm.expect(holding.id).to.be.a("number");
          pm.expect(holding.symbol).to.be.a("string");
          pm.expect(holding.quantity).to.be.a("number");
          pm.expect(holding.buy_price).to.be.a("number");
        });
      });
`
  },
  {
    path: 'postman/collections/Stock-Market-Dashboard/Portfolio-API/Sell-Stock.request.yaml',
    content: `$kind: http-request
name: Sell Stock
method: PUT
url: '{{portfolioBaseUrl}}/sell'
order: 4000
headers:
  - key: Content-Type
    value: application/json
body:
  type: json
  content: |-
    {
      "symbol": "AAPL",
      "quantity": 5,
      "buy_price": 150.00
    }
scripts:
  - type: afterResponse
    language: text/javascript
    code: |-
      pm.test("Status code is 200", function () {
        pm.response.to.have.status(200);
      });

      pm.test("Response time is acceptable", function () {
        pm.expect(pm.response.responseTime).to.be.below(3000);
      });

      pm.test("Response has message field", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("message");
      });

      pm.test("Response message is valid", function () {
        const json = pm.response.json();
        const validMessages = ["Stock Sold", "Stock not found"];
        pm.expect(validMessages).to.include(json.message);
      });
`
  },
  {
    path: 'postman/collections/Stock-Market-Dashboard/Finnhub/Get-Quote.request.yaml',
    content: `$kind: http-request
name: Get Quote
method: GET
url: '{{finnhubBaseUrl}}/quote'
order: 1000
queryParams:
  - key: symbol
    value: AAPL
  - key: token
    value: '{{finnhubApiKey}}'
scripts:
  - type: afterResponse
    language: text/javascript
    code: |-
      pm.test("Status code is 200", function () {
        pm.response.to.have.status(200);
      });

      pm.test("Response time is acceptable", function () {
        pm.expect(pm.response.responseTime).to.be.below(5000);
      });

      pm.test("Response has current price (c)", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("c");
      });

      pm.test("Response has high price (h)", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("h");
      });

      pm.test("Response has low price (l)", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("l");
      });

      pm.test("Response has open price (o)", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("o");
      });

      pm.test("Response has previous close (pc)", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("pc");
      });

      pm.test("Current price is a positive number", function () {
        const json = pm.response.json();
        pm.expect(json.c).to.be.a("number");
        pm.expect(json.c).to.be.above(0);
      });
`
  },
  {
    path: 'postman/collections/Stock-Market-Dashboard/Finnhub/Search-Symbol.request.yaml',
    content: `$kind: http-request
name: Search Symbol
method: GET
url: '{{finnhubBaseUrl}}/search'
order: 2000
queryParams:
  - key: q
    value: apple
  - key: token
    value: '{{finnhubApiKey}}'
scripts:
  - type: afterResponse
    language: text/javascript
    code: |-
      pm.test("Status code is 200", function () {
        pm.response.to.have.status(200);
      });

      pm.test("Response time is acceptable", function () {
        pm.expect(pm.response.responseTime).to.be.below(5000);
      });

      pm.test("Response has count field", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("count");
      });

      pm.test("Response has result array", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("result");
        pm.expect(json.result).to.be.an("array");
      });

      pm.test("Results are non-empty for query 'apple'", function () {
        const json = pm.response.json();
        pm.expect(json.count).to.be.above(0);
      });

      pm.test("Each result has symbol and description", function () {
        const json = pm.response.json();
        json.result.forEach(function (item) {
          pm.expect(item).to.have.property("symbol");
          pm.expect(item).to.have.property("description");
        });
      });
`
  },
  {
    path: 'postman/collections/Stock-Market-Dashboard/Finnhub/Get-Company-Profile.request.yaml',
    content: `$kind: http-request
name: Get Company Profile
method: GET
url: '{{finnhubBaseUrl}}/stock/profile2'
order: 3000
queryParams:
  - key: symbol
    value: AAPL
  - key: token
    value: '{{finnhubApiKey}}'
scripts:
  - type: afterResponse
    language: text/javascript
    code: |-
      pm.test("Status code is 200", function () {
        pm.response.to.have.status(200);
      });

      pm.test("Response time is acceptable", function () {
        pm.expect(pm.response.responseTime).to.be.below(5000);
      });

      pm.test("Response has company name", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("name");
        pm.expect(json.name).to.be.a("string");
      });

      pm.test("Response has ticker symbol", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("ticker");
        pm.expect(json.ticker).to.equal("AAPL");
      });

      pm.test("Response has exchange", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("exchange");
      });

      pm.test("Response has market capitalization", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("marketCapitalization");
        pm.expect(json.marketCapitalization).to.be.a("number");
      });

      pm.test("Response has country", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("country");
      });
`
  },
  {
    path: 'postman/collections/Stock-Market-Dashboard/Finnhub/Get-Market-News.request.yaml',
    content: `$kind: http-request
name: Get Market News
method: GET
url: '{{finnhubBaseUrl}}/news'
order: 4000
queryParams:
  - key: category
    value: general
  - key: token
    value: '{{finnhubApiKey}}'
scripts:
  - type: afterResponse
    language: text/javascript
    code: |-
      pm.test("Status code is 200", function () {
        pm.response.to.have.status(200);
      });

      pm.test("Response time is acceptable", function () {
        pm.expect(pm.response.responseTime).to.be.below(5000);
      });

      pm.test("Response is an array", function () {
        const json = pm.response.json();
        pm.expect(json).to.be.an("array");
      });

      pm.test("News array is non-empty", function () {
        const json = pm.response.json();
        pm.expect(json.length).to.be.above(0);
      });

      pm.test("Each news item has required fields", function () {
        const json = pm.response.json();
        json.slice(0, 5).forEach(function (item) {
          pm.expect(item).to.have.property("headline");
          pm.expect(item).to.have.property("source");
          pm.expect(item).to.have.property("url");
          pm.expect(item).to.have.property("datetime");
        });
      });

      pm.test("News headlines are non-empty strings", function () {
        const json = pm.response.json();
        json.slice(0, 5).forEach(function (item) {
          pm.expect(item.headline).to.be.a("string");
          pm.expect(item.headline.length).to.be.above(0);
        });
      });
`
  },
  {
    path: 'postman/collections/Stock-Market-Dashboard/Alpha-Vantage/Get-Historical-Data.request.yaml',
    content: `$kind: http-request
name: Get Historical Data
method: GET
url: 'https://www.alphavantage.co/query'
order: 1000
queryParams:
  - key: function
    value: TIME_SERIES_DAILY
  - key: symbol
    value: AAPL
  - key: apikey
    value: '{{alphaVantageApiKey}}'
scripts:
  - type: afterResponse
    language: text/javascript
    code: |-
      pm.test("Status code is 200", function () {
        pm.response.to.have.status(200);
      });

      pm.test("Response time is acceptable", function () {
        pm.expect(pm.response.responseTime).to.be.below(10000);
      });

      pm.test("Response has Meta Data", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("Meta Data");
      });

      pm.test("Response has Time Series data", function () {
        const json = pm.response.json();
        pm.expect(json).to.have.property("Time Series (Daily)");
      });

      pm.test("Meta Data has correct symbol", function () {
        const json = pm.response.json();
        pm.expect(json["Meta Data"]["2. Symbol"]).to.equal("AAPL");
      });

      pm.test("Time series entries have OHLCV fields", function () {
        const json = pm.response.json();
        const timeSeries = json["Time Series (Daily)"];
        const firstDate = Object.keys(timeSeries)[0];
        const entry = timeSeries[firstDate];
        pm.expect(entry).to.have.property("1. open");
        pm.expect(entry).to.have.property("2. high");
        pm.expect(entry).to.have.property("3. low");
        pm.expect(entry).to.have.property("4. close");
        pm.expect(entry).to.have.property("5. volume");
      });

      pm.test("No API rate limit error", function () {
        const json = pm.response.json();
        pm.expect(json).to.not.have.property("Note");
        pm.expect(json).to.not.have.property("Information");
      });
`
  }
];

files.forEach(f => {
  fs.writeFileSync(f.path, f.content, 'utf8');
  console.log('Written: ' + f.path);
});
console.log('All done!');
