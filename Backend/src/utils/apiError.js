function ApiError(
  statusCode,
  message = "Something went wrong",
  errors = [],
  stack = ""
) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.data = null;
  err.success = false;
  err.message = message;
  err.errors = errors;
  if (stack) {
    err.stack = stack;
  } else {
    Error.captureStackTrace(err, ApiError);
  }
  return err;
}

export default ApiError;




// class ApiError extends Error {
//   constructor(
//     statusCode,
//     message = "Something went wrong",
//     errors = [],
//     stack = ""
//   ) {
//     super(message);

//     this.statusCode = statusCode;
//     this.data = null;
//     this.success = false;
//     this.message = message;
//     this.errors = errors;

//     if (stack) {
//       this.stack = stack;
//     } else {
//       Error.captureStackTrace(this, this.constructor);
//     }
//   }
// }

// export { ApiError };
