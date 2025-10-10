// Script to generate comprehensive role structure for all business types
const fs = require('fs');

const businessTypes = [
  { name: 'fairflow', domain: 'fairflow.com', displayName: 'FairFlow' },
  { name: 'fedex', domain: 'fedex.com', displayName: 'FedEx' },
  { name: 'ups', domain: 'ups.com', displayName: 'UPS' },
  { name: 'dhl', domain: 'dhl.com', displayName: 'DHL' },
  { name: 'amazon', domain: 'amazon.com', displayName: 'Amazon' },
  { name: 'doordash', domain: 'doordash.com', displayName: 'DoorDash' },
  { name: 'uber', domain: 'uber.com', displayName: 'Uber' }
];

const roleTemplates = {
  // Executive roles
  ceo: {
    email: 'ceo@{domain}',
    password: 'TestCEO123!',
    role: 'ceo',
    name: '{displayName} Chief Executive Officer',
    permissions: ['all', 'executive_dashboard', 'financial_reports', 'strategic_planning', 'board_reports', 'company_metrics', 'investor_relations']
  },
  cto: {
    email: 'cto@{domain}',
    password: 'TestCTO123!',
    role: 'cto',
    name: '{displayName} Chief Technology Officer',
    permissions: ['all', 'technology_strategy', 'system_architecture', 'development_teams', 'infrastructure', 'security_oversight', 'innovation_labs']
  },
  coo: {
    email: 'coo@{domain}',
    password: 'TestCOO123!',
    role: 'coo',
    name: '{displayName} Chief Operations Officer',
    permissions: ['all', 'operations_oversight', 'process_optimization', 'performance_metrics', 'operational_strategy', 'resource_allocation']
  },
  super_admin: {
    email: 'super.admin@{domain}',
    password: 'TestSuperAdmin123!',
    role: 'super_admin',
    name: '{displayName} Super Admin',
    permissions: ['all', 'system_config', 'user_management', 'security', 'database_access', 'api_keys', 'server_management', 'audit_logs', 'compliance', 'emergency_access']
  },
  
  // Management roles
  logistics_manager: {
    email: 'logistics.manager@{domain}',
    password: 'TestLogistics123!',
    role: 'logistics_manager',
    name: '{displayName} Logistics Manager',
    permissions: ['logistics', 'routes', 'analytics', 'team_management', 'route_optimization', 'delivery_scheduling', 'capacity_planning', 'vendor_management', 'supply_chain']
  },
  operations_manager: {
    email: 'operations.manager@{domain}',
    password: 'TestOperations123!',
    role: 'operations_manager',
    name: '{displayName} Operations Manager',
    permissions: ['operations', 'analytics', 'team_management', 'reports', 'process_improvement', 'quality_control', 'performance_monitoring', 'resource_planning']
  },
  warehouse_manager: {
    email: 'warehouse.manager@{domain}',
    password: 'TestWarehouse123!',
    role: 'warehouse_manager',
    name: '{displayName} Warehouse Manager',
    permissions: ['warehouse', 'inventory', 'packages', 'staff', 'receiving', 'shipping', 'storage_optimization', 'equipment_management', 'safety_protocols']
  },
  fleet_manager: {
    email: 'fleet.manager@{domain}',
    password: 'TestFleet123!',
    role: 'fleet_manager',
    name: '{displayName} Fleet Manager',
    permissions: ['fleet', 'vehicles', 'maintenance', 'drivers', 'fuel_management', 'route_optimization', 'vehicle_tracking', 'compliance', 'insurance']
  },
  analytics_manager: {
    email: 'analytics.manager@{domain}',
    password: 'TestAnalytics123!',
    role: 'analytics_manager',
    name: '{displayName} Analytics Manager',
    permissions: ['analytics', 'reports', 'data_export', 'insights', 'business_intelligence', 'predictive_analytics', 'performance_metrics', 'dashboard_creation', 'data_visualization']
  },
  customer_service_manager: {
    email: 'cs.manager@{domain}',
    password: 'TestCSManager123!',
    role: 'customer_service_manager',
    name: '{displayName} Customer Service Manager',
    permissions: ['customer_support', 'team_management', 'escalations', 'performance_metrics', 'training', 'quality_assurance', 'customer_satisfaction']
  },
  quality_manager: {
    email: 'quality.manager@{domain}',
    password: 'TestQualityMgr123!',
    role: 'quality_manager',
    name: '{displayName} Quality Manager',
    permissions: ['quality', 'audits', 'compliance', 'team_management', 'quality_strategy', 'continuous_improvement', 'certification_management']
  },
  hr_manager: {
    email: 'hr.manager@{domain}',
    password: 'TestHRManager123!',
    role: 'hr_manager',
    name: '{displayName} HR Manager',
    permissions: ['human_resources', 'employee_management', 'recruitment', 'performance_reviews', 'benefits', 'payroll', 'compliance', 'training_oversight']
  },
  security_manager: {
    email: 'security.manager@{domain}',
    password: 'TestSecurityMgr123!',
    role: 'security_manager',
    name: '{displayName} Security Manager',
    permissions: ['security', 'access_control', 'monitoring', 'incidents', 'security_strategy', 'team_management', 'risk_assessment', 'policy_development']
  },
  finance_manager: {
    email: 'finance.manager@{domain}',
    password: 'TestFinanceManager123!',
    role: 'finance_manager',
    name: '{displayName} Finance Manager',
    permissions: ['finance', 'budgeting', 'cost_analysis', 'financial_reporting', 'revenue_tracking', 'expense_management', 'forecasting', 'audit_support']
  },
  it_manager: {
    email: 'it.manager@{domain}',
    password: 'TestITManager123!',
    role: 'it_manager',
    name: '{displayName} IT Manager',
    permissions: ['it_systems', 'infrastructure', 'security', 'team_management', 'project_management', 'vendor_relations', 'budget_planning', 'strategic_planning']
  },
  inventory_manager: {
    email: 'inventory.manager@{domain}',
    password: 'TestInventory123!',
    role: 'inventory_manager',
    name: '{displayName} Inventory Manager',
    permissions: ['inventory', 'stock_management', 'procurement', 'vendor_relations', 'cost_optimization', 'demand_forecasting', 'supply_planning']
  },
  
  // Supervisor roles
  route_supervisor: {
    email: 'route.supervisor@{domain}',
    password: 'TestRouteSup123!',
    role: 'route_supervisor',
    name: '{displayName} Route Supervisor',
    permissions: ['routes', 'drivers', 'analytics', 'optimization', 'route_planning', 'driver_scheduling', 'performance_tracking', 'territory_management']
  },
  warehouse_supervisor: {
    email: 'warehouse.supervisor@{domain}',
    password: 'TestWarehouseSup123!',
    role: 'warehouse_supervisor',
    name: '{displayName} Warehouse Supervisor',
    permissions: ['warehouse', 'inventory', 'packages', 'staff_scheduling', 'quality_control', 'safety_compliance', 'equipment_maintenance']
  },
  fleet_supervisor: {
    email: 'fleet.supervisor@{domain}',
    password: 'TestFleetSup123!',
    role: 'fleet_supervisor',
    name: '{displayName} Fleet Supervisor',
    permissions: ['fleet', 'vehicles', 'maintenance_scheduling', 'driver_assignments', 'vehicle_inspections', 'safety_compliance']
  },
  maintenance_supervisor: {
    email: 'maintenance.supervisor@{domain}',
    password: 'TestMaintenance123!',
    role: 'maintenance_supervisor',
    name: '{displayName} Maintenance Supervisor',
    permissions: ['maintenance', 'vehicles', 'repairs', 'scheduling', 'preventive_maintenance', 'work_orders', 'parts_management', 'contractor_oversight']
  },
  
  // Specialist roles
  data_scientist: {
    email: 'data.scientist@{domain}',
    password: 'TestDataScientist123!',
    role: 'data_scientist',
    name: '{displayName} Data Scientist',
    permissions: ['analytics', 'machine_learning', 'predictive_modeling', 'data_mining', 'statistical_analysis', 'algorithm_development', 'research']
  },
  business_analyst: {
    email: 'business.analyst@{domain}',
    password: 'TestBusinessAnalyst123!',
    role: 'business_analyst',
    name: '{displayName} Business Analyst',
    permissions: ['analytics', 'business_requirements', 'process_analysis', 'reporting', 'stakeholder_management', 'project_coordination']
  },
  hr_specialist: {
    email: 'hr.specialist@{domain}',
    password: 'TestHRSpecialist123!',
    role: 'hr_specialist',
    name: '{displayName} HR Specialist',
    permissions: ['human_resources', 'employee_records', 'benefits_administration', 'recruitment_support', 'onboarding', 'documentation']
  },
  customer_service_rep: {
    email: 'cs.rep@{domain}',
    password: 'TestCSRep123!',
    role: 'customer_service_rep',
    name: '{displayName} Customer Service Representative',
    permissions: ['customer_support', 'tracking', 'basic_complaints', 'order_status', 'delivery_updates']
  },
  it_support: {
    email: 'it.support@{domain}',
    password: 'TestITSupport123!',
    role: 'it_support',
    name: '{displayName} IT Support Specialist',
    permissions: ['it_support', 'troubleshooting', 'user_assistance', 'hardware_maintenance', 'software_installation', 'network_support']
  },
  developer: {
    email: 'developer@{domain}',
    password: 'TestDeveloper123!',
    role: 'developer',
    name: '{displayName} Software Developer',
    permissions: ['development', 'code_deployment', 'testing', 'debugging', 'api_access', 'database_access', 'version_control', 'documentation']
  },
  accountant: {
    email: 'accountant@{domain}',
    password: 'TestAccountant123!',
    role: 'accountant',
    name: '{displayName} Accountant',
    permissions: ['finance', 'bookkeeping', 'invoice_processing', 'expense_tracking', 'tax_preparation', 'financial_records', 'reconciliation']
  },
  mechanic: {
    email: 'mechanic@{domain}',
    password: 'TestMechanic123!',
    role: 'mechanic',
    name: '{displayName} Fleet Mechanic',
    permissions: ['vehicle_maintenance', 'repairs', 'inspections', 'parts_inventory', 'diagnostic_tools', 'safety_checks']
  },
  
  // Worker roles
  warehouse_worker: {
    email: 'warehouse.worker@{domain}',
    password: 'TestWarehouseWorker123!',
    role: 'warehouse_worker',
    name: '{displayName} Warehouse Worker',
    permissions: ['package_handling', 'inventory_scanning', 'loading_unloading', 'equipment_operation']
  },
  senior_driver: {
    email: 'senior.driver@{domain}',
    password: 'TestSeniorDriver123!',
    role: 'senior_driver',
    name: '{displayName} Senior Driver',
    permissions: ['packages', 'routes', 'deliveries', 'driver_training', 'route_optimization', 'mentoring', 'special_deliveries', 'customer_relations']
  },
  driver_trainer: {
    email: 'driver.trainer@{domain}',
    password: 'TestDriverTrainer123!',
    role: 'driver_trainer',
    name: '{displayName} Driver Trainer',
    permissions: ['driver_training', 'certification', 'safety_training', 'performance_evaluation', 'curriculum_development', 'training_records']
  },
  training_coordinator: {
    email: 'training@{domain}',
    password: 'TestTraining123!',
    role: 'training_coordinator',
    name: '{displayName} Training Coordinator',
    permissions: ['training', 'staff', 'certification', 'development', 'curriculum_design', 'training_materials', 'skills_assessment', 'compliance_training']
  },
  
  // Officer roles
  security_officer: {
    email: 'security@{domain}',
    password: 'TestSecurity123!',
    role: 'security_officer',
    name: '{displayName} Security Officer',
    permissions: ['security', 'access_control', 'monitoring', 'incidents', 'surveillance', 'emergency_response', 'threat_assessment', 'compliance']
  },
  compliance_officer: {
    email: 'compliance@{domain}',
    password: 'TestCompliance123!',
    role: 'compliance_officer',
    name: '{displayName} Compliance Officer',
    permissions: ['compliance', 'audits', 'regulations', 'documentation', 'policy_enforcement', 'risk_management', 'regulatory_reporting', 'training_compliance']
  },
  
  // General roles
  quality_assurance: {
    email: 'qa@{domain}',
    password: 'TestQuality123!',
    role: 'quality_assurance',
    name: '{displayName} Quality Assurance',
    permissions: ['quality', 'audits', 'compliance', 'testing', 'process_improvement', 'standards_enforcement', 'documentation', 'training']
  },
  customer_service: {
    email: 'customer.service@{domain}',
    password: 'TestCustomerService123!',
    role: 'customer_service',
    name: '{displayName} Customer Service',
    permissions: ['customer_support', 'tracking', 'complaints', 'communication', 'refunds', 'escalations', 'chat_support', 'phone_support', 'email_support']
  },
  admin: {
    email: 'admin@{domain}',
    password: 'TestAdmin123!',
    role: 'admin',
    name: '{displayName} Admin',
    permissions: ['admin', 'user_management', 'system_config', 'reports', 'permissions_management', 'audit_logs', 'system_monitoring']
  },
  driver: {
    email: 'driver@{domain}',
    password: 'TestDriver123!',
    role: 'driver',
    name: '{displayName} Driver',
    permissions: ['packages', 'routes', 'deliveries', 'gps_tracking', 'delivery_confirmation', 'customer_communication', 'vehicle_inspection']
  },
  dispatcher: {
    email: 'dispatcher@{domain}',
    password: 'TestDispatcher123!',
    role: 'dispatcher',
    name: '{displayName} Dispatcher',
    permissions: ['packages', 'routes', 'analytics']
  },
  supervisor: {
    email: 'supervisor@{domain}',
    password: 'TestSupervisor123!',
    role: 'supervisor',
    name: '{displayName} Supervisor',
    permissions: ['packages', 'routes', 'analytics', 'users']
  }
};

function generateRoleStructure(businessType) {
  const roles = {};
  let employeeIdCounter = 1;
  
  Object.keys(roleTemplates).forEach(roleKey => {
    const template = roleTemplates[roleKey];
    const employeeId = `${businessType.name.toUpperCase()}${String(employeeIdCounter).padStart(3, '0')}`;
    
    roles[roleKey] = {
      employeeId: employeeId,
      email: template.email.replace('{domain}', businessType.domain),
      password: template.password,
      role: template.role,
      name: template.name.replace('{displayName}', businessType.displayName),
      server: businessType.name,
      permissions: template.permissions
    };
    
    employeeIdCounter++;
  });
  
  return roles;
}

// Generate comprehensive role structures for all business types
businessTypes.forEach(businessType => {
  const roles = generateRoleStructure(businessType);
  console.log(`\n"${businessType.name}_roles": ${JSON.stringify(roles, null, 2)},`);
});
