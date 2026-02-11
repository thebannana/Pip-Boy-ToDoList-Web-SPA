using Microsoft.EntityFrameworkCore;
using PipBoy_ToDo_List.Data.DTOs;
using PipBoy_ToDo_List.Data.Models;
using PipBoy_ToDo_List.Database;
using PipBoy_ToDo_List.Interfaces;

namespace PipBoy_ToDo_List.Services
{
    public class PipboyService : IPipBoyService
    {
        private readonly PipBoyAppDbContext _dbContext;
        public PipboyService(PipBoyAppDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<ServiceResult<int>> Delete(int id)
        {
            if (id < 0)
                return ServiceResult<int>.Error("Invalid task cannot be deleted."); 

            var items = await _dbContext.taskItems
                .Where(x => x.Id == id)
                .FirstOrDefaultAsync();

            if (items == null)
                return ServiceResult<int>.Error("Task doesn't exist.");

            _dbContext.taskItems.Remove(items);
            await _dbContext.SaveChangesAsync();

            return ServiceResult<int>.Ok(id);
        }

        public async Task<ServiceResult<TaskListsResponseDTO>> Get()
        {
            var activeTasks = await _dbContext.taskItems
                .Where(x => !x.IsFinished)
                .ToListAsync();

            var completedTasks = await _dbContext.taskItems
                .Where(x => x.IsFinished)
                .ToListAsync();

            if (!activeTasks.Any() && !completedTasks.Any())
                return ServiceResult<TaskListsResponseDTO>.Error("Task list is empty.");

            var dto = new TaskListsResponseDTO
            {
                TaskList = activeTasks,
                CompletedTaskList = completedTasks
            };

            return ServiceResult<TaskListsResponseDTO>.Ok(dto);
        }

        public async Task<ServiceResult<TaskItem>> Post(TaskRequestDTO item)
        {
            if (item == null || string.IsNullOrWhiteSpace(item.TaskText))
                return ServiceResult<TaskItem>.Error("The sent task is empty or is invalid.");

            var taskItem = new TaskItem
            {
                IsFinished = false,
                TaskText = item.TaskText,
            };

            _dbContext.taskItems.Add(taskItem);
            await _dbContext.SaveChangesAsync();

            return ServiceResult<TaskItem>.Ok(taskItem);
        }

        public async Task<ServiceResult<TaskItem>> Put(int id, TaskRequestDTO item)
        {
            if (id < 0 || item == null)
                return ServiceResult<TaskItem>.Error("Task ID is invalid or sent data is corrupt.");

            var items = await _dbContext.taskItems
                .Where(x => x.Id == id)
                .FirstOrDefaultAsync();

            if (items == null)
            {
                return ServiceResult<TaskItem>.Error($"Task with ID {id} doesn't exist");
            }

            items.TaskText = item.TaskText;
            items.IsFinished = item.IsFinished;

            await _dbContext.SaveChangesAsync();
            return ServiceResult<TaskItem>.Ok(items);
        }
    }
}
