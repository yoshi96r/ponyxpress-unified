#!/usr/bin/env python3
"""
Generate App Store screenshots for Pony-Xpress
No transparency, solid backgrounds, proper dimensions
"""

from PIL import Image, ImageDraw, ImageFont
import os

# Screenshot dimensions for 6.7" iPhone (iPhone 14 Pro Max, 15 Pro Max, 16 Pro Max)
# Apple now requires: 1290 × 2796px
WIDTH = 1290
HEIGHT = 2796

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

def create_screenshot_1():
    """Dashboard Features"""
    img = Image.new('RGB', (WIDTH, HEIGHT), WHITE)
    draw = ImageDraw.Draw(img)
    
    # Header gradient
    header = create_gradient_background(WIDTH, 400, GRADIENT_START, GRADIENT_END)
    img.paste(header, (0, 0))
    
    # Title
    try:
        title_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 120)
        subtitle_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 70)
        feature_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 80)
        desc_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 60)
    except:
        title_font = ImageFont.load_default()
        subtitle_font = ImageFont.load_default()
        feature_font = ImageFont.load_default()
        desc_font = ImageFont.load_default()
    
    draw.text((100, 150), "Pony-Xpress", font=title_font, fill=WHITE)
    draw.text((100, 280), "Logistics Management Platform", font=subtitle_font, fill=WHITE)
    
    # Features
    features = [
        ("📦", "Real-time Tracking", "Track every package with live GPS"),
        ("🚚", "Smart Routing", "AI-powered route optimization"),
        ("🔔", "Auto Notifications", "SMS, email, and push alerts"),
        ("📊", "Analytics Dashboard", "Real-time business insights"),
    ]
    
    y = 500
    for emoji, title, desc in features:
        # Feature card
        draw_rounded_rectangle(draw, [80, y, WIDTH-80, y+280], 30, LIGHT_GRAY)
        draw.text((120, y+40), emoji, font=feature_font, fill=BLACK)
        draw.text((280, y+60), title, font=feature_font, fill=BLACK)
        draw.text((280, y+160), desc, font=desc_font, fill=GRAY)
        y += 320
    
    return img

def create_screenshot_2():
    """Live Tracking"""
    img = Image.new('RGB', (WIDTH, HEIGHT), WHITE)
    draw = ImageDraw.Draw(img)
    
    # Header
    header = create_gradient_background(WIDTH, 400, GRADIENT_START, GRADIENT_END)
    img.paste(header, (0, 0))
    
    try:
        title_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 120)
        subtitle_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 70)
        feature_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 80)
        desc_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 60)
        stat_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 140)
    except:
        title_font = subtitle_font = feature_font = desc_font = stat_font = ImageFont.load_default()
    
    draw.text((100, 150), "Live Package Tracking", font=title_font, fill=WHITE)
    draw.text((100, 280), "Know where every package is, always", font=subtitle_font, fill=WHITE)
    
    # Features
    features = [
        ("🗺️", "GPS Map View", "See all deliveries on map"),
        ("⏱️", "ETA Predictions", "Accurate delivery estimates"),
        ("📍", "Geofencing", "Automatic arrival alerts"),
    ]
    
    y = 500
    for emoji, title, desc in features:
        draw_rounded_rectangle(draw, [80, y, WIDTH-80, y+280], 30, LIGHT_GRAY)
        draw.text((120, y+40), emoji, font=feature_font, fill=BLACK)
        draw.text((280, y+60), title, font=feature_font, fill=BLACK)
        draw.text((280, y+160), desc, font=desc_font, fill=GRAY)
        y += 320
    
    # Stats
    y += 50
    stat_bg = create_gradient_background(WIDTH-160, 350, GRADIENT_START, GRADIENT_END)
    img.paste(stat_bg, (80, y))
    draw.text((200, y+50), "98%", font=stat_font, fill=WHITE)
    draw.text((200, y+220), "On-Time Delivery", font=feature_font, fill=WHITE)
    
    return img

def create_screenshot_3():
    """Enterprise Features"""
    img = Image.new('RGB', (WIDTH, HEIGHT), WHITE)
    draw = ImageDraw.Draw(img)
    
    header = create_gradient_background(WIDTH, 400, GRADIENT_START, GRADIENT_END)
    img.paste(header, (0, 0))
    
    try:
        title_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 120)
        subtitle_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 70)
        feature_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 80)
        desc_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 60)
    except:
        title_font = subtitle_font = feature_font = desc_font = ImageFont.load_default()
    
    draw.text((100, 150), "Enterprise Features", font=title_font, fill=WHITE)
    draw.text((100, 280), "Everything you need", font=subtitle_font, fill=WHITE)
    
    features = [
        ("🤖", "AI Route Optimization", "Save time and fuel"),
        ("👥", "Team Management", "Manage drivers easily"),
        ("📸", "Proof of Delivery", "Photos and signatures"),
        ("🌐", "Multi-Platform", "iOS, Android, and Web"),
    ]
    
    y = 500
    for emoji, title, desc in features:
        draw_rounded_rectangle(draw, [80, y, WIDTH-80, y+280], 30, LIGHT_GRAY)
        draw.text((120, y+40), emoji, font=feature_font, fill=BLACK)
        draw.text((280, y+60), title, font=feature_font, fill=BLACK)
        draw.text((280, y+160), desc, font=desc_font, fill=GRAY)
        y += 320
    
    return img

