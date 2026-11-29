import { HttpClient, HttpParams } from '@angular/common/http';
import { ApiResponse } from '../models/api-response.model';
import { PagedResult, SearchParams } from '../models/paged-result.model';
import { toLocalIso } from '../utils/date.util';

export function toParams(source: object): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(source)) {
        if (value === null || value === undefined || value === '') continue;
        params = params.set(key, value instanceof Date ? toLocalIso(value) : String(value));
    }
    return params;
}

export abstract class CrudApiService<T, TCreate, TUpdate, TSearch extends SearchParams> {
    protected constructor(protected readonly http: HttpClient, protected readonly baseUrl: string) { }

    getPaged(search: TSearch) {
        return this.http.get<ApiResponse<PagedResult<T>>>(`${this.baseUrl}/paged`, { params: toParams(search) });
    }
    getById(id: string) {
        return this.http.get<ApiResponse<T>>(`${this.baseUrl}/${id}`);
    }
    create(dto: TCreate) {
        return this.http.post<ApiResponse<string>>(this.baseUrl, dto);
    }
    update(id: string, dto: TUpdate) {
        return this.http.put<ApiResponse<string>>(`${this.baseUrl}/${id}`, dto);
    }
    delete(id: string) {
        return this.http.delete<ApiResponse<string>>(`${this.baseUrl}/${id}`);
    }
}