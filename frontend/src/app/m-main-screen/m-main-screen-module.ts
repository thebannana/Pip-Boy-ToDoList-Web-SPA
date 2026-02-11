import { NgModule } from '@angular/core';
import {CommonModule, NgFor} from '@angular/common';

import { MMainScreenRoutingModule } from './m-main-screen-routing-module';
import {provideNgtRenderer} from 'angular-three/dom';
import {HttpClientModule} from '@angular/common/http';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    MMainScreenRoutingModule,
    HttpClientModule,
    NgFor
  ],
  providers: [
    provideNgtRenderer(),
  ]
})
export class MMainScreenModule { }
