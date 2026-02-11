using Microsoft.AspNetCore.Mvc;
using PipBoy_ToDo_List.Data.DTOs;
using PipBoy_ToDo_List.Data.Models;
using PipBoy_ToDo_List.Interfaces;

namespace PipBoy_ToDo_List.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class PipBoyController : ControllerBase
    {
        private readonly IPipBoyService _ipboyService;

        public PipBoyController(IPipBoyService ipboyService)
        {
            _ipboyService = ipboyService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TaskListsResponseDTO>>> Get()
        {
            var result = await _ipboyService.Get();

            if (result.IsSuccess == false)
            {
                return NotFound(result.ErrorMessage);
            }

            return Ok(result.Data);
        }

        [HttpPost]
        public async Task<ActionResult<TaskItem>> Post([FromBody] TaskRequestDTO item)
        {
            var result = await _ipboyService.Post(item);

            if (result.IsSuccess == false)
            {
                return NotFound(result.ErrorMessage);
            }

            return Ok(result.Data);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<string>> Put(int id, [FromBody] TaskRequestDTO item)
        {
            var result = await _ipboyService.Put(id,item);

            if (result.IsSuccess == false)
            {
                return NotFound(result.ErrorMessage);
            }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult<string>> Delete(int id)
        {
            var result = await _ipboyService.Delete(id);

            if (result.IsSuccess == false)
            {
                return NotFound(result.ErrorMessage);
            }

            return NoContent();
        }

    }
}
