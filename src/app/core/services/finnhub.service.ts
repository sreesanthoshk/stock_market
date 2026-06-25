import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FinnhubService {

  private apiKey = environment.finnhubApiKey;

  private baseUrl = 'https://finnhub.io/api/v1';

  constructor(
    private http: HttpClient
  ) {}

  getQuote(symbol: string) {

    return this.http.get(

      `${this.baseUrl}/quote?symbol=${symbol}&token=${this.apiKey}`

    );

  }

  searchSymbol(keyword: string) {

    return this.http.get(

      `${this.baseUrl}/search?q=${keyword}&token=${this.apiKey}`

    );

  }

  getCompanyProfile(symbol: string) {

    return this.http.get(

      `${this.baseUrl}/stock/profile2?symbol=${symbol}&token=${this.apiKey}`

    );

  }

  getMarketNews() {

    return this.http.get(

      `${this.baseUrl}/news?category=general&token=${this.apiKey}`

    );

  }
  
}
