import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class StorageService {

    set<T>(key: string, value: T): void {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (err) {
            console.error('Error guardando en LocalStorage', err);
        }

    }

    get<T>(key: string): T | null {
        try {
            const data = localStorage.getItem(key);
            return data ? (JSON.parse(data) as T) : null;
        } catch (err) {
            console.error('Error leyendo desde LocalStorage', err);
            return null;
        }
    }
}
