import {TaskDto} from './task-dto';

export interface TaskListsDTO {
  taskList: TaskDto[],
  completedTaskList: TaskDto[]
}
