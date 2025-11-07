const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Helper function to check if an IP is private
function isPrivateIP(ip) {
  if (!ip) return false;
  
  // Remove IPv6 prefix if present
  ip = ip.trim();
  if (ip.startsWith('::ffff:')) {
    ip = ip.substring(7);
  }
  
  // Check for private IP ranges
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  
  const [a, b, c, d] = parts.map(Number);
  
  // 10.0.0.0/8
  if (a === 10) return true;
  
  // 172.16.0.0/12
  if (a === 172 && b >= 16 && b <= 31) return true;
  
  // 192.168.0.0/16
  if (a === 192 && b === 168) return true;
  
  // 127.0.0.0/8 (loopback)
  if (a === 127) return true;
  
  // 169.254.0.0/16 (link-local)
  if (a === 169 && b === 254) return true;
  
  return false;
}

// Helper function to get the first public IP from X-Forwarded-For header
function getFirstPublicIP(xForwardedFor) {
  if (!xForwardedFor) return null;
  
  // Split by comma and process each IP
  const ips = xForwardedFor.split(',').map(ip => ip.trim());
  
  // Find the first public IP
  for (const ip of ips) {
    if (!isPrivateIP(ip)) {
      return ip;
    }
  }
  
  // If no public IP found, return the first one anyway
  return ips[0] || null;
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy' });
});

// Main endpoint - displays client IP
app.get('/', (req, res) => {
  // Get client IP from X-Forwarded-For header (CloudFront and ALB)
  // Extract the first public IP from the comma-separated list
  let clientIP = getFirstPublicIP(req.headers['x-forwarded-for']);
  
  // Fallback to other headers if X-Forwarded-For doesn't have a public IP
  if (!clientIP) {
    clientIP = 
      req.headers['x-real-ip'] ||
      req.headers['cf-connecting-ip'] || // CloudFront
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      'Unknown';
  }

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Client IP Address</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: #333;
        }
        .container {
            background: white;
            padding: 3rem;
            border-radius: 10px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            text-align: center;
            max-width: 600px;
        }
        h1 {
            color: #667eea;
            margin-bottom: 1rem;
        }
        .ip-address {
            font-size: 2rem;
            font-weight: bold;
            color: #764ba2;
            padding: 1rem;
            background: #f5f5f5;
            border-radius: 5px;
            margin: 1.5rem 0;
            word-break: break-all;
        }
        .info {
            color: #666;
            font-size: 0.9rem;
            margin-top: 2rem;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Your IP Address</h1>
        <div class="ip-address">${clientIP}</div>
        <div class="info">
            <p>This is the IP address detected from your request.</p>
            <p>Source: X-Forwarded-For (first public IP)</p>
            <p style="font-size: 0.8rem; margin-top: 0.5rem; color: #999;">
              X-Forwarded-For: ${req.headers['x-forwarded-for'] || 'Not present'}
            </p>
        </div>
    </div>
</body>
</html>
  `;

  res.send(html);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