def create_screenshot_4():
    """Business Analytics"""
    img = Image.new('RGB', (WIDTH, HEIGHT), WHITE)
    draw = ImageDraw.Draw(img)
    
    header = create_gradient_background(WIDTH, 400, GRADIENT_START, GRADIENT_END)
    img.paste(header, (0, 0))
    
    try:
        title_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 120)
        subtitle_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 70)
        stat_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 140)
        label_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 60)
    except:
        title_font = subtitle_font = stat_font = label_font = ImageFont.load_default()
    
    draw.text((100, 150), "Business Analytics", font=title_font, fill=WHITE)
    draw.text((100, 280), "Data-driven decisions", font=subtitle_font, fill=WHITE)
    
    # Stats grid
    stats = [
        ("1,247", "Deliveries"),
        ("24", "Active Drivers"),
        ("$48K", "Revenue"),
        ("96%", "Satisfaction"),
    ]
    
    y = 500
    for i in range(0, len(stats), 2):
        x = 80
        for j in range(2):
            if i + j < len(stats):
                stat, label = stats[i + j]
                stat_bg = create_gradient_background(550, 350, GRADIENT_START, GRADIENT_END)
                img.paste(stat_bg, (x, y))
                draw.text((x + 100, y + 50), stat, font=stat_font, fill=WHITE)
                draw.text((x + 100, y + 220), label, font=label_font, fill=WHITE)
                x += 580
        y += 400
    
    return img

def create_screenshot_5():
    """Beautiful Design"""
    img = Image.new('RGB', (WIDTH, HEIGHT), BLACK)  # Dark mode background
    draw = ImageDraw.Draw(img)
    
    # Dark header
    draw.rectangle([0, 0, WIDTH, 400], fill=(30, 30, 30))
    
    try:
        title_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 120)
        subtitle_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 70)
        feature_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 80)
        desc_font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 60)
    except:
        title_font = subtitle_font = feature_font = desc_font = ImageFont.load_default()
    
    draw.text((100, 150), "Beautiful Design", font=title_font, fill=WHITE)
    draw.text((100, 280), "Dark mode and more", font=subtitle_font, fill=(180, 180, 180))
    
    features = [
        ("🌙", "Dark Mode Support", "Easy on the eyes"),
        ("📱", "Responsive Design", "Works on any device"),
        ("⚡", "Offline Mode", "Work without internet"),
        ("🔒", "Secure & Private", "Enterprise security"),
    ]
    
    y = 500
    for emoji, title, desc in features:
        draw_rounded_rectangle(draw, [80, y, WIDTH-80, y+280], 30, (40, 40, 40))
        draw.text((120, y+40), emoji, font=feature_font, fill=WHITE)
        draw.text((280, y+60), title, font=feature_font, fill=WHITE)
        draw.text((280, y+160), desc, font=desc_font, fill=(180, 180, 180))
        y += 320
    
    return img

def main():
    """Generate all screenshots"""
    output_dir = "app-store-screenshots"
    os.makedirs(output_dir, exist_ok=True)
    
    print("🎨 Generating App Store screenshots...")
    print(f"📐 Size: {WIDTH}x{HEIGHT} (6.5\" iPhone)")
    print(f"📁 Output: {output_dir}/")
    print()
    
    screenshots = [
        ("1-dashboard.png", create_screenshot_1, "Dashboard Features"),
        ("2-tracking.png", create_screenshot_2, "Live Tracking"),
        ("3-enterprise.png", create_screenshot_3, "Enterprise Features"),
        ("4-analytics.png", create_screenshot_4, "Business Analytics"),
        ("5-design.png", create_screenshot_5, "Beautiful Design"),
    ]
    
    for filename, create_func, description in screenshots:
        print(f"✨ Creating: {description}...")
        img = create_func()
        filepath = os.path.join(output_dir, filename)
        img.save(filepath, "PNG", optimize=True)
        print(f"   ✅ Saved: {filepath}")
    
    print()
    print("🎉 All screenshots generated successfully!")
    print(f"📂 Find them in: {output_dir}/")
    print()
    print("📤 Upload these to App Store Connect:")
    print("   1. Go to your app → Prepare for Submission")
    print("   2. Click '6.5\" Display'")
    print("   3. Upload all 5 screenshots")
    print()

if __name__ == "__main__":
    main()

