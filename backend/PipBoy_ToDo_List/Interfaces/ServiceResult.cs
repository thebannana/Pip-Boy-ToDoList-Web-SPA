namespace PipBoy_ToDo_List.Interfaces
{
    public class ServiceResult<T>
    {
        public string? ErrorMessage { get; set; }
        public bool IsSuccess { get; set; }
        public T? Data { get; set; }

        public static ServiceResult<T> Ok(T? data) => new ServiceResult<T> { IsSuccess = true, Data = data };
        public static ServiceResult<T> Error(string? errorMessage) => new ServiceResult<T> { IsSuccess = false, ErrorMessage = errorMessage };
    }
}
