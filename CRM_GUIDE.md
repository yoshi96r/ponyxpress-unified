# 📊 FleetFlow CRM Guide

Simple command-line CRM for tracking your sales pipeline

---

## 🚀 QUICK START

### Installation:

```bash
# Make the CRM executable
chmod +x crm.js

# Run the CRM
node crm.js
```

That's it! The CRM will create a `crm_data.json` file to store your data.

---

## 📋 FEATURES

1. **Add New Prospects** - Store company info, contact details, estimated drivers
2. **View All Prospects** - See your entire prospect list
3. **Log Activities** - Track emails, calls, demos
4. **Update Status** - Move prospects through your pipeline
5. **View Pipeline Report** - See weighted pipeline value
6. **View Stats Dashboard** - Track conversion rates and MRR
7. **Search Prospects** - Find companies by name or city
8. **Export to CSV** - Export data to spreadsheet

---

## 🎯 HOW TO USE

### 1. Add Your First Prospect

```
Choose option: 1
Company Name: Yellow Cab Co
Contact Name: John Smith
Phone: 555-123-4567
Email: john@yellowcab.com
City: Los Angeles
State: CA
Type: Taxi
Estimated # of Drivers: 10
```

The CRM automatically:
- Assigns status "Cold" (10% probability)
- Estimates MRR based on driver count
- Creates unique ID
- Timestamps creation

---

### 2. Log an Activity

```
Choose option: 3
Select prospect #: 1
Activity Type: 1 (Email Sent)
Notes: Sent initial cold email using Template 1
```

This tracks:
- What you did (email/call/demo)
- When you did it
- Notes about the interaction
- Updates "Last Contact" date

---

### 3. Update Prospect Status

```
Choose option: 4
Select prospect #: 1
New Status: 2 (Warm - 25%)
```

Status progression:
- Cold (10%) → Just added
- Warm (25%) → Responded to email/call
- Hot (50%) → Interested, demo scheduled
- Demo (75%) → Demo completed
- Negotiating (90%) → Discussing terms
- Closed (100%) → Customer signed up! 🎉
- Lost (0%) → Not interested

---

### 4. View Pipeline Report

```
Choose option: 5
```

Shows:
- How many prospects in each stage
- Total MRR per stage
- Weighted pipeline value
- Expected revenue from current pipeline

Example output:
```
Cold: 10 prospects
   Total MRR: $2,990
   Weighted Value: $299.00

Warm: 5 prospects
   Total MRR: $1,495
   Weighted Value: $373.75

Hot: 3 prospects
   Total MRR: $897
   Weighted Value: $448.50

💰 Total Weighted Pipeline Value: $1,121.25
```

---

### 5. View Stats Dashboard

```
Choose option: 6
```

Shows:
- Total prospects
- Emails sent
- Calls made
- Demos booked
- Customers closed
- Total MRR
- Conversion rates

Example output:
```
Total Prospects: 50
Emails Sent: 50
Calls Made: 30
Demos Booked: 10
Customers Closed: 3
Total MRR: $897
Annual Revenue: $10,764

Email → Demo Rate: 20.0%
Demo → Close Rate: 30.0%
```

---

## 💡 WORKFLOW EXAMPLE

### Day 1: Add 10 Prospects
```
1. Add New Prospect (repeat 10 times)
   - Find companies on Google/Yelp
   - Add their info to CRM
   - All start as "Cold"
```

### Day 1: Send 10 Emails
```
3. Log Activity
   - Select each prospect
   - Choose "Email Sent"
   - Note which template you used
```

### Day 3: Follow Up
```
3. Log Activity
   - Select prospects who didn't respond
   - Choose "Call Made"
   - Note outcome of call
```

### Day 3: Update Status
```
4. Update Prospect Status
   - If they responded → "Warm"
   - If they want demo → "Hot"
```

### Day 7: Book Demos
```
3. Log Activity
   - Choose "Demo Scheduled"
   - Note demo date/time
```

### Day 7: Update Status
```
4. Update Prospect Status
   - After demo → "Demo"
   - If interested → "Negotiating"
   - If signed up → "Closed" 🎉
```

