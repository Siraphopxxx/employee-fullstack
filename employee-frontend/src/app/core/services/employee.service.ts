import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Employee, Department, EmployeeStatus, PaginatedResponse } from '../models/employee.model';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/employees';

  getAll(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl);
  }

  getById(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.apiUrl}/${id}`);
  }

  searchAndFilter(options: {
    query?: string;
    department?: Department | null;
    status?: EmployeeStatus | null;
    page?: number;
    limit?: number;
  }): Observable<PaginatedResponse<Employee>> {
    let params = new HttpParams();
    if (options.query) params = params.set('search', options.query);
    if (options.department) params = params.set('department', options.department);
    if (options.status) params = params.set('status', options.status);
    if (options.page) params = params.set('page', options.page.toString());
    if (options.limit) params = params.set('limit', options.limit.toString());
    
    return this.http.get<PaginatedResponse<Employee>>(this.apiUrl, { params });
  }

  create(data: Omit<Employee, 'id'>): Observable<Employee> {
    return this.http.post<Employee>(this.apiUrl, data);
  }

  update(id: number, data: Partial<Omit<Employee, 'id'>>): Observable<Employee> {
    return this.http.put<Employee>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
