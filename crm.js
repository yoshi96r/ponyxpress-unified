#!/usr/bin/env node

/**
 * FleetFlow Simple CRM
 * Track prospects, activities, and pipeline
 */

const fs = require('fs');
const readline = require('readline');

const CRM_FILE = 'crm_data.json';

// Initialize CRM data
let crmData = {
  prospects: [],
  activities: [],
  stats: {
    totalProspects: 0,
    emailsSent: 0,
    callsMade: 0,
    demosBooked: 0,
    customersClosed: 0,
    totalMRR: 0
  }
};

// Load existing data
if (fs.existsSync(CRM_FILE)) {
  crmData = JSON.parse(fs.readFileSync(CRM_FILE, 'utf8'));
}

// Save data
function saveData() {
  fs.writeFileSync(CRM_FILE, JSON.stringify(crmData, null, 2));
  console.log('✅ Data saved!');
}

// Create readline interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

// Main menu
async function mainMenu() {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║           🚀 FleetFlow CRM - Main Menu                  ║');
  console.log('╚══════════════════════════════════════════════════════════╝\n');
  console.log('1. Add New Prospect');
  console.log('2. View All Prospects');
  console.log('3. Log Activity (Email/Call/Demo)');
  console.log('4. Update Prospect Status');
  console.log('5. View Pipeline Report');
  console.log('6. View Stats Dashboard');
  console.log('7. Search Prospects');
  console.log('8. Export to CSV');
  console.log('9. Exit\n');

  const choice = await question('Choose an option (1-9): ');
  
  switch(choice.trim()) {
    case '1': await addProspect(); break;
    case '2': await viewProspects(); break;
    case '3': await logActivity(); break;
    case '4': await updateStatus(); break;
    case '5': await viewPipeline(); break;
    case '6': await viewStats(); break;
    case '7': await searchProspects(); break;
    case '8': await exportCSV(); break;
    case '9': 
      console.log('\n👋 Goodbye! Keep selling! 🚀\n');
      rl.close();
      return;
    default:
      console.log('❌ Invalid option. Try again.');
  }
  
  await mainMenu();
}

// Add new prospect
async function addProspect() {
  console.log('\n📝 Add New Prospect\n');
  
  const prospect = {
    id: Date.now(),
    companyName: await question('Company Name: '),
    contactName: await question('Contact Name: '),
    phone: await question('Phone: '),
    email: await question('Email: '),
    city: await question('City: '),
    state: await question('State: '),
    type: await question('Type (Taxi/Limo/Party Bus/Shuttle): '),
    driversEst: parseInt(await question('Estimated # of Drivers: ')),
    status: 'Cold',
    estimatedMRR: 0,
    probability: 10,
    notes: '',
    createdAt: new Date().toISOString(),
    lastContact: null,
    nextFollowUp: null
  };
  
  // Estimate MRR based on drivers
  if (prospect.driversEst <= 5) prospect.estimatedMRR = 99;
  else if (prospect.driversEst <= 25) prospect.estimatedMRR = 299;
  else prospect.estimatedMRR = 799;
  
  crmData.prospects.push(prospect);
  crmData.stats.totalProspects++;
  
  saveData();
  console.log(`\n✅ Added ${prospect.companyName} to CRM!`);
  console.log(`   Estimated MRR: $${prospect.estimatedMRR}`);
  console.log(`   Status: ${prospect.status}`);
}

// View all prospects
async function viewProspects() {
  console.log('\n📋 All Prospects\n');
  
  if (crmData.prospects.length === 0) {
    console.log('No prospects yet. Add some!');
    return;
  }
  
  crmData.prospects.forEach((p, i) => {
    console.log(`${i + 1}. ${p.companyName} (${p.contactName})`);
    console.log(`   Status: ${p.status} | MRR: $${p.estimatedMRR} | Prob: ${p.probability}%`);
    console.log(`   ${p.type} | ${p.driversEst} drivers | ${p.city}, ${p.state}`);
    console.log(`   Email: ${p.email} | Phone: ${p.phone}`);
    if (p.notes) console.log(`   Notes: ${p.notes}`);
    console.log('');
  });
}

