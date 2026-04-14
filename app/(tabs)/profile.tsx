import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LogOut, Edit2, Check, X } from 'lucide-react-native';
import { useUserStore } from '../../stores/userStore';
import { useStreakStore } from '../../stores/streakStore';
import { colors, typography, effects } from '../../lib/constants';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, updateUser, reset } = useUserStore();
  const { currentStreak, longestStreak, badges, loadStreak } = useStreakStore();

  React.useEffect(() => {
    loadStreak();
  }, []);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Edit State
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    age: user?.age ? String(user.age) : '',
    height: user?.height ? String(user.height) : '',
    weight: user?.weight ? String(user.weight) : '',
    activity_level: user?.activity_level || 'Active',
    goal: user?.goal || 'maintain',
  });

  if (!user) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const handleLogout = async () => {
    await reset();
    router.replace('/(auth)/login');
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateUser({
        name: editForm.name,
        age: Number(editForm.age) || 0,
        height: Number(editForm.height) || 0,
        weight: Number(editForm.weight) || 0,
        activity_level: editForm.activity_level,
        goal: editForm.goal as any,
      });
      setIsEditing(false);
    } catch (e) {
      console.error('Failed to update profile:', e);
    } finally {
      setIsSaving(false);
    }
  };

  const getInitials = (name: string) => {
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* Header Block */}
        <View style={styles.headerBlock}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
          </View>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email || 'user@example.com'}</Text>
        </View>

        <View style={styles.contentPad}>
          {/* Action Row */}
          <View style={styles.actionRow}>
            {isEditing ? (
              <>
                <TouchableOpacity 
                  onPress={() => setIsEditing(false)} 
                  style={[styles.btnOutline, { borderColor: colors.textTertiary }]}
                >
                  <X color={colors.textTertiary} size={18} />
                  <Text style={[styles.btnText, { color: colors.textTertiary }]}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={handleSave} 
                  style={[styles.btnOutline, { borderColor: colors.primary }]}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <ActivityIndicator color={colors.primary} size="small" />
                  ) : (
                    <>
                      <Check color={colors.primary} size={18} />
                      <Text style={[styles.btnText, { color: colors.primary }]}>Simpan</Text>
                    </>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity onPress={() => setIsEditing(true)} style={[styles.btnOutline, { borderColor: colors.primary }]}>
                <Edit2 color={colors.primary} size={18} />
                <Text style={[styles.btnText, { color: colors.primary }]}>Edit Profile</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Core Stats Row */}
          {!isEditing ? (
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{user.age}</Text>
                <Text style={styles.statLabel}>Usia</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{user.height}<Text style={styles.statUnit}>cm</Text></Text>
                <Text style={styles.statLabel}>Tinggi</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{user.weight}<Text style={styles.statUnit}>kg</Text></Text>
                <Text style={styles.statLabel}>Berat</Text>
              </View>
            </View>
          ) : (
            <View style={styles.editGrid}>
              <View style={styles.inputGroupFull}>
                <Text style={styles.inputLabel}>NAMA</Text>
                <TextInput
                  style={styles.input}
                  value={editForm.name}
                  onChangeText={(val) => setEditForm(p => ({ ...p, name: val }))}
                  placeholderTextColor={colors.textTertiary}
                />
              </View>
              <View style={styles.statsRow}>
                <View style={[styles.inputGroupFull, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>USIA</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.age}
                    onChangeText={(val) => setEditForm(p => ({ ...p, age: val }))}
                    keyboardType="numeric"
                  />
                </View>
                <View style={[styles.inputGroupFull, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.inputLabel}>TINGGI</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.height}
                    onChangeText={(val) => setEditForm(p => ({ ...p, height: val }))}
                    keyboardType="numeric"
                  />
                </View>
                <View style={[styles.inputGroupFull, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>BERAT</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.weight}
                    onChangeText={(val) => setEditForm(p => ({ ...p, weight: val }))}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View style={styles.inputGroupFull}>
                <Text style={styles.inputLabel}>ACTIVITY LEVEL</Text>
                <TextInput
                  style={styles.input}
                  value={editForm.activity_level}
                  onChangeText={(val) => setEditForm(p => ({ ...p, activity_level: val }))}
                />
              </View>
              <View style={styles.inputGroupFull}>
                <Text style={styles.inputLabel}>GOAL TARGET (lose/maintain/gain)</Text>
                <TextInput
                  style={styles.input}
                  value={editForm.goal}
                  onChangeText={(val) => setEditForm(p => ({ ...p, goal: val }))}
                  autoCapitalize="none"
                />
              </View>
            </View>
          )}

          {/* Goal & Activity */}
          {!isEditing && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Goal & Lifestyle</Text>
              </View>
              <View style={styles.dualInfo}>
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>Current Goal</Text>
                  <Text style={styles.infoValue}>{user.goal.toUpperCase()}</Text>
                </View>
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>Activity</Text>
                  <Text style={styles.infoValue}>{user.activity_level || 'Not set'}</Text>
                </View>
              </View>
            </View>
          )}

          {/* Stats & Badges */}
          {!isEditing && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Stats & Badges</Text>
              </View>
              <View style={styles.dualInfo}>
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>Current Streak</Text>
                  <Text style={styles.infoValue}>🔥 {currentStreak} Hari</Text>
                </View>
                <View style={styles.infoCol}>
                  <Text style={styles.infoLabel}>Best Streak</Text>
                  <Text style={[styles.infoValue, { color: colors.onSurfaceVariant }]}>🏆 {longestStreak} Hari</Text>
                </View>
              </View>
              {badges && badges.length > 0 && (
                <View style={styles.badgesWrapper}>
                  <Text style={[styles.infoLabel, { marginTop: 16, marginBottom: 8 }]}>Earned Badges</Text>
                  <View style={styles.badgesRow}>
                    {badges.map((badge, idx) => (
                      <View key={idx} style={styles.badgePill}>
                        <Text style={styles.badgeText}>{badge}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Targets */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Daily Macros</Text>
            </View>
            <View style={styles.targetMain}>
              <Text style={styles.targetCalorie}>{user.daily_calorie_target || 0}</Text>
              <Text style={styles.targetCalorieUnit}>Kkal Goal</Text>
            </View>
            <View style={styles.macroRow}>
              <View style={styles.macroPill}>
                <Text style={[styles.macroVal, { color: colors.protein }]}>{user.protein_target || 0}g</Text>
                <Text style={styles.macroLabel}>Protein</Text>
              </View>
              <View style={styles.macroPill}>
                <Text style={[styles.macroVal, { color: colors.carbs }]}>{user.carbs_target || 0}g</Text>
                <Text style={styles.macroLabel}>Carbs</Text>
              </View>
              <View style={styles.macroPill}>
                <Text style={[styles.macroVal, { color: colors.fat }]}>{user.fat_target || 0}g</Text>
                <Text style={styles.macroLabel}>Fat</Text>
              </View>
            </View>
          </View>

          {/* Log Out */}
          <TouchableOpacity onPress={handleLogout} style={[styles.btnOutline, { borderColor: 'rgba(239,68,68,0.4)', marginTop: 40, alignSelf: 'center', width: '100%', justifyContent: 'center' }]}>
            <LogOut color={colors.danger} size={18} />
            <Text style={[styles.btnText, { color: colors.danger }]}>Log Out</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerBlock: {
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceContainer,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    ...effects.subtleGlow,
  },
  avatarText: {
    color: colors.onPrimary,
    fontSize: 32,
    fontWeight: '800',
    fontFamily: typography.headlines,
  },
  userName: {
    fontSize: 24,
    color: colors.onSurface,
    fontWeight: '800',
    fontFamily: typography.headlines,
  },
  userEmail: {
    fontSize: 14,
    color: colors.textTertiary,
    marginTop: 4,
  },
  contentPad: {
    padding: 20,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 20,
    gap: 12,
  },
  btnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 99,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  btnText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.onSurface,
  },
  statUnit: {
    fontSize: 12,
    color: colors.textTertiary,
    fontWeight: '600',
  },
  statLabel: {
    ...typography.labelStyle,
    color: colors.textTertiary,
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
  },
  cardHeader: {
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onSurface,
  },
  dualInfo: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.surfaceContainer,
    paddingTop: 16,
  },
  infoCol: {
    flex: 1,
  },
  infoLabel: {
    ...typography.labelStyle,
    color: colors.textTertiary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  targetMain: {
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceContainer,
  },
  targetCalorie: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.onSurface,
    lineHeight: 52,
  },
  targetCalorieUnit: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  macroPill: {
    alignItems: 'center',
  },
  macroVal: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  macroLabel: {
    ...typography.labelStyle,
    color: colors.textTertiary,
  },
  editGrid: {
    marginBottom: 24,
    backgroundColor: colors.surfaceContainerLow,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  inputGroupFull: {
    marginBottom: 16,
  },
  inputLabel: {
    ...typography.labelStyle,
    color: colors.textTertiary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 12,
    color: colors.onSurface,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: '600',
  },
  badgesWrapper: {
    borderTopWidth: 1,
    borderTopColor: colors.surfaceContainer,
    marginTop: 16,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgePill: {
    backgroundColor: 'rgba(210, 240, 0, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(210, 240, 0, 0.2)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
});
