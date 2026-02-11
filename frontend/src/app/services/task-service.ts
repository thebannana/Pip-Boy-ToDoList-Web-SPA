import { Injectable } from '@angular/core';
import {MyConfig} from '../env/my-config';
import {Observable} from 'rxjs';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {TaskDto} from '../DTOs/task-dto'
import {TaskRequestDto} from '../DTOs/task-request-dto';
import {TaskListsDTO} from '../DTOs/task-lists-dto';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private apiUrl: string = MyConfig.api_address;

  constructor(private http: HttpClient) {
  }

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  getTasks(): Observable<TaskListsDTO> {
    return this.http.get<TaskListsDTO>(`${this.apiUrl}/`);
  }

  postTask(task: TaskRequestDto): Observable<TaskDto> {
    return this.http.post<TaskDto>(`${this.apiUrl}/`, task, this.httpOptions);
  }

  updateTask(task: TaskDto): Observable<string> {
    return this.http.put<string>(`${this.apiUrl}/${task.id}`, task, this.httpOptions);
  }

  deleteTask(id: number): Observable<string> {
    return this.http.delete<string>(`${this.apiUrl}/${id}`);
  }
}

