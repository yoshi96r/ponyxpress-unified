import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/providers/ThemeProvider';
import { useThemedStyles } from '@/providers/ThemeProvider';
import { permissionService } from '../services/PermissionService';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'active' | 'inactive' | 'pending';
  joinDate: string;
  lastActive: string;
  permissions: string[];
}

interface Team {
  id: string;
  name: string;
  description: string;
  members: TeamMember[];
  lead: string;
  department: string;
  status: 'active' | 'inactive';
}

export default function TeamManagement() {
  const { theme, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [teams, setTeams] = useState<Team[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [selectedTab, setSelectedTab] = useState<'teams' | 'members'>('teams');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Team | TeamMember | null>(null);

  // Check permissions
  if (!permissionService.hasPermission('team_management')) {
    return (
      <View style={styles.container}>
        <View style={styles.accessDenied}>
          <Ionicons name="people" size={64} color={theme.colors.text.secondary} />
          <Text style={styles.accessDeniedText}>Team Management Access Required</Text>
          <Text style={styles.accessDeniedSubtext}>
            You need team management permissions to access this feature.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  useEffect(() => {
    loadTeamsAndMembers();
  }, []);

  const loadTeamsAndMembers = () => {
    // Mock data for teams
    const mockTeams: Team[] = [
      {
        id: '1',
        name: 'Delivery Operations',
        description: 'Handles all delivery operations and logistics',
        members: [],
        lead: 'John Smith',
        department: 'Operations',
        status: 'active',
      },
      {
        id: '2',
        name: 'Customer Service',
        description: 'Customer support and communication',
        members: [],
        lead: 'Sarah Johnson',
        department: 'Support',
        status: 'active',
      },
      {
        id: '3',
        name: 'Fleet Management',
        description: 'Vehicle maintenance and fleet coordination',
        members: [],
        lead: 'Mike Wilson',
        department: 'Fleet',
        status: 'active',
      },
    ];

    // Mock data for team members
    const mockMembers: TeamMember[] = [
      {
        id: '1',
        name: 'John Smith',
        email: 'john.smith@company.com',
        role: 'Operations Manager',
        department: 'Operations',
        status: 'active',
        joinDate: '2023-01-15',
        lastActive: '2024-01-10T10:30:00Z',
        permissions: ['delivery_management', 'route_optimization', 'team_management'],
      },
      {
        id: '2',
        name: 'Sarah Johnson',
        email: 'sarah.johnson@company.com',
        role: 'Customer Service Lead',
        department: 'Support',
        status: 'active',
        joinDate: '2023-03-20',
        lastActive: '2024-01-10T09:15:00Z',
        permissions: ['customer_communication', 'issue_resolution'],
      },
      {
        id: '3',
        name: 'Mike Wilson',
        email: 'mike.wilson@company.com',
        role: 'Fleet Coordinator',
        department: 'Fleet',
        status: 'active',
        joinDate: '2023-02-10',
        lastActive: '2024-01-10T11:45:00Z',
        permissions: ['fleet_management', 'vehicle_maintenance'],
      },
      {
        id: '4',
        name: 'Emily Davis',
        email: 'emily.davis@company.com',
        role: 'Driver',
        department: 'Operations',
        status: 'active',
        joinDate: '2023-06-01',
        lastActive: '2024-01-10T08:20:00Z',
        permissions: ['delivery_confirmation', 'package_scanning'],
      },
      {
        id: '5',
        name: 'David Brown',
        email: 'david.brown@company.com',
        role: 'Support Agent',
        department: 'Support',
        status: 'pending',
        joinDate: '2024-01-08',
        lastActive: '2024-01-09T16:30:00Z',
        permissions: ['customer_communication'],
      },
    ];

    setTeams(mockTeams);
    setMembers(mockMembers);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return theme.colors.success;
      case 'inactive': return theme.colors.error;
      case 'pending': return theme.colors.warning;
      default: return theme.colors.text.secondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return 'checkmark-circle';
      case 'inactive': return 'close-circle';
      case 'pending': return 'time';
      default: return 'help-circle';
    }
  };

  const addTeamMember = () => {
    setEditingItem(null);
    setShowAddModal(true);
  };

  const editTeamMember = (member: TeamMember) => {
    setEditingItem(member);
    setShowAddModal(true);
  };

  const deleteTeamMember = (memberId: string) => {
    Alert.alert(
      'Delete Team Member',
      'Are you sure you want to remove this team member?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setMembers(members.filter(m => m.id !== memberId));
          },
        },
      ]
    );
  };

  const toggleMemberStatus = (memberId: string) => {
    setMembers(members.map(member =>
      member.id === memberId
        ? {
            ...member,
            status: member.status === 'active' ? 'inactive' : 'active'
          }
        : member
    ));
  };

  const renderTeamCard = (team: Team) => (
    <View key={team.id} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.teamInfo}>
          <Text style={styles.teamName}>{team.name}</Text>
          <Text style={styles.teamDescription}>{team.description}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(team.status) }]}>
          <Text style={styles.statusText}>{team.status.toUpperCase()}</Text>
        </View>
      </View>
      <View style={styles.teamDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="person" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>Lead: {team.lead}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="business" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>Department: {team.department}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="people" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>Members: {team.members.length}</Text>
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="eye" size={20} color={theme.colors.primary[500]} />
          <Text style={styles.actionButtonText}>View</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="create" size={20} color={theme.colors.primary[500]} />
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderMemberCard = (member: TeamMember) => (
    <View key={member.id} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.memberInfo}>
          <Text style={styles.memberName}>{member.name}</Text>
          <Text style={styles.memberRole}>{member.role}</Text>
          <Text style={styles.memberEmail}>{member.email}</Text>
        </View>
        <View style={styles.memberActions}>
          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: getStatusColor(member.status) }]}
            onPress={() => toggleMemberStatus(member.id)}
          >
            <Ionicons name={getStatusIcon(member.status)} size={16} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => editTeamMember(member)}
          >
            <Ionicons name="create" size={16} color={theme.colors.primary[500]} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => deleteTeamMember(member.id)}
          >
            <Ionicons name="trash" size={16} color={theme.colors.error} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.memberDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="business" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>Department: {member.department}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="calendar" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>Joined: {new Date(member.joinDate).toLocaleDateString()}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time" size={16} color={theme.colors.text.secondary} />
          <Text style={styles.detailText}>
            Last Active: {new Date(member.lastActive).toLocaleDateString()}
          </Text>
        </View>
      </View>
      <View style={styles.permissionsContainer}>
        <Text style={styles.permissionsLabel}>Permissions:</Text>
        <View style={styles.permissionsList}>
          {member.permissions.map((permission, index) => (
            <View key={index} style={styles.permissionBadge}>
              <Text style={styles.permissionText}>{permission.replace('_', ' ')}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Team Management</Text>
        <TouchableOpacity onPress={addTeamMember} style={styles.addButton}>
          <Ionicons name="add" size={24} color={theme.colors.primary[500]} />
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'teams' && styles.activeTab]}
          onPress={() => setSelectedTab('teams')}
        >
          <Text style={[styles.tabText, selectedTab === 'teams' && styles.activeTabText]}>
            Teams ({teams.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'members' && styles.activeTab]}
          onPress={() => setSelectedTab('members')}
        >
          <Text style={[styles.tabText, selectedTab === 'members' && styles.activeTabText]}>
            Members ({members.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {selectedTab === 'teams' ? (
          <View style={styles.section}>
            {teams.map(renderTeamCard)}
          </View>
        ) : (
          <View style={styles.section}>
            {members.map(renderMemberCard)}
          </View>
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingItem ? 'Edit Member' : 'Add Member'}
            </Text>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            <Text style={styles.comingSoonText}>
              Team member management form coming soon...
            </Text>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.background.secondary,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  addButton: {
    padding: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary[500],
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  activeTabText: {
    color: theme.colors.primary[500],
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    gap: 16,
  },
  card: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  teamInfo: {
    flex: 1,
  },
  teamName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  teamDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  memberRole: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary[500],
    marginBottom: 2,
  },
  memberEmail: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  memberActions: {
    flexDirection: 'row',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  statusButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.primary[100],
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.error + '20',
  },
  teamDetails: {
    gap: 8,
    marginBottom: 16,
  },
  memberDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary[500],
  },
  permissionsContainer: {
    marginTop: 8,
  },
  permissionsLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.primary,
    marginBottom: 8,
  },
  permissionsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  permissionBadge: {
    backgroundColor: theme.colors.primary[100],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  permissionText: {
    fontSize: 12,
    color: theme.colors.primary[500],
    textTransform: 'capitalize',
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  accessDeniedText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    textAlign: 'center',
  },
  accessDeniedSubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  backButtonText: {
    color: theme.colors.primary[500],
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  cancelText: {
    color: theme.colors.text.secondary,
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  saveText: {
    color: theme.colors.primary[500],
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  comingSoonText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 40,
  },
});
