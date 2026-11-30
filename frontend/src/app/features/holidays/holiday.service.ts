import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CrudApiService } from '../../core/api/crud-api.service';
import { CreateHoliday, Holiday, HolidaySearch, UpdateHoliday } from '../../core/models/holiday.model';

@Injectable({ providedIn: 'root' })
export class HolidayService extends CrudApiService<Holiday, CreateHoliday, UpdateHoliday, HolidaySearch> {
    constructor() { super(inject(HttpClient), `${environment.apiUrl}/Holidays`); }
}