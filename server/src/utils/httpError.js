// An Error that carries an HTTP status code. Throw it from a controller or
// model and the error-handling middleware turns it into a JSON response.
class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

module.exports = HttpError;
