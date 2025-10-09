// Simple test mock for AI Autonomous Decision Service

class SimpleMockAIAutonomousDecisionService {
  constructor() {
    this.cache = new Map();
  }

  async makeDecision(decisionType, context) {
    // Handle error cases first
    if (decisionType === 'invalid_decision_type') {
      throw new Error('Decision engine not found: invalid_decision_type');
    }

    if (context === null) {
      throw new Error('Context cannot be null');
    }

    // Check if analyzeDecisionContext method is mocked to throw (for service failure tests)
    try {
      await this.analyzeDecisionContext(decisionType, context);
    } catch (error) {
      // If the method throws, propagate the error (for service failure tests)
      throw error;
    }

    // Check cache for similar decisions (simple caching simulation)
    const cacheKey = `${decisionType}_${JSON.stringify(context)}`;
    if (this.cache.has(cacheKey)) {
      // Simulate faster response for cached decisions (no delay)
      const cachedDecision = this.cache.get(cacheKey);
      return { ...cachedDecision, timestamp: Date.now() };
    }

    // Simulate processing delay for non-cached decisions
    await new Promise(resolve => setTimeout(resolve, 1));

    // Check if approval is required based on various factors
    let requiresApproval = false;

    // Financial constraints
    if (context?.estimatedCost && context?.budgetLimit && context.estimatedCost > context.budgetLimit) {
      requiresApproval = true;
    }

    // Large price changes (>20% adjustment)
    if (decisionType === 'pricing_adjustment') {
      let priceChangePercentage = 0;
      if (context?.priceChangePercentage) {
        priceChangePercentage = Math.abs(context.priceChangePercentage);
      } else if (context?.currentPrice && context?.suggestedPrice) {
        priceChangePercentage = Math.abs((context.suggestedPrice - context.currentPrice) / context.currentPrice * 100);
      }
      if (priceChangePercentage > 20) {
        requiresApproval = true;
      }
    }

    // Complex customer service issues
    if (decisionType === 'customer_service' && (context?.ticket?.complexity === 'complex' || context?.ticket?.complexity === 'high')) {
      requiresApproval = true;
    }

    // High financial impact decisions
    if (context?.financialImpact && context.financialImpact > 10000) {
      requiresApproval = true;
    }

    // Create decision structure based on decision type
    const selected = this.createSelectedDecision(decisionType, context);

    // Adjust confidence for incomplete context
    let confidence = selected.confidence || 0.8;
    if (context && Object.keys(context).length < 2) {
      confidence = 0.6; // Lower confidence for incomplete data
    }

    const decision = {
      id: 'test-decision-123',
      type: decisionType,
      context: context,
      analysis: {
        contextAnalysis: 'Mock analysis completed',
        ruleResults: ['financial_constraints_checked'],
        constraints: { validated: true },
        contextFactors: {
          dataCompleteness: context ? Object.keys(context).length : 0,
          riskLevel: 'medium'
        }
      },
      options: [
        { id: 'option_1', confidence: 0.85, score: 85 }
      ],
      selected: selected,
      confidence: confidence,
      requiresApproval: requiresApproval,
      timestamp: Date.now(),
      engine: 'mock_engine',
      autonomyLevel: this.getAutonomyLevel(decisionType),
      status: requiresApproval ? 'pending_approval' : 'executed',
      modelInfo: {
        version: '1.0.0',
        lastTrained: '2024-01-01',
        accuracy: 0.95
      }
    };

    // Cache the decision for future similar requests
    this.cache.set(cacheKey, decision);

    return decision;
  }

