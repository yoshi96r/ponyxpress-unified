import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from '@expo/vector-icons';
import {
  Mail,
  Lock,
  Truck,
  Server,
  ChevronDown,
  Zap,
} from "lucide-react-native";
import { useAuth } from "@/providers/AuthProvider";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { multiServerApiService } from "@/services/MultiServerApiService";
import { SERVER_CONFIGS, ServerConfig, getApiBaseUrl } from "@/config/servers";
import SimulatorModeService from "@/services/SimulatorModeService";
import { useTheme, useThemedStyles } from "@/providers/ThemeProvider";

export default function LoginScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [primaryField, setPrimaryField] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showServerSelector, setShowServerSelector] = useState(false);
  const [selectedServer, setSelectedServer] = useState<string>("usps");
  const [serverConfig, setServerConfig] = useState<ServerConfig>(
    SERVER_CONFIGS.usps,
  );
  const { setUser } = useAuth();

  useEffect(() => {
    loadLastUsedServer();
  }, []);

  const loadLastUsedServer = async () => {
    try {
      const lastServer = await AsyncStorage.getItem("last_successful_server");
      if (lastServer && SERVER_CONFIGS[lastServer]) {
        setSelectedServer(lastServer);
        setServerConfig(SERVER_CONFIGS[lastServer]);
      }
    } catch (error) {
      console.error("Failed to load last used server:", error);
    }
  };

  const handleServerSelect = (serverId: string) => {
    setSelectedServer(serverId);
    setServerConfig(SERVER_CONFIGS[serverId]);
    setShowServerSelector(false);
    setPrimaryField(""); // Clear field when switching servers
  };

  const handleForgotPassword = () => {
    Alert.alert(
      "Forgot Password",
      "Please contact your system administrator or use the demo login for testing.",
      [
        {
          text: "Use Demo Login",
          onPress: () => {
            setPrimaryField('demo@ponyxpress.com');
            setPassword('demo');
            setTimeout(() => handleLogin(), 100);
          }
        },
        {
          text: "Contact Support",
          onPress: () => {
            Alert.alert(
              "Support Contact",
              "For password reset assistance:\n\n• Email: support@ponyxpress.com\n• Phone: 1-800-PONY-EXP\n• Live Chat: Available 24/7"
            );
          }
        },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  const handleLogin = async () => {
    if (!primaryField || !password) {
      Alert.alert(
        "Error",
        `Please enter your ${serverConfig.loginFields.primary.label} and password`,
      );
      return;
    }

    setLoading(true);

    // 🎭 SIMULATOR MODE: Enable demo login for testing
    const simulator = SimulatorModeService.getInstance();

    // Auto-enable simulator mode for demo/test logins and all business types
    const businessDomains = ['demo', 'test', 'admin', 'ponyxpress', 'fairflow', 'fedex', 'ups', 'dhl', 'amazon', 'doordash', 'uber'];
    const isDemoLogin = businessDomains.some(domain =>
      primaryField.includes(domain) || primaryField.includes(`@${domain}.com`)
    ) || password === 'demo';

    if (isDemoLogin) {
      try {
        console.log('🎭 [DEBUG] Starting demo login process...');
        await simulator.initializeSimulator({
          SIMULATOR_MODE: true,
          autoFlow: true,  // Enable auto-flow for full app debugging
          flowSpeed: 'normal',
          enableNotifications: true,
          enableLocationSimulation: true
        });

        // Create demo user based on business type and test-credentials.json
        const getBusinessType = (email: string) => {
          if (email.includes('@fedex.com') || email.includes('fedex')) return 'fedex';
          if (email.includes('@ups.com') || email.includes('ups')) return 'ups';
          if (email.includes('@dhl.com') || email.includes('dhl')) return 'dhl';
          if (email.includes('@amazon.com') || email.includes('amazon')) return 'amazon';
          if (email.includes('@doordash.com') || email.includes('doordash')) return 'doordash';
          if (email.includes('@uber.com') || email.includes('uber')) return 'uber';
          if (email.includes('@fairflow.com') || email.includes('fairflow')) return 'fairflow';
          if (email.includes('@ponyxpress.com') || email.includes('ponyxpress')) return 'usps';
          return 'usps'; // Default to USPS
        };

        const businessType = getBusinessType(primaryField);
        const getRoleName = (email: string) => {
          // Executive roles
          if (email.includes('ceo')) return 'ceo';
          if (email.includes('cto')) return 'cto';
          if (email.includes('coo')) return 'coo';
          if (email.includes('super.admin')) return 'super_admin';

          // Management roles
          if (email.includes('logistics.manager') || (email.includes('logistics') && email.includes('manager'))) return 'logistics_manager';
          if (email.includes('operations.manager') || (email.includes('operations') && email.includes('manager'))) return 'operations_manager';
          if (email.includes('warehouse.manager')) return 'warehouse_manager';
          if (email.includes('fleet.manager')) return 'fleet_manager';
          if (email.includes('analytics.manager')) return 'analytics_manager';
          if (email.includes('cs.manager') || email.includes('customer.service') && email.includes('manager')) return 'customer_service_manager';
          if (email.includes('quality.manager')) return 'quality_manager';
          if (email.includes('hr.manager')) return 'hr_manager';
          if (email.includes('security.manager')) return 'security_manager';
          if (email.includes('finance.manager')) return 'finance_manager';
          if (email.includes('it.manager')) return 'it_manager';
          if (email.includes('inventory.manager')) return 'inventory_manager';

          // Supervisor roles
          if (email.includes('route.supervisor')) return 'route_supervisor';
          if (email.includes('warehouse.supervisor')) return 'warehouse_supervisor';
          if (email.includes('fleet.supervisor')) return 'fleet_supervisor';
          if (email.includes('maintenance') && email.includes('supervisor')) return 'maintenance_supervisor';

          // Specialist roles
          if (email.includes('data.scientist')) return 'data_scientist';
          if (email.includes('business.analyst')) return 'business_analyst';
          if (email.includes('hr.specialist')) return 'hr_specialist';
          if (email.includes('cs.rep')) return 'customer_service_rep';
          if (email.includes('it.support')) return 'it_support';
          if (email.includes('developer')) return 'developer';
          if (email.includes('accountant')) return 'accountant';
          if (email.includes('mechanic')) return 'mechanic';

          // Worker roles
          if (email.includes('warehouse.worker')) return 'warehouse_worker';
          if (email.includes('senior.driver')) return 'senior_driver';
          if (email.includes('driver.trainer')) return 'driver_trainer';
          if (email.includes('training') && !email.includes('driver')) return 'training_coordinator';

          // Officer roles
          if (email.includes('security') && !email.includes('manager')) return 'security_officer';
          if (email.includes('compliance')) return 'compliance_officer';

          // General roles (fallback patterns)
          if (email.includes('qa') || (email.includes('quality') && !email.includes('manager'))) return 'quality_assurance';
          if (email.includes('customer') && !email.includes('manager') && !email.includes('rep')) return 'customer_service';
          if (email.includes('admin')) return 'admin';
          if (email.includes('driver')) return 'driver';
          if (email.includes('dispatcher')) return 'dispatcher';
          if (email.includes('supervisor')) return 'supervisor';
          if (email.includes('warehouse') && !email.includes('manager') && !email.includes('supervisor') && !email.includes('worker')) return 'warehouse_manager';
          if (email.includes('fleet') && !email.includes('manager') && !email.includes('supervisor')) return 'fleet_manager';
          if (email.includes('operations') && !email.includes('manager')) return 'operations_manager';
          if (email.includes('logistics') && !email.includes('manager')) return 'logistics_manager';
          if (email.includes('analytics') && !email.includes('manager')) return 'analytics_manager';
          if (email.includes('maintenance') && !email.includes('supervisor')) return 'maintenance_supervisor';
          if (email.includes('support')) return 'support';

          return 'driver'; // Default role
        };

        const role = getRoleName(primaryField);
        const getPermissions = (role: string) => {
          switch (role) {
            // Executive roles
            case 'ceo':
              return ["all", "executive_dashboard", "financial_reports", "strategic_planning", "board_reports", "company_metrics", "investor_relations"];
            case 'cto':
              return ["all", "technology_strategy", "system_architecture", "development_teams", "infrastructure", "security_oversight", "innovation_labs"];
            case 'coo':
              return ["all", "operations_oversight", "process_optimization", "performance_metrics", "operational_strategy", "resource_allocation"];
            case 'super_admin':
              return ["all", "system_config", "user_management", "security", "database_access", "api_keys", "server_management", "audit_logs", "compliance", "emergency_access"];
            case 'admin':
              return ["admin", "user_management", "system_config", "reports", "permissions_management", "audit_logs", "system_monitoring"];

            // Management roles
            case 'operations_manager':
              return ["operations", "analytics", "team_management", "reports", "process_improvement", "quality_control", "performance_monitoring", "resource_planning"];
            case 'logistics_manager':
              return ["logistics", "routes", "analytics", "team_management", "route_optimization", "delivery_scheduling", "capacity_planning", "vendor_management", "supply_chain"];
            case 'warehouse_manager':
              return ["warehouse", "inventory", "packages", "staff", "receiving", "shipping", "storage_optimization", "equipment_management", "safety_protocols"];
            case 'fleet_manager':
              return ["fleet", "vehicles", "maintenance", "drivers", "fuel_management", "route_optimization", "vehicle_tracking", "compliance", "insurance"];
            case 'analytics_manager':
              return ["analytics", "reports", "data_export", "insights", "business_intelligence", "predictive_analytics", "performance_metrics", "dashboard_creation", "data_visualization"];
            case 'customer_service_manager':
              return ["customer_support", "team_management", "escalations", "performance_metrics", "training", "quality_assurance", "customer_satisfaction"];
            case 'quality_manager':
              return ["quality", "audits", "compliance", "team_management", "quality_strategy", "continuous_improvement", "certification_management"];
            case 'hr_manager':
              return ["human_resources", "employee_management", "recruitment", "performance_reviews", "benefits", "payroll", "compliance", "training_oversight"];
            case 'security_manager':
              return ["security", "access_control", "monitoring", "incidents", "security_strategy", "team_management", "risk_assessment", "policy_development"];
            case 'finance_manager':
              return ["finance", "budgeting", "cost_analysis", "financial_reporting", "revenue_tracking", "expense_management", "forecasting", "audit_support"];
            case 'it_manager':
              return ["it_systems", "infrastructure", "security", "team_management", "project_management", "vendor_relations", "budget_planning", "strategic_planning"];
            case 'inventory_manager':
              return ["inventory", "stock_management", "procurement", "vendor_relations", "cost_optimization", "demand_forecasting", "supply_planning"];

            // Supervisor roles
            case 'route_supervisor':
              return ["routes", "drivers", "analytics", "optimization", "route_planning", "driver_scheduling", "performance_tracking", "territory_management"];
            case 'warehouse_supervisor':
              return ["warehouse", "inventory", "packages", "staff_scheduling", "quality_control", "safety_compliance", "equipment_maintenance"];
            case 'fleet_supervisor':
              return ["fleet", "vehicles", "maintenance_scheduling", "driver_assignments", "vehicle_inspections", "safety_compliance"];
            case 'maintenance_supervisor':
              return ["maintenance", "vehicles", "repairs", "scheduling", "preventive_maintenance", "work_orders", "parts_management", "contractor_oversight"];
            case 'supervisor':
              return ["packages", "routes", "analytics", "users"];

            // Specialist roles
            case 'data_scientist':
              return ["analytics", "machine_learning", "predictive_modeling", "data_mining", "statistical_analysis", "algorithm_development", "research"];
            case 'business_analyst':
              return ["analytics", "business_requirements", "process_analysis", "reporting", "stakeholder_management", "project_coordination"];
            case 'hr_specialist':
              return ["human_resources", "employee_records", "benefits_administration", "recruitment_support", "onboarding", "documentation"];
            case 'customer_service_rep':
              return ["customer_support", "tracking", "basic_complaints", "order_status", "delivery_updates"];
            case 'it_support':
              return ["it_support", "troubleshooting", "user_assistance", "hardware_maintenance", "software_installation", "network_support"];
            case 'developer':
              return ["development", "code_deployment", "testing", "debugging", "api_access", "database_access", "version_control", "documentation"];
            case 'accountant':
              return ["finance", "bookkeeping", "invoice_processing", "expense_tracking", "tax_preparation", "financial_records", "reconciliation"];
            case 'mechanic':
              return ["vehicle_maintenance", "repairs", "inspections", "parts_inventory", "diagnostic_tools", "safety_checks"];

            // Worker roles
            case 'warehouse_worker':
              return ["package_handling", "inventory_scanning", "loading_unloading", "equipment_operation"];
            case 'senior_driver':
              return ["packages", "routes", "deliveries", "driver_training", "route_optimization", "mentoring", "special_deliveries", "customer_relations"];
            case 'driver_trainer':
              return ["driver_training", "certification", "safety_training", "performance_evaluation", "curriculum_development", "training_records"];
            case 'training_coordinator':
              return ["training", "staff", "certification", "development", "curriculum_design", "training_materials", "skills_assessment", "compliance_training"];

            // Officer roles
            case 'security_officer':
              return ["security", "access_control", "monitoring", "incidents", "surveillance", "emergency_response", "threat_assessment", "compliance"];
            case 'compliance_officer':
              return ["compliance", "audits", "regulations", "documentation", "policy_enforcement", "risk_management", "regulatory_reporting", "training_compliance"];

            // General roles
            case 'quality_assurance':
              return ["quality", "audits", "compliance", "testing", "process_improvement", "standards_enforcement", "documentation", "training"];
            case 'customer_service':
              return ["customer_support", "tracking", "complaints", "communication", "refunds", "escalations", "chat_support", "phone_support", "email_support"];
            case 'dispatcher':
              return ["packages", "routes", "analytics"];
            case 'support':
              return ["customer_support", "tracking", "complaints", "communication"];
            case 'driver':
              return ["packages", "routes", "deliveries", "gps_tracking", "delivery_confirmation", "customer_communication", "vehicle_inspection"];
            default:
              return ["packages", "routes", "deliveries"];
          }
        };

        const demoUser = {
          id: `demo-${businessType}-${role}-001`,
          name: `${businessType.toUpperCase()} ${role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}`,
          email: primaryField,
          role: role,
          permissions: getPermissions(role),
          server: selectedServer,
          businessType: businessType,
        };

        // Save demo user data
        await AsyncStorage.setItem("auth_token", "demo-token-123");
        await AsyncStorage.setItem("user_data", JSON.stringify(demoUser));
        await AsyncStorage.setItem("currentUser", JSON.stringify(demoUser)); // For PermissionService compatibility

        setUser(demoUser);
        setLoading(false);
        console.log("✅ Demo login successful:", demoUser.name);

        // Start auto-flow after login
        console.log('🎮 [DEBUG] Starting automatic app flow demonstration...');
        setTimeout(() => {
          simulator.startAutoFlow('complete_delivery_flow');
        }, 2000);

        router.replace("/dashboard");
        return;
      } catch (error) {
        console.error("Demo login failed:", error);
        // Fall through to regular login
      }
    }
    try {
      // Prepare credentials based on server type
      const credentials = {
        [serverConfig.loginFields.primary.key]: primaryField,
        password,
      };

      // Attempt login using multi-server API service
      const result = await multiServerApiService.login(credentials);

      if (result.success && result.user && result.token) {
        // Store user data and server info
        await AsyncStorage.setItem("auth_token", result.token);
        await AsyncStorage.setItem("user_data", JSON.stringify(result.user));
        await AsyncStorage.setItem("currentUser", JSON.stringify(result.user)); // For PermissionService compatibility
        await AsyncStorage.setItem(
          "current_server",
          result.serverId || selectedServer,
        );

        setUser({
          ...result.user,
          serverInfo: {
            id: result.serverId || selectedServer,
            name: SERVER_CONFIGS[result.serverId || selectedServer].displayName,
          },
        });

        router.replace("/dashboard");
      } else {
        Alert.alert(
          "Login Failed",
          result.error || "Invalid credentials. Please try again.",
        );
      }
    } catch (error: any) {
      console.error("Login error:", error);
      Alert.alert(
        "Login Failed",
        error.message ||
          "Network error. Please check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };



  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Back Button */}
          <View style={styles.backButtonContainer}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#666" />
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          </View>

          {/* Server Selector */}
          <View style={styles.serverSelector}>
            <TouchableOpacity
              style={[
                styles.serverButton,
                { backgroundColor: serverConfig.color },
              ]}
              onPress={() => setShowServerSelector(!showServerSelector)}
            >
              <Text style={styles.serverIcon}>{serverConfig.logo}</Text>
              <View style={styles.serverInfo}>
                <Text style={styles.serverName}>
                  {serverConfig.displayName}
                </Text>
                <Text style={styles.serverDescription}>
                  {serverConfig.description}
                </Text>
              </View>
              <ChevronDown size={20} color="#fff" />
            </TouchableOpacity>

            {showServerSelector && (
              <View style={styles.serverDropdown}>
                {Object.entries(SERVER_CONFIGS).map(([id, config]) => (
                  <TouchableOpacity
                    key={id}
                    style={[
                      styles.serverOption,
                      selectedServer === id && styles.serverOptionSelected,
                    ]}
                    onPress={() => handleServerSelect(id)}
                  >
                    <Text style={styles.serverOptionIcon}>{config.logo}</Text>
                    <View style={styles.serverOptionInfo}>
                      <Text style={styles.serverOptionName}>
                        {config.displayName}
                      </Text>
                      <Text style={styles.serverOptionDescription}>
                        {config.description}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.logoContainer}>
            <View
              style={[
                styles.logoCircle,
                { backgroundColor: serverConfig.color },
              ]}
            >
              <Text style={styles.logoEmoji}>{serverConfig.logo}</Text>
            </View>
            <Text style={[styles.title, { color: serverConfig.color }]}>
              {serverConfig.displayName}
            </Text>
            <Text style={styles.subtitle}>{serverConfig.description}</Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              {serverConfig.loginFields.primary.type === "email" ? (
                <Mail size={20} color="#666" style={styles.inputIcon} />
              ) : (
                <Server size={20} color="#666" style={styles.inputIcon} />
              )}
              <TextInput
                style={styles.input}
                placeholder={serverConfig.loginFields.primary.placeholder}
                value={primaryField}
                onChangeText={setPrimaryField}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType={
                  serverConfig.loginFields.primary.type === "email"
                    ? "email-address"
                    : "default"
                }
                testID="primary-field-input"
              />
            </View>

            <View style={styles.inputContainer}>
              <Lock size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={serverConfig.loginFields.secondary.placeholder}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                testID="password-input"
              />
            </View>

            <TouchableOpacity
              style={[
                styles.loginButton,
                { backgroundColor: serverConfig.color },
                loading && styles.loginButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={loading}
              testID="login-button"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.loginButtonText}>
                  Sign In to {serverConfig.displayName}
                </Text>
              )}
            </TouchableOpacity>

            {/* Demo Login Button */}
            <TouchableOpacity
              style={styles.demoButton}
              onPress={() => {
                setPrimaryField('demo@ponyxpress.com');
                setPassword('demo');
                setTimeout(() => handleLogin(), 100);
              }}
              testID="demo-login-button"
            >
              <Text style={styles.demoButtonText}>
                🎭 Quick Demo Login (Simulator Mode)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.forgotPassword}
              onPress={handleForgotPassword}
            >
              <Text
                style={[
                  styles.forgotPasswordText,
                  { color: serverConfig.color },
                ]}
              >
                Forgot Password?
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {selectedServer === "usps" ? "USPS" : "FairFlow"} © 2025
            </Text>
            <Text style={styles.versionText}>Unified Platform v2.0.0</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  backButtonContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  backButtonText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 8,
    fontWeight: '500',
  },
  serverSelector: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
  },
  serverButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serverIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  serverInfo: {
    flex: 1,
  },
  serverName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  serverDescription: {
    fontSize: 12,
    color: "#fff",
    opacity: 0.9,
  },
  serverDropdown: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  serverOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  serverOptionSelected: {
    backgroundColor: "#f8f9fa",
  },
  serverOptionIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  serverOptionInfo: {
    flex: 1,
  },
  serverOptionName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  serverOptionDescription: {
    fontSize: 12,
    color: "#666",
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  logoEmoji: {
    fontSize: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  formContainer: {
    paddingHorizontal: 30,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 56,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  loginButton: {
    borderRadius: 12,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  forgotPassword: {
    alignItems: "center",
    marginTop: 20,
  },
  forgotPasswordText: {
    fontSize: 14,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  footerText: {
    color: "#999",
    fontSize: 12,
    marginBottom: 4,
  },
  versionText: {
    color: "#999",
    fontSize: 10,
  },
  demoButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
    borderWidth: 2,
    borderColor: '#FF8A5B',
  },
  demoButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
