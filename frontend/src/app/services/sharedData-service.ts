import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedService {
  private isPipBoyUsedSubject = new BehaviorSubject<boolean>(false);

  isPipBoyUsed$ = this.isPipBoyUsedSubject.asObservable();

  toggleVisible(): void {
    this.isPipBoyUsedSubject.next(!this.isPipBoyUsedSubject.value);
  }
}
