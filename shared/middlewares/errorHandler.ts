// global error handler
import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
 
// global error handler for junior developers
export const globalErrorHandler: ErrorRequestHandler = (
  error, 
  req, 
  res, 
  next
) => {
  // 1. Log the error for us developers to see in the terminal
  console.error('ERROR LOG:', {
    message: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
  });

  // 2. Determine the status code (default to 500 if not set)
  const statusCode = error.statusCode || 500;

  // 3. Send a friendly message to the client
  res.status(statusCode).json({
    success: false,
    message: error.message || 'Something went wrong on our server!',
    // Only show the technical details if we are in development mode
    details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
  });
};
