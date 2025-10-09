#!/usr/bin/env python3
"""
Generate iPad screenshots for Pony-Xpress
13-inch iPad Pro (6th generation): 2048 × 2732 pixels
"""

from PIL import Image, ImageDraw, ImageFont
import os

# Screenshot dimensions for 13-inch iPad Pro
WIDTH = 2048
HEIGHT = 2732

# Colors
GRADIENT_START = (102, 126, 234)  # #667eea
GRADIENT_END = (118, 75, 162)     # #764ba2
WHITE = (255, 255, 255)
BLACK = (26, 26, 26)
GRAY = (102, 102, 102)
LIGHT_GRAY = (248, 249, 250)

def create_gradient_background(width, height, color1, color2):
    """Create a vertical gradient background"""
    base = Image.new('RGB', (width, height), color1)
    draw = ImageDraw.Draw(base)
    
    for y in range(height):
        ratio = y / height
        r = int(color1[0] * (1 - ratio) + color2[0] * ratio)
        g = int(color1[1] * (1 - ratio) + color2[1] * ratio)
        b = int(color1[2] * (1 - ratio) + color2[2] * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b))
    
    return base

def draw_rounded_rectangle(draw, xy, radius, fill):
    """Draw a rounded rectangle"""
    x1, y1, x2, y2 = xy
    draw.rectangle([x1 + radius, y1, x2 - radius, y2], fill=fill)
    draw.rectangle([x1, y1 + radius, x2, y2 - radius], fill=fill)
    draw.ellipse([x1, y1, x1 + radius * 2, y1 + radius * 2], fill=fill)
    draw.ellipse([x2 - radius * 2, y1, x2, y1 + radius * 2], fill=fill)
    draw.ellipse([x1, y2 - radius * 2, x1 + radius * 2, y2], fill=fill)
    draw.ellipse([x2 - radius * 2, y2 - radius * 2, x2, y2], fill=fill)

def create_ipad_screenshot():
    """Create iPad screenshot showing dashboard"""
    img = Image.new('RGB', (WIDTH, HEIGHT), WHITE)
    draw = ImageDraw.Draw(img)
    
    # Header gradient
    header = create_gradient_background(WIDTH, 500, GRADIENT_START, GRADIENT_END)
    img.paste(header, (0, 0))
    
    # Fonts
    try:
        title_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 180)
        subtitle_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 100)
        feature_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 110)
        desc_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 80)
    except:
        title_font = subtitle_font = feature_font = desc_font = ImageFont.load_default()
    
    draw.text((150, 180), "Pony-Xpress", font=title_font, fill=WHITE)
    draw.text((150, 380), "Professional Logistics Management", font=subtitle_font, fill=WHITE)
    
    # Features in 2 columns
    features = [
        ("📦", "Real-time Tracking", "Live GPS for every package"),
        ("🚚", "Smart Routing", "AI-powered optimization"),
        ("🔔", "Notifications", "SMS, email, and push"),
        ("📊", "Analytics", "Business insights"),
        ("👥", "Team Management", "Manage drivers easily"),
        ("🌐", "Multi-Platform", "iOS, Android, Web"),
    ]
    
    y = 600
    for i in range(0, len(features), 2):
        x = 100
        for j in range(2):
            if i + j < len(features):
                emoji, title, desc = features[i + j]
                # Feature card
                draw_rounded_rectangle(draw, [x, y, x + 900, y + 320], 40, LIGHT_GRAY)
                draw.text((x + 60, y + 50), emoji, font=feature_font, fill=BLACK)
                draw.text((x + 240, y + 80), title, font=feature_font, fill=BLACK)
                draw.text((x + 240, y + 200), desc, font=desc_font, fill=GRAY)
                x += 950
        y += 370
    
    return img

def main():
    """Generate iPad screenshot"""
    output_dir = "app-store-screenshots"
    os.makedirs(output_dir, exist_ok=True)
    
    print("🎨 Generating iPad screenshot...")
    print(f"📐 Size: {WIDTH}x{HEIGHT} (13-inch iPad Pro)")
    print(f"📁 Output: {output_dir}/")
    print()
    
    print("✨ Creating: iPad Dashboard...")
    img = create_ipad_screenshot()
    filepath = os.path.join(output_dir, "ipad-dashboard.png")
    img.save(filepath, "PNG", optimize=True)
    print(f"   ✅ Saved: {filepath}")
    
    print()
    print("🎉 iPad screenshot generated successfully!")
    print(f"📂 Find it in: {output_dir}/")
    print()
    print("📤 Upload to App Store Connect:")
    print("   1. Go to your app → Prepare for Submission")
    print("   2. Scroll to '13-inch iPad Pro' section")
    print("   3. Upload ipad-dashboard.png")
    print()

if __name__ == "__main__":
    main()

