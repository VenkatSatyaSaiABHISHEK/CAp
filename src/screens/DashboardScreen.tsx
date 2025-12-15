import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/src/hooks/useAuth';
import { signOutUser } from '@/src/services/authService';
import { Spacing, FontSizes } from '@/src/constants/theme';

export function DashboardScreen() {
  const { userProfile } = useAuth();

  const handleSignOut = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Sign Out',
        onPress: async () => {
          try {
            await signOutUser();
          } catch {
            Alert.alert('Error', 'Failed to sign out');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  return (
    <LinearGradient
      colors={['#0F1419', '#1a1f2a', '#0F1419']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.welcomeContainer}>
              <Text style={styles.greeting}>Welcome back,</Text>
              <Text style={styles.userName}>{userProfile?.displayName || 'User'}</Text>
            </View>
            <TouchableOpacity onPress={handleSignOut} style={styles.signOutButton}>
              <Text style={styles.signOutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Stats */}
          <View style={styles.statsContainer}>
            <StatCard icon="🌿" title="Plants" value={userProfile?.plants.length || 0} />
            <StatCard icon="💧" title="Waterings" value="0" />
            <StatCard icon="📊" title="Health Score" value="—" />
          </View>

          {/* Plants Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Plants</Text>
              <TouchableOpacity style={styles.addButton}>
                <Text style={styles.addButtonText}>+ Add</Text>
              </TouchableOpacity>
            </View>

            {userProfile?.plants && userProfile.plants.length > 0 ? (
              <View style={styles.plantsList}>
                {userProfile.plants.map((plantId) => (
                  <PlantListItem key={plantId} plantId={plantId} />
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🌱</Text>
                <Text style={styles.emptyTitle}>No plants yet</Text>
                <Text style={styles.emptySubtitle}>Add your first plant to get started</Text>
              </View>
            )}
          </View>

          {/* Tips Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Care Tips</Text>
            <TipCard
              title="Watering"
              description="Most plants need water when the top inch of soil is dry"
            />
            <TipCard
              title="Sunlight"
              description="Check your plant's lighting preferences for optimal growth"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function StatCard({ icon, title, value }: { icon: string; title: string; value: string | number }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );
}

function PlantListItem({ plantId }: { plantId: string }) {
  return (
    <View style={styles.plantItem}>
      <Text style={styles.plantItemEmoji}>🌿</Text>
      <View style={styles.plantItemInfo}>
        <Text style={styles.plantItemName}>Plant {plantId.slice(0, 8)}</Text>
        <Text style={styles.plantItemStatus}>✓ Healthy</Text>
      </View>
      <Text style={styles.plantItemNext}>Water in 2 days</Text>
    </View>
  );
}

function TipCard({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.tipCard}>
      <Text style={styles.tipTitle}>{title}</Text>
      <Text style={styles.tipDescription}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  welcomeContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: FontSizes.md,
    color: '#aaa',
    marginBottom: Spacing.xs,
  },
  userName: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    color: '#fff',
  },
  signOutButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: 'rgba(244, 67, 54, 0.15)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(244, 67, 54, 0.3)',
  },
  signOutText: {
    color: '#ff6b6b',
    fontSize: FontSizes.sm,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderRadius: 12,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.2)',
  },
  statIcon: {
    fontSize: 24,
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: '#fff',
    marginBottom: Spacing.xs,
  },
  statTitle: {
    fontSize: FontSizes.xs,
    color: '#aaa',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: '#fff',
  },
  addButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    borderRadius: 8,
  },
  addButtonText: {
    color: '#4CAF50',
    fontSize: FontSizes.sm,
    fontWeight: '600',
  },
  plantsList: {
    gap: Spacing.md,
  },
  plantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.08)',
    borderRadius: 12,
    padding: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
  },
  plantItemEmoji: {
    fontSize: 32,
    marginRight: Spacing.md,
  },
  plantItemInfo: {
    flex: 1,
  },
  plantItemName: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: '#fff',
    marginBottom: Spacing.xs,
  },
  plantItemStatus: {
    fontSize: FontSizes.xs,
    color: '#4CAF50',
  },
  plantItemNext: {
    fontSize: FontSizes.xs,
    color: '#aaa',
    textAlign: 'right',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyEmoji: {
    fontSize: 56,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: '#fff',
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: FontSizes.sm,
    color: '#aaa',
  },
  tipCard: {
    backgroundColor: 'rgba(76, 175, 80, 0.08)',
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
  },
  tipTitle: {
    fontSize: FontSizes.md,
    fontWeight: '600',
    color: '#fff',
    marginBottom: Spacing.sm,
  },
  tipDescription: {
    fontSize: FontSizes.sm,
    color: '#aaa',
    lineHeight: 18,
  },
});
