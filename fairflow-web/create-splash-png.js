// Simple script to create a basic splash screen image
// This would normally use a proper image generation library
// For now, we'll create a simple HTML canvas-based approach

const fs = require('fs');

// Create a simple HTML file that can be used to generate the splash screen
const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            margin: 0;
            padding: 0;
            width: 1242px;
            height: 2688px;
            background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            position: relative;
        }
        
        .logo-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            margin-bottom: 100px;
        }
        
        .logo-symbol {
            width: 140px;
            height: 140px;
            position: relative;
            margin-bottom: 40px;
        }
        
        .logo-element {
            position: absolute;
            border-radius: 8px;
        }
        
        .package-box {
            width: 50px;
            height: 50px;
            background: #007AFF;
            top: 30px;
            left: 30px;
            border-radius: 12px;
            box-shadow: 0 4px 16px rgba(0, 122, 255, 0.3);
        }
        
        .truck-element {
            width: 45px;
            height: 25px;
            background: #1e40af;
            top: 55px;
            right: 20px;
            border-radius: 6px;
        }
        
        .route-line {
            width: 80px;
            height: 6px;
            background: #10b981;
            bottom: 30px;
            left: 30px;
            border-radius: 3px;
        }
        
        .brand-name {
            font-size: 84px;
            font-weight: 800;
            color: #007AFF;
            margin-bottom: 20px;
            letter-spacing: -2px;
        }
        
        .tagline {
            font-size: 36px;
            font-weight: 500;
            color: #475569;
            margin-bottom: 60px;
        }
        
        .features {
            display: flex;
            gap: 40px;
            margin-bottom: 80px;
        }
        
        .feature {
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 20px;
            background: rgba(255, 255, 255, 0.8);
            border-radius: 12px;
            min-width: 100px;
        }
        
        .feature-icon {
            font-size: 32px;
            margin-bottom: 10px;
        }
        
        .feature-label {
            font-size: 18px;
            font-weight: 500;
            color: #64748b;
        }
        
        .version-info {
            position: absolute;
            bottom: 100px;
            text-align: center;
        }
        
        .version-text {
            font-size: 28px;
            font-weight: 600;
            color: #007AFF;
            margin-bottom: 10px;
        }
        
        .copyright {
            font-size: 24px;
            color: #94a3b8;
        }
        
        .decorative {
            position: absolute;
            border-radius: 50%;
            opacity: 0.08;
        }
        
        .circle1 {
            width: 120px;
            height: 120px;
            background: #007AFF;
            top: 10%;
            right: 8%;
        }
        
        .circle2 {
            width: 80px;
            height: 80px;
            background: #10b981;
            bottom: 25%;
            left: 10%;
        }
        
        .circle3 {
            width: 100px;
            height: 100px;
            background: #8b5cf6;
            top: 65%;
            right: 15%;
        }
    </style>
</head>
<body>
    <div class="decorative circle1"></div>
    <div class="decorative circle2"></div>
    <div class="decorative circle3"></div>
    
    <div class="logo-container">
        <div class="logo-symbol">
            <div class="logo-element package-box"></div>
            <div class="logo-element truck-element"></div>
            <div class="logo-element route-line"></div>
        </div>
        
        <div class="brand-name">FairFlow</div>
        <div class="tagline">Complete Logistics Ecosystem</div>
        
        <div class="features">
            <div class="feature">
                <div class="feature-icon">📦</div>
                <div class="feature-label">Warehouse</div>
            </div>
            <div class="feature">
                <div class="feature-icon">🚚</div>
                <div class="feature-label">Fleet</div>
            </div>
            <div class="feature">
                <div class="feature-icon">🛣️</div>
                <div class="feature-label">Routes</div>
            </div>
            <div class="feature">
                <div class="feature-icon">↩️</div>
                <div class="feature-label">Returns</div>
            </div>
        </div>
    </div>
    
    <div class="version-info">
        <div class="version-text">Enterprise Edition v2.0</div>
        <div class="copyright">© 2024 FairFlow Logistics</div>
    </div>
</body>
</html>
`;

// Write the HTML file
fs.writeFileSync('splash-generator.html', htmlContent);

console.log('Splash screen HTML generator created: splash-generator.html');
console.log('Open this file in a browser and take a screenshot to create splash-enterprise.png');
console.log('Recommended size: 1242x2688px for iOS compatibility');
