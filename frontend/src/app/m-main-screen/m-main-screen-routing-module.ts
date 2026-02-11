import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {HomeComponent} from './home/home';

const routes: Routes = [
  {
    path: 'home',
    component: HomeComponent,
    title: 'Fallout PipBoy',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MMainScreenRoutingModule { }
