using PipBoy_ToDo_List.Data.Models;

namespace PipBoy_ToDo_List.Data.DTOs
{
    public class TaskListsResponseDTO
    {
        public IEnumerable<TaskItem> TaskList { get; set; } = [];
        public IEnumerable<TaskItem> CompletedTaskList { get; set; } = [];
    }
}
