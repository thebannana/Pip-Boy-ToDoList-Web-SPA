using System.ComponentModel.DataAnnotations;

namespace PipBoy_ToDo_List.Data.Models
{
    public class TaskItem
    {
        public int Id { get; set; }
        [Required]
        public string? TaskText { get; set; }
        [Required]
        public bool IsFinished { get; set; }
    }
}
