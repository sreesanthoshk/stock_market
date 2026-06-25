import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment }
from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class StockService {

  private apiKey =
  environment.alphaVantageApiKey;

  constructor(
    private http: HttpClient
  ) {}


getHistoricalData(symbol: string) {

  return this.http.get(

    `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${environment.alphaVantageApiKey}`

  );

}

}