// Log activity
async function logActivity() {
  console.log('\n📞 Log Activity\n');
  
  if (crmData.prospects.length === 0) {
    console.log('No prospects yet. Add some first!');
    return;
  }
  
  // Show prospects
  crmData.prospects.forEach((p, i) => {
    console.log(`${i + 1}. ${p.companyName}`);
  });
  
  const index = parseInt(await question('\nSelect prospect #: ')) - 1;
  if (index < 0 || index >= crmData.prospects.length) {
    console.log('❌ Invalid selection');
    return;
  }
  
  const prospect = crmData.prospects[index];
  
  console.log('\nActivity Type:');
  console.log('1. Email Sent');
  console.log('2. Call Made');
  console.log('3. Demo Scheduled');
  console.log('4. Demo Completed');
  
  const activityType = await question('Choose (1-4): ');
  const notes = await question('Notes: ');
  
  const activity = {
    id: Date.now(),
    prospectId: prospect.id,
    companyName: prospect.companyName,
    type: ['', 'Email', 'Call', 'Demo Scheduled', 'Demo Completed'][activityType],
    notes: notes,
    timestamp: new Date().toISOString()
  };
  
  crmData.activities.push(activity);
  prospect.lastContact = new Date().toISOString();
  
  // Update stats
  if (activityType === '1') crmData.stats.emailsSent++;
  if (activityType === '2') crmData.stats.callsMade++;
  if (activityType === '3') crmData.stats.demosBooked++;
  
  saveData();
  console.log(`\n✅ Logged ${activity.type} for ${prospect.companyName}`);
}

// Update prospect status
async function updateStatus() {
  console.log('\n🔄 Update Prospect Status\n');
  
  if (crmData.prospects.length === 0) {
    console.log('No prospects yet. Add some first!');
    return;
  }
  
  // Show prospects
  crmData.prospects.forEach((p, i) => {
    console.log(`${i + 1}. ${p.companyName} - Current: ${p.status}`);
  });
  
  const index = parseInt(await question('\nSelect prospect #: ')) - 1;
  if (index < 0 || index >= crmData.prospects.length) {
    console.log('❌ Invalid selection');
    return;
  }
  
  const prospect = crmData.prospects[index];
  
  console.log('\nNew Status:');
  console.log('1. Cold (10%)');
  console.log('2. Warm (25%)');
  console.log('3. Hot (50%)');
  console.log('4. Demo (75%)');
  console.log('5. Negotiating (90%)');
  console.log('6. Closed (100%)');
  console.log('7. Lost (0%)');
  
  const statusChoice = await question('Choose (1-7): ');
  
  const statuses = ['', 'Cold', 'Warm', 'Hot', 'Demo', 'Negotiating', 'Closed', 'Lost'];
  const probabilities = [0, 10, 25, 50, 75, 90, 100, 0];
  
  const oldStatus = prospect.status;
  prospect.status = statuses[statusChoice];
  prospect.probability = probabilities[statusChoice];
  
  // If closed, add to MRR
  if (prospect.status === 'Closed' && oldStatus !== 'Closed') {
    crmData.stats.customersClosed++;
    crmData.stats.totalMRR += prospect.estimatedMRR;
  }
  
  saveData();
  console.log(`\n✅ Updated ${prospect.companyName} to ${prospect.status} (${prospect.probability}%)`);
  
  if (prospect.status === 'Closed') {
    console.log(`🎉 CONGRATULATIONS! You closed a deal worth $${prospect.estimatedMRR}/month!`);
    console.log(`   Total MRR: $${crmData.stats.totalMRR}`);
  }
}

