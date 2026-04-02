import { Request, Response, NextFunction } from 'express';
import { logger } from '@/config/logger';

/**
 * Detailed logging middleware to capture incoming and outgoing traffic
 */
export const detailedLogger = (req: Request, res: Response, next: NextFunction): void => {
  // Skip logging for favicon requests
  if (req.path === '/favicon.ico') {
    return next();
  }

  const start = Date.now();

  // Capture original send/json methods to intercept response body
  const originalSend = res.send;
  
  let responseBody: any;

  // Intercept res.send to capture the body
  res.send = function (body): Response {
    responseBody = body;
    return originalSend.apply(this, arguments as any);
  };

  // Log when request finishes
  res.on('finish', () => {
    const duration = Date.now() - start;
    const isError = res.statusCode >= 400;

    // Prepare log data
    const logData = {
      timestamp: new Date().toISOString(),
      type: isError ? 'ERROR_TRAFFIC' : 'TRAFFIC',
      duration: `${duration}ms`,
      request: {
        method: req.method,
        url: req.originalUrl || req.url,
        headers: sanitizeHeaders(req.headers),
        query: req.query,
        params: req.params,
        body: sanitizeBody(req.body),
        ip: req.ip,
        userId: (req as any).user?.userId,
      },
      response: {
        statusCode: res.statusCode,
        body: sanitizeBody(responseBody),
      }
    };

    // Log with appropriate level
    if (isError) {
      logger.error('Detailed Traffic Log (Error):', logData);
    } else {
      logger.info('Detailed Traffic Log:', logData);
    }
  });

  next();
};

/**
 * Sanitize headers to remove sensitive information
 */
function sanitizeHeaders(headers: any): any {
  if (!headers) return {};
  const sanitized = { ...headers };
  
  // List of sensitive headers to mask
  const sensitiveHeaders = ['authorization', 'x-api-key', 'cookie', 'x-auth-token'];
  
  sensitiveHeaders.forEach(header => {
    if (sanitized[header]) {
      sanitized[header] = '***MASKED***';
    }
  });

  return sanitized;
}

/**
 * Sanitize body to avoid logging too much data or sensitive fields
 */
function sanitizeBody(body: any): any {
  if (!body) return body;

  try {
    // If body is a string (e.g. JSON string), try to parse it to sanitize fields
    let bodyObj = body;
    if (typeof body === 'string') {
        try {
            bodyObj = JSON.parse(body);
        } catch {
            // If not JSON, check length
            if (body.length > 2000) return `[Body too large: ${body.length} chars]`;
            return body;
        }
    }

    if (typeof bodyObj === 'object') {
      // Deep copy to avoid mutating original
      const sanitized = JSON.parse(JSON.stringify(bodyObj));
      
      // Mask sensitive fields
      const sensitiveFields = ['password', 'token', 'secret', 'creditCard', 'cvv'];
      
      const maskFields = (obj: any) => {
        for (const key in obj) {
          if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
            obj[key] = '***MASKED***';
          } else if (typeof obj[key] === 'object' && obj[key] !== null) {
            maskFields(obj[key]);
          }
        }
      };

      maskFields(sanitized);
      return sanitized;
    }
  } catch (err) {
    // If sanitization fails, return original or error indicator
    return '[Error sanitizing body]';
  }

  return body;
}
