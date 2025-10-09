// Simple test mock for AI Autonomous Decision Service
console.log('Loading simple mock...');

class SimpleMockAIAutonomousDecisionService {
  constructor() {
    console.log('Constructor called');
    this.cache = new Map();
    console.log('Constructor completed');
  }

  async makeDecision(decisionType, context) {
    console.log('makeDecision called with:', decisionType);

    // Check if approval is required based on financial constraints
    let requiresApproval = false;
    if (context?.estimatedCost && context?.budgetLimit && context.estimatedCost > context.budgetLimit) {
      requiresApproval = true;
      console.log('Approval required: cost exceeds budget', {
        estimatedCost: context.estimatedCost,
        budgetLimit: context.budgetLimit
      });
    }

    const decision = {
      id: 'test-decision-123',
      type: decisionType,
      context: context,
      analysis: {
        contextAnalysis: 'Mock analysis completed',
        ruleResults: ['financial_constraints_checked']
      },
      options: [
        { id: 'option_1', confidence: 0.85, score: 85 }
      ],
      selected: {
        action: 'test_action',
        confidence: 0.8,
        reasoning: 'Test reasoning'
      },
      confidence: 0.8,
      requiresApproval: requiresApproval,
      timestamp: Date.now(),
      engine: 'mock_engine',
      autonomyLevel: 'high'
    };

    console.log('Decision created:', decision);
    return decision;
  }
}

console.log('Creating instance...');
const mockService = new SimpleMockAIAutonomousDecisionService();
console.log('Instance created');

module.exports = mockService;
console.log('Module exported');
