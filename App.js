import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  Alert,
  StatusBar,
  Animated,
  Platform,
  KeyboardAvoidingView,
  StyleSheet,
} from 'react-native';

/* ============================================================
   TEMA WARNA: ubah nilai di sini untuk mengganti tampilan
   ============================================================ */
const COLORS = {
  skyBlue: '#7CC4F5',   // aksen utama (blue sky pastel)
  skySoft: '#E3F2FD',   // biru sangat muda
  navy: '#1B2A49',      // navy untuk header dan tombol
  white: '#FFFFFF',
  background: '#F4F8FC',
  card: '#FFFFFF',
  textPrimary: '#1E2B45',
  textSecondary: '#7B8BA3',
  success: '#3D8063',
  danger: '#C0394B',
  border: '#DCE6F2',
};

const FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'pending', label: 'Belum Selesai' },
  { key: 'done', label: 'Selesai' },
];

const makeId = () =>
  Date.now().toString() + Math.random().toString(36).slice(2, 7);

/* ------------------------------------------------------------
   Progress bar dengan animasi
   ------------------------------------------------------------ */
const ProgressBar = ({ percent }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: percent,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [percent, anim]);

  const width = anim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.progressTrack}>
      <Animated.View style={[styles.progressFill, { width }]} />
    </View>
  );
};

/* ------------------------------------------------------------
   Kartu tugas (animasi muncul halus)
   ------------------------------------------------------------ */