// View pipeline report
async function viewPipeline() {
  console.log('\n📊 Pipeline Report\n');
  
  const pipeline = {
    Cold: [],
    Warm: [],
    Hot: [],
    Demo: [],
    Negotiating: [],
    Closed: [],
    Lost: []
  };
  
  crmData.prospects.forEach(p => {
    if (pipeline[p.status]) {
      pipeline[p.status].push(p);
    }
  });
  
  let totalWeightedValue = 0;
  
  Object.keys(pipeline).forEach(status => {
    const prospects = pipeline[status];
    if (prospects.length > 0) {
      const totalMRR = prospects.reduce((sum, p) => sum + p.estimatedMRR, 0);
      const weightedValue = prospects.reduce((sum, p) => sum + (p.estimatedMRR * p.probability / 100), 0);
      totalWeightedValue += weightedValue;
      
      console.log(`${status}: ${prospects.length} prospects`);
      console.log(`   Total MRR: $${totalMRR}`);
      console.log(`   Weighted Value: $${weightedValue.toFixed(2)}`);
      prospects.forEach(p => {
        console.log(`   - ${p.companyName} ($${p.estimatedMRR}/mo)`);
      });
      console.log('');
    }
  });
  
  console.log(`💰 Total Weighted Pipeline Value: $${totalWeightedValue.toFixed(2)}`);
  console.log(`   (Expected MRR from current pipeline)\n`);
}

// View stats dashboard
async function viewStats() {
  console.log('\n📈 Stats Dashboard\n');
  console.log(`Total Prospects: ${crmData.stats.totalProspects}`);
  console.log(`Emails Sent: ${crmData.stats.emailsSent}`);
  console.log(`Calls Made: ${crmData.stats.callsMade}`);
  console.log(`Demos Booked: ${crmData.stats.demosBooked}`);
  console.log(`Customers Closed: ${crmData.stats.customersClosed}`);
  console.log(`Total MRR: $${crmData.stats.totalMRR}`);
  console.log(`Annual Revenue: $${crmData.stats.totalMRR * 12}\n`);
  
  // Conversion rates
  if (crmData.stats.emailsSent > 0) {
    const emailToDemo = (crmData.stats.demosBooked / crmData.stats.emailsSent * 100).toFixed(1);
    console.log(`Email → Demo Rate: ${emailToDemo}%`);
  }
  
  if (crmData.stats.demosBooked > 0) {
    const demoToClose = (crmData.stats.customersClosed / crmData.stats.demosBooked * 100).toFixed(1);
    console.log(`Demo → Close Rate: ${demoToClose}%`);
  }
  
  console.log('');
}

// Search prospects
async function searchProspects() {
  console.log('\n🔍 Search Prospects\n');
  
  const query = await question('Search by company name or city: ');
  const results = crmData.prospects.filter(p => 
    p.companyName.toLowerCase().includes(query.toLowerCase()) ||
    p.city.toLowerCase().includes(query.toLowerCase())
  );
  
  if (results.length === 0) {
    console.log('No results found.');
    return;
  }
  
  console.log(`\nFound ${results.length} results:\n`);
  results.forEach((p, i) => {
    console.log(`${i + 1}. ${p.companyName} (${p.city}, ${p.state})`);
    console.log(`   Status: ${p.status} | MRR: $${p.estimatedMRR}`);
    console.log('');
  });
}

// Export to CSV
async function exportCSV() {
  const csv = [
    'Company Name,Contact Name,Phone,Email,City,State,Type,Drivers,Status,MRR,Probability,Created,Last Contact,Notes'
  ];
  
  crmData.prospects.forEach(p => {
    csv.push([
      p.companyName,
      p.contactName,
      p.phone,
      p.email,
      p.city,
      p.state,
      p.type,
      p.driversEst,
      p.status,
      p.estimatedMRR,
      p.probability,
      p.createdAt,
      p.lastContact || '',
      p.notes || ''
    ].join(','));
  });
  
  fs.writeFileSync('crm_export.csv', csv.join('\n'));
  console.log('\n✅ Exported to crm_export.csv');
}

// Start the CRM
console.log('\n╔══════════════════════════════════════════════════════════╗');
console.log('║        Welcome to FleetFlow CRM! 🚀                     ║');
console.log('╚══════════════════════════════════════════════════════════╝');

mainMenu().catch(err => {
  console.error('Error:', err);
  rl.close();
});

