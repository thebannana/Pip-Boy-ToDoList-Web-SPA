using PipBoy_ToDo_List.Data.DTOs;
using PipBoy_ToDo_List.Data.Models;

namespace PipBoy_ToDo_List.Interfaces
{
    public interface IPipBoyService
    {
       Task<ServiceResult<TaskItem>> Put(int id,TaskRequestDTO item);
       Task<ServiceResult<int>> Delete(int id);
       Task<ServiceResult<TaskItem>> Post(TaskRequestDTO item);
       Task<ServiceResult<TaskListsResponseDTO>> Get();
    }
}