const TaskItem = ({ item, onToggle, onDelete, onEdit }) => {
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(appear, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [appear]);

  return (
    <Animated.View
      style={[
        styles.taskCard,
        {
          opacity: appear,
          transform: [
            {
              translateY: appear.interpolate({
                inputRange: [0, 1],
                outputRange: [12, 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.taskMain}
        activeOpacity={0.7}
        onPress={() => onToggle(item.id)}
        onLongPress={() => onEdit(item)}
        delayLongPress={350}
      >
        <View style={[styles.checkbox, item.done && styles.checkboxDone]}>
          {item.done && <Text style={styles.checkMark}>✓</Text>}
        </View>
        <Text
          style={[styles.taskTitle, item.done && styles.taskTitleDone]}
          numberOfLines={3}
        >
          {item.title}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => onDelete(item)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Text style={styles.deleteIcon}>🗑</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

/* ------------------------------------------------------------
   Kartu statistik kecil
   ------------------------------------------------------------ */
const StatCard = ({ icon, value, label }) => (
  <View style={styles.statCard}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

/* ============================================================
   APP UTAMA
   ============================================================ */
export default function App() {
  const [tasks, setTasks] = useState([
    { id: makeId(), title: 'Belajar React Native', done: false },
    { id: makeId(), title: 'Kerjakan tugas kuliah', done: false },
    { id: makeId(), title: 'Push project ke GitHub', done: true },
  ]);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');

  // State dialog edit
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editError, setEditError] = useState('');

  /* ---------- Data turunan (otomatis ikut berubah) ---------- */
  const { total, doneCount, pendingCount, percent } = useMemo(() => {
    const t = tasks.length;
    const d = tasks.filter((x) => x.done).length;
    return {
      total: t,
      doneCount: d,
      pendingCount: t - d,
      percent: t === 0 ? 0 : Math.round((d / t) * 100),
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (filter === 'pending') return tasks.filter((t) => !t.done);
    if (filter === 'done') return tasks.filter((t) => t.done);
    return tasks;
  }, [tasks, filter]);

  /* ---------- Aksi ---------- */
  const addTask = () => {
    const title = text.trim();
    if (!title) {
      Alert.alert('Tugas kosong', 'Tulis nama tugas terlebih dahulu.');
      return;
    }
    setTasks((prev) => [{ id: makeId(), title, done: false }, ...prev]);
    setText('');
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  // A. Konfirmasi sebelum menghapus
  const deleteTask = (task) => {
    Alert.alert('Hapus Tugas', `Yakin ingin menghapus "${task.title}"?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () =>
          setTasks((prev) => prev.filter((t) => t.id !== task.id)),
      },
    ]);
  };

  // C. Hapus semua tugas yang selesai
  const clearCompleted = () => {
    if (doneCount === 0) {
      Alert.alert('Tidak ada tugas selesai', 'Belum ada tugas yang selesai.');
      return;
    }
    Alert.alert(
      'Hapus yang Selesai',
      `Hapus ${doneCount} tugas yang sudah selesai?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => setTasks((prev) => prev.filter((t) => !t.done)),
        },
      ]
    );
  };

  // D. Edit judul (long press -> buka dialog)
  const openEdit = (task) => {
    setEditingId(task.id);
    setEditText(task.title);
    setEditError('');
  };

  const closeEdit = () => {
    setEditingId(null);
    setEditText('');
    setEditError('');
  };

  const saveEdit = () => {
    const title = editText.trim();
    if (!title) {
      setEditError('Judul tidak boleh kosong.');
      return;
    }
    setTasks((prev) =>
      prev.map((t) => (t.id === editingId ? { ...t, title } : t))
    );
    closeEdit();
  };

  /* ---------- Bagian atas daftar ---------- */
  const renderHeader = () => (
    <View>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Tasks</Text>
        <Text style={styles.headerSubtitle}>Stay productive, stay focused.</Text>
      </View>

      <View style={styles.section}>
        {/* Dashboard ringkasan */}
        <View style={styles.statsRow}>
          <StatCard icon="📋" value={total} label="Semua" />
          <StatCard icon="⏳" value={pendingCount} label="Belum" />
          <StatCard icon="✅" value={doneCount} label="Selesai" />
        </View>

        {/* Progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Progres</Text>
            <Text style={styles.progressPercent}>{percent}%</Text>
          </View>
          <ProgressBar percent={percent} />
        </View>

        {/* Filter */}
        <View style={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                style={[styles.filterButton, active && styles.filterButtonActive]}
                onPress={() => setFilter(f.key)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.filterText, active && styles.filterTextActive]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {tasks.length > 0 && (
          <Text style={styles.hint}>
            Ketuk untuk menandai selesai · Tekan lama untuk edit
          </Text>
        )}
      </View>
    </View>
  );

  /* ---------- Empty state ---------- */
  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyCircle}>
        <Text style={styles.emptyIcon}>📝</Text>
      </View>
      <Text style={styles.emptyText}>
        {tasks.length === 0
          ? 'Belum ada tugas. Yuk, mulai produktif!'
          : 'Tidak ada tugas pada filter ini.'}
      </Text>
    </View>
  );

  /* ---------- Tombol hapus yang selesai ---------- */
  const renderFooter = () =>
    tasks.length > 0 ? (
      <View style={styles.section}>
        <TouchableOpacity
          style={[
            styles.clearButton,
            doneCount === 0 && styles.clearButtonMuted,
          ]}
          onPress={clearCompleted}
          activeOpacity={0.8}
        >
          <Text style={styles.clearText}>
            Hapus yang Selesai{doneCount > 0 ? ` (${doneCount})` : ''}
          </Text>
        </TouchableOpacity>
      </View>
    ) : null;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.navy} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TaskItem
              item={item}
              onToggle={toggleTask}
              onDelete={deleteTask}
              onEdit={openEdit}
            />
          )}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />

        {/* Tombol tambah tugas */}
        <View style={styles.addBar}>
          <TextInput
            style={styles.input}
            placeholder="Tambah tugas baru..."
            placeholderTextColor={COLORS.textSecondary}
            value={text}
            onChangeText={setText}
            onSubmitEditing={addTask}
            returnKeyType="done"
            maxLength={100}
          />
          <TouchableOpacity
            style={styles.addButton}
            onPress={addTask}
            activeOpacity={0.85}
          >
            <Text style={styles.addIcon}>+</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Dialog edit judul */}
      <Modal
        visible={editingId !== null}
        transparent
        animationType="fade"
        onRequestClose={closeEdit}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Tugas</Text>
            <TextInput
              style={[styles.modalInput, !!editError && styles.modalInputError]}
              value={editText}
              onChangeText={(v) => {
                setEditText(v);
                if (editError) setEditError('');
              }}
              placeholder="Judul tugas"
              placeholderTextColor={COLORS.textSecondary}
              autoFocus
              maxLength={100}
              onSubmitEditing={saveEdit}
            />
            {!!editError && <Text style={styles.errorText}>{editError}</Text>}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancel]}
                onPress={closeEdit}
              >
                <Text style={styles.modalCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalSave]}
                onPress={saveEdit}
              >
                <Text style={styles.modalSaveText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ============================================================
   STYLES
   ============================================================ */
const shadow = {
  shadowColor: '#1B2A49',
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.08,
  shadowRadius: 8,
  elevation: 3,
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: COLORS.background },
  listContent: { paddingBottom: 24 },
  section: { paddingHorizontal: 20 },

  /* Header */
  header: {
    backgroundColor: COLORS.navy,
    paddingTop: (Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0) + 24,
    paddingBottom: 44,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    marginTop: 4,
    fontSize: 14,
    color: COLORS.skyBlue,
  },

  /* Statistik */
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -28,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    paddingVertical: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    ...shadow,
  },
  statIcon: { fontSize: 18 },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.navy,
    marginTop: 2,
  },
  statLabel: { fontSize: 12, color: COLORS.textSecondary },

  /* Progress */
  progressCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    marginHorizontal: 4,
    ...shadow,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.navy,
  },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.skySoft,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: COLORS.skyBlue,
  },

  /* Filter */
  filterRow: {
    flexDirection: 'row',
    marginTop: 16,
    marginHorizontal: 4,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    marginRight: 8,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTextActive: { color: COLORS.white },
  hint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 12,
    marginBottom: 6,
    marginHorizontal: 4,
  },

  /* Kartu tugas */
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    marginHorizontal: 24,
    marginTop: 10,
    ...shadow,
  },
  taskMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: COLORS.skyBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  checkboxDone: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  checkMark: { color: COLORS.white, fontSize: 14, fontWeight: '800' },
  taskTitle: {
    flex: 1,
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  taskTitleDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textSecondary,
    opacity: 0.7,
  },
  deleteButton: { paddingHorizontal: 16, paddingVertical: 16 },
  deleteIcon: { fontSize: 18 },

  /* Empty state */
  emptyWrap: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 32 },
  emptyCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.skySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyIcon: { fontSize: 42 },
  emptyText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  /* Tombol hapus yang selesai */
  clearButton: {
    marginTop: 20,
    marginHorizontal: 4,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.navy,
    backgroundColor: COLORS.skySoft,
    alignItems: 'center',
  },
  clearButtonMuted: { opacity: 0.55 },
  clearText: { color: COLORS.navy, fontWeight: '700', fontSize: 14 },

  /* Bar tambah tugas */
  addBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    height: 52,
    backgroundColor: COLORS.card,
    borderRadius: 26,
    paddingHorizontal: 20,
    fontSize: 15,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.skyBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    shadowColor: COLORS.skyBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  addIcon: {
    fontSize: 32,
    color: COLORS.navy,
    fontWeight: '600',
    marginTop: -2,
  },

  /* Modal edit */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(27, 42, 73, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 22,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.navy,
    marginBottom: 14,
  },
  modalInput: {
    height: 50,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    fontSize: 15,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  modalInputError: { borderColor: COLORS.danger },
  errorText: { color: COLORS.danger, fontSize: 12, marginTop: 6 },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
  },
  modalButton: {
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 12,
    marginLeft: 10,
  },
  modalCancel: { backgroundColor: COLORS.skySoft },
  modalCancelText: { color: COLORS.navy, fontWeight: '700' },
  modalSave: { backgroundColor: COLORS.navy },
  modalSaveText: { color: COLORS.white, fontWeight: '700' },
});