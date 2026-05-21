function ApiResponse(statusCode, data, message = "Success") {
  return {
    statusCode,
    data,
    message,
    success: true,
  };
}

export default ApiResponse;