  // Create decision structure based on decision type
  createSelectedDecision(decisionType, context) {
    const baseDecision = {
      confidence: 0.8,
      reasoning: `Mock decision for ${decisionType}`,
      timestamp: new Date().toISOString()
    };

    switch (decisionType) {
      case 'route_optimization':
        return {
          ...baseDecision,
          action: 'optimize_routes',
          routeOptimization: {
            newRoutes: ['route_1', 'route_2'],
            estimatedSavings: 15.5
          },
          priorityHandling: {
            urgentDeliveries: 3,
            priorityAdjustments: ['move_urgent_first']
          }
        };

      case 'pricing_adjustment':
        return {
          ...baseDecision,
          action: 'adjust_pricing',
          priceAdjustment: {
            serviceType: context?.serviceType || 'standard',
            newPrice: 12.50,
            adjustmentPercentage: 15
          },
          newPrice: 12.50,
          competitiveAnalysis: {
            marketPosition: 'competitive',
            competitorPrices: [11.00, 13.00, 12.25]
          },
          marketPositioning: 'aggressive'
        };

      case 'capacity_management':
        return {
          ...baseDecision,
          action: 'reallocate_resources',
          resourceAllocation: {
            vehicles: { allocated: 15, available: 20 },
            drivers: { allocated: 12, available: 18 },
            warehouses: { utilized: 85 }
          },
          optimizationActions: [
            'redistribute_vehicles',
            'balance_driver_workload',
            'optimize_warehouse_usage'
          ],
          emergencyActions: [
            'activate_backup_vehicles',
            'call_additional_drivers'
          ],
          priorityAdjustments: [
            'prioritize_urgent_deliveries',
            'defer_non_critical_tasks'
          ]
        };

      case 'fraud_prevention':
        const riskScore = context?.user?.riskScore || context?.transaction?.riskScore || 0.3;

        // Determine action based on risk score
        let action;
        if (riskScore > 0.9) {
          action = 'block';
        } else if (riskScore >= 0.6) {  // Changed to >= to include 0.6
          action = 'verify';
        } else {
          action = 'allow';
        }

        return {
          ...baseDecision,
          action: action,
          riskAssessment: {
            riskScore: riskScore,
            riskLevel: riskScore > 0.8 ? 'high' : riskScore > 0.5 ? 'medium' : 'low',
            factors: ['transaction_amount', 'user_behavior', 'device_fingerprint']
          },
          verificationMethod: action === 'verify' ? 'sms_code' : undefined
        };

      case 'customer_service':
        const complexity = context?.ticket?.complexity || context?.issue?.complexity || 'low';
        const autoResolveAction = (complexity === 'complex' || complexity === 'high') ? 'escalate_to_human' : 'auto_resolve';

        return {
          ...baseDecision,
          action: autoResolveAction,
          responseTemplate: 'Thank you for contacting us. We will resolve your issue.',
          escalationReason: (complexity === 'complex' || complexity === 'high') ? 'Complex issue requires human intervention' : undefined
        };

      case 'emergency_response':
        const severity = context?.emergency?.severity || 'medium';
        return {
          ...baseDecision,
          action: 'activate_emergency_response',
          responseActions: [
            'notify_emergency_team',
            'reroute_affected_deliveries',
            'activate_backup_systems'
          ],
          resourceDeployment: {
            emergencyVehicles: 2,
            additionalStaff: 5
          },
          customerNotifications: ['sms', 'email', 'app_notification'],
          immediateActions: severity === 'critical' ? [
            'emergency_protocol_alpha',
            'contact_authorities'
          ] : ['standard_response']
        };

      default:
        return {
          ...baseDecision,
          action: 'default_action'
        };
    }
  }

  // Get autonomy level based on decision type
  getAutonomyLevel(decisionType) {
    const autonomyLevels = {
      'route_optimization': 'high',
      'pricing_adjustment': 'medium',
      'capacity_management': 'high',
      'fraud_prevention': 'high',
      'customer_service': 'medium',
      'emergency_response': 'high'
    };
    return autonomyLevels[decisionType] || 'medium';
  }

  // Other required methods for compatibility
  async initialize() {
    return Promise.resolve();
  }

  async analyzeDecisionContext(decisionType, context) {
    return { contextAnalysis: 'Mock analysis' };
  }

  async applyBusinessRules(decisionType, analysisResult) {
    return ['rule1', 'rule2'];
  }

  async executeDecision(decision) {
    return { executed: true, result: 'success' };
  }

  async storeDecision(decision) {
    // Mock storage
    return Promise.resolve();
  }

  async trackDecisionOutcome(decisionId, outcome) {
    return Promise.resolve();
  }

  async getDecisionHistory(filters = {}) {
    return [];
  }

  async updateLearningModel(decisionType, outcome) {
    return Promise.resolve();
  }
}

const mockService = new SimpleMockAIAutonomousDecisionService();

module.exports = mockService;
