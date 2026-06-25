import { Injectable } from '@angular/core';

import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class PortfolioService {

  private apiUrl =
    'http://127.0.0.1:8000';

  constructor(
    private http: HttpClient
  ) {}

  buyStock(stock: any) {

    return this.http.post(

      `${this.apiUrl}/buy`,

      stock

    );

  }

  getPortfolio() {

    return this.http.get(

      `${this.apiUrl}/portfolio`

    );

  }
sellStock(stock: any) {

  return this.http.put(

    `${this.apiUrl}/sell`,

    stock

  );

}

}
