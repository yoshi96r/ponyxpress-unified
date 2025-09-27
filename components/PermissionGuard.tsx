import React, { ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '@/hooks/auth-context';
import { Permission, UserRole } from '@/types/auth';
import { useRouter } from 'expo-router';

interface PermissionGuardProps {
  children: ReactNode;
  permissions?: Permission[];
  roles?: UserRole[];
  requireAll?: boolean; // If true, user must have ALL permissions/roles. If false, user needs ANY
  fallback?: ReactNode;
  redirectTo?: string;
  showFallback?: boolean;
}

const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  permissions = [],
  roles = [],
  requireAll = false,
  fallback,
  redirectTo,
  showFallback = true
}) => {
  const { user, hasPermission, hasRole, isAuthenticated } = useAuth();
  const router = useRouter();

  // If not authenticated, redirect to login
  if (!isAuthenticated || !user) {
    if (redirectTo) {
      router.replace(redirectTo);
      return null;
    }
    
    return showFallback ? (
      <UnauthorizedFallback 
        message="Please log in to access this content"
        showLoginButton={true}
      />
    ) : null;
  }

  // Check permissions
  const hasRequiredPermissions = () => {
    if (permissions.length === 0) return true;
    
    if (requireAll) {
      return permissions.every(permission => hasPermission(permission));
    } else {
      return permissions.some(permission => hasPermission(permission));
    }
  };

  // Check roles
  const hasRequiredRoles = () => {
    if (roles.length === 0) return true;
    
    if (requireAll) {
      return roles.every(role => hasRole(role));
    } else {
      return roles.some(role => hasRole(role));
    }
  };

  const hasAccess = hasRequiredPermissions() && hasRequiredRoles();

  if (!hasAccess) {
    if (redirectTo) {
      router.replace(redirectTo);
      return null;
    }

    if (fallback) {
      return <>{fallback}</>;
    }

    return showFallback ? (
      <UnauthorizedFallback 
        message="You don't have permission to access this content"
        showLoginButton={false}
      />
    ) : null;
  }

  return <>{children}</>;
};

interface UnauthorizedFallbackProps {
  message: string;
  showLoginButton: boolean;
}

const UnauthorizedFallback: React.FC<UnauthorizedFallbackProps> = ({
  message,
  showLoginButton
}) => {
  const router = useRouter();

  return (
    <View style={styles.fallbackContainer}>
      <View style={styles.fallbackContent}>
        <Text style={styles.fallbackIcon}>🔒</Text>
        <Text style={styles.fallbackTitle}>Access Restricted</Text>
        <Text style={styles.fallbackMessage}>{message}</Text>
        
        {showLoginButton && (
          <TouchableOpacity 
            style={styles.loginButton}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.loginButtonText}>Go to Login</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  fallbackContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  fallbackContent: {
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 32,
    maxWidth: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  fallbackIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  fallbackTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  fallbackMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  loginButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PermissionGuard;
