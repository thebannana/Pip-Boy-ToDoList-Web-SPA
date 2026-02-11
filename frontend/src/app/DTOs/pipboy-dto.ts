import {TaskDto} from './task-dto';

export interface PipboyDto{
  isWorking:boolean,
  currentTab:string,
  isPoweredOn:boolean,
  taskList: TaskDto[],
  completedTaskList: TaskDto[]
}
