/**
 * Network Debugger Component
 * Helps debug network connectivity issues in React Native
 */

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { getApiBaseUrl, SERVER_CONFIGS } from '@/config/servers';

interface TestResult {
  url: string;
  success: boolean;
  error?: string;
  response?: any;
  duration?: number;
}

export default function NetworkDebugger() {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const testUrls = [
    { server: 'usps', endpoint: '/usps/health' },
    { server: 'fairflow', endpoint: '/fairflow/health' },
    { server: 'usps', endpoint: '/usps/auth/login', method: 'POST', data: { employeeId: 'ADMIN001', password: 'TestAdmin123!' } },
    { server: 'fairflow', endpoint: '/fairflow/auth/login', method: 'POST', data: { email: 'admin@fairflow.com', password: 'TestAdmin123!' } }
  ];

  const runConnectivityTests = async () => {
    setIsLoading(true);
    setTestResults([]);
    
    const results: TestResult[] = [];
    
    for (const test of testUrls) {
      const baseUrl = getApiBaseUrl(test.server);
      const url = `${baseUrl}${test.endpoint}`;
      const startTime = Date.now();
      
      try {
        console.log(`🔍 Testing: ${url}`);
        
        const response = await fetch(url, {
          method: test.method || 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          ...(test.data && { body: JSON.stringify(test.data) }),
          timeout: 10000,
        });
        
        const duration = Date.now() - startTime;
        const responseData = await response.json();
        
        results.push({
          url,
          success: response.ok,
          response: responseData,
          duration,
          error: response.ok ? undefined : `HTTP ${response.status}: ${response.statusText}`
        });
        
        console.log(`✅ Success: ${url} (${duration}ms)`);
      } catch (error: any) {
        const duration = Date.now() - startTime;
        results.push({
          url,
          success: false,
          error: error.message || 'Network request failed',
          duration
        });
        
        console.log(`❌ Failed: ${url} - ${error.message}`);
      }
    }
    
    setTestResults(results);
    setIsLoading(false);
  };

  const getServerInfo = () => {
    const info = [];
    Object.keys(SERVER_CONFIGS).forEach(serverId => {
      const baseUrl = getApiBaseUrl(serverId);
      info.push(`${SERVER_CONFIGS[serverId].displayName}: ${baseUrl}`);
    });
    return info;
  };

  const showDetailedResults = () => {
    const details = testResults.map(result => 
      `${result.success ? '✅' : '❌'} ${result.url}\n` +
      `Duration: ${result.duration}ms\n` +
      `${result.error ? `Error: ${result.error}` : `Response: ${JSON.stringify(result.response, null, 2)}`}\n`
    ).join('\n---\n');
    
    Alert.alert('Detailed Test Results', details);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔍 Network Debugger</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Server Configuration:</Text>
        {getServerInfo().map((info, index) => (
          <Text key={index} style={styles.serverInfo}>{info}</Text>
        ))}
      </View>

      <TouchableOpacity 
        style={[styles.button, isLoading && styles.buttonDisabled]} 
        onPress={runConnectivityTests}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? '🔄 Testing...' : '🧪 Run Connectivity Tests'}
        </Text>
      </TouchableOpacity>

      {testResults.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Test Results:</Text>
          <ScrollView style={styles.resultsContainer}>
            {testResults.map((result, index) => (
              <View key={index} style={[styles.resultItem, result.success ? styles.success : styles.failure]}>
                <Text style={styles.resultUrl}>{result.url}</Text>
                <Text style={styles.resultStatus}>
                  {result.success ? '✅ Success' : '❌ Failed'} ({result.duration}ms)
                </Text>
                {result.error && (
                  <Text style={styles.resultError}>{result.error}</Text>
                )}
                {result.response && result.success && (
                  <Text style={styles.resultResponse}>
                    {result.response.user?.name || result.response.status || 'OK'}
                  </Text>
                )}
              </View>
            ))}
          </ScrollView>
          
          <TouchableOpacity style={styles.detailsButton} onPress={showDetailedResults}>
            <Text style={styles.detailsButtonText}>📋 Show Detailed Results</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f5f5',
    minHeight: 400,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  serverInfo: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
    fontFamily: 'monospace',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultsContainer: {
    maxHeight: 300,
  },
  resultItem: {
    padding: 10,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  success: {
    backgroundColor: '#e8f5e8',
    borderColor: '#4CAF50',
  },
  failure: {
    backgroundColor: '#ffeaea',
    borderColor: '#f44336',
  },
  resultUrl: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 5,
    fontFamily: 'monospace',
  },
  resultStatus: {
    fontSize: 14,
    marginBottom: 5,
  },
  resultError: {
    fontSize: 12,
    color: '#f44336',
    fontStyle: 'italic',
  },
  resultResponse: {
    fontSize: 12,
    color: '#4CAF50',
    fontStyle: 'italic',
  },
  detailsButton: {
    backgroundColor: '#666',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  detailsButtonText: {
    color: 'white',
    fontSize: 14,
  },
});
