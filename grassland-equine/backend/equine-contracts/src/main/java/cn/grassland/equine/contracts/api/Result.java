package cn.grassland.equine.contracts.api;

public record Result<T>(String code, String message, T data) {
    public static <T> Result<T> success(T data) {
        return new Result<>("0", "success", data);
    }
}