### Weekly: Review Pipeline
```
5. View Pipeline Report
   - See where prospects are stuck
   - Calculate expected revenue
   - Plan next week's activities
```

---

## 📊 DATA STORAGE

All data is stored in `crm_data.json`:

```json
{
  "prospects": [
    {
      "id": 1234567890,
      "companyName": "Yellow Cab Co",
      "contactName": "John Smith",
      "phone": "555-123-4567",
      "email": "john@yellowcab.com",
      "city": "Los Angeles",
      "state": "CA",
      "type": "Taxi",
      "driversEst": 10,
      "status": "Warm",
      "estimatedMRR": 99,
      "probability": 25,
      "notes": "",
      "createdAt": "2025-01-15T10:30:00.000Z",
      "lastContact": "2025-01-15T14:20:00.000Z",
      "nextFollowUp": null
    }
  ],
  "activities": [
    {
      "id": 1234567891,
      "prospectId": 1234567890,
      "companyName": "Yellow Cab Co",
      "type": "Email",
      "notes": "Sent Template 1",
      "timestamp": "2025-01-15T10:35:00.000Z"
    }
  ],
  "stats": {
    "totalProspects": 1,
    "emailsSent": 1,
    "callsMade": 0,
    "demosBooked": 0,
    "customersClosed": 0,
    "totalMRR": 0
  }
}
```

---

## 🔄 BACKUP YOUR DATA

Your CRM data is precious! Back it up regularly:

```bash
# Copy to backup
cp crm_data.json crm_data_backup_$(date +%Y%m%d).json

# Or sync to cloud
cp crm_data.json ~/Dropbox/
```

---

## 📤 EXPORT TO SPREADSHEET

```
Choose option: 8
```

This creates `crm_export.csv` that you can:
- Open in Google Sheets
- Open in Excel
- Share with team
- Analyze in other tools

---

## 🎯 DAILY ROUTINE

### Morning (30 min):
```bash
node crm.js
# Option 5: View Pipeline Report
# Option 6: View Stats Dashboard
# Plan today's activities
```

### Throughout Day:
```bash
# After each email/call/demo:
node crm.js
# Option 3: Log Activity
# Option 4: Update Status (if changed)
```

### Evening (15 min):
```bash
node crm.js
# Option 1: Add new prospects for tomorrow
# Option 8: Export to CSV (backup)
```

---

## 📈 ADVANCED TIPS

### 1. Batch Add Prospects
Add 10-20 prospects at once, then work through them systematically.

### 2. Set Follow-Up Reminders
Use your calendar to remind you when to follow up based on CRM data.

### 3. Track Patterns
Notice which types of companies convert best? Focus on those!

### 4. Weekly Reviews
Every Friday, review your pipeline and plan next week.

### 5. Celebrate Wins
When you close a deal, the CRM shows a celebration message. Enjoy it!

---

## 🚀 SCALING UP

When you outgrow this simple CRM:

1. **Export your data** (Option 8)
2. **Import to real CRM:**
   - HubSpot (free tier)
   - Pipedrive
   - Salesforce
   - Zoho CRM

Your CSV export works with all of these!

---

## 🐛 TROUBLESHOOTING

### CRM won't start:
```bash
# Make sure Node.js is installed
node --version

# Make sure you're in the right directory
ls crm.js
```

### Data disappeared:
```bash
# Check if backup exists
ls crm_data_backup_*.json

# Restore from backup
cp crm_data_backup_20250115.json crm_data.json
```

### Want to start fresh:
```bash
# Delete data file
rm crm_data.json

# Run CRM again
node crm.js
```

---

## 💡 PRO TIPS

1. **Use it daily** - CRM only works if you use it consistently
2. **Be honest** - Don't inflate probabilities, be realistic
3. **Add notes** - Future you will thank you for detailed notes
4. **Track everything** - Even "no" responses are valuable data
5. **Review weekly** - Friday afternoon pipeline review is gold

---

**NOW GO TRACK SOME PROSPECTS! 📊💰🚀**

