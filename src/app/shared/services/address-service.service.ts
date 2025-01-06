import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
@Injectable({
  providedIn: 'root',
})
export class AddressServiceService {
  constructor(private http: HttpClient) {}
  getDivisions(): Observable<string[]> {
    return this.http.get<string[]>(
      // 'http://localhost:5009/api/v1/meta/all/district/list'
      `http://103.191.179.211:8001/api/v1/meta/all/division/list`
    );
  }
  getDistricts(): Observable<string[]> {
    return this.http.get<string[]>(
      // 'http://localhost:5009/api/v1/meta/all/district/list'
      `http://103.191.179.211:8001/api/v1/meta/all/district/list`
    );
  }

  getThanas(district: string): Observable<string[]> {
    return this.http.get<string[]>(
      // `http://localhost:5009/api/v1/meta/all/thana/${district}`
      `http://103.191.179.211:8001/api/v1/meta/all/thana/${district}`
    );
  }

  getPostOffices(thana: string): Observable<string[]> {
    return this.http.get<string[]>(
      // `http://localhost:5009/api/v1/meta/all/post-office/${thana}`
      `http://103.191.179.211:8001/api/v1/meta/all/post-office/${thana}`
    );
  }
}
