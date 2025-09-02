import { createSlice, createAsyncThunk, nanoid } from '@reduxjs/toolkit';
import { io } from 'socket.io-client';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';
let socket;

export const fetchBoard = createAsyncThunk('kanban/fetchBoard', async () => {
  const res = await fetch(`${API_BASE}/boards`, { cache: 'no-store', credentials: 'include' });
  const data = await res.json();
  const board = data.boards?.[0] || null;
  if (!board) return { board: null, tasks: [] };
  const tasksRes = await fetch(`${API_BASE}/tasks?boardId=${board._id}`, { credentials: 'include' });
  const tasksData = await tasksRes.json();
  return { board, tasks: tasksData.tasks || [] };
});

export const createTask = createAsyncThunk('kanban/createTask', async (task) => {
  const res = await fetch(`${API_BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
    credentials: 'include',
  });
  return res.json();
});

export const updateTask = createAsyncThunk('kanban/updateTask', async (task) => {
  const res = await fetch(`${API_BASE}/tasks`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
    credentials: 'include',
  });
  return res.json();
});

export const reorderTasks = createAsyncThunk('kanban/reorderTasks', async (updates) => {
  const res = await fetch(`${API_BASE}/tasks/reorder`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ updates }),
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Failed to reorder tasks');
  return res.json();
});

const kanbanSlice = createSlice({
  name: 'kanban',
  initialState: {
    board: null,
    tasks: [],
    loading: false,
    error: null,
    pendingOptimistic: {},
    filters: { assigneeIds: [], query: '', priorities: [] },
  },
  reducers: {
    moveTaskOptimistic(state, action) {
      const { taskId, toColumnId, toPosition } = action.payload;
      const task = state.tasks.find(t => String(t._id) === String(taskId));
      if (!task) return;
      const prev = { columnId: task.columnId, position: task.position };
      state.pendingOptimistic[taskId] = prev;
      task.columnId = toColumnId;
      task.position = toPosition;
      // Renormalize positions within affected columns for smoother UI
      const affected = state.tasks
        .filter(t => t.columnId === toColumnId)
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map((t, idx) => ({ ...t, position: idx }));
      for (const a of affected) {
        const ref = state.tasks.find(t => String(t._id) === String(a._id));
        if (ref) ref.position = a.position;
      }
    },
    revertOptimistic(state, action) {
      const { taskId } = action.payload;
      const prev = state.pendingOptimistic[taskId];
      if (!prev) return;
      const task = state.tasks.find(t => String(t._id) === String(taskId));
      if (task) {
        task.columnId = prev.columnId;
        task.position = prev.position;
      }
      delete state.pendingOptimistic[taskId];
    },
    setFilterQuery(state, action) {
      state.filters.query = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBoard.fulfilled, (state, action) => {
        state.loading = false;
        state.board = action.payload.board;
        state.tasks = action.payload.tasks;
      })
      .addCase(fetchBoard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        // No-op for now; could map temp IDs to server IDs
      })
      .addCase(updateTask.rejected, (state, action) => {
        // Global revert on failure not knowing task; caller should dispatch revert
      });
  }
});

export const { moveTaskOptimistic, revertOptimistic, setFilterQuery } = kanbanSlice.actions;
export default kanbanSlice.reducer;

export const initRealtime = () => (dispatch, getState) => {
  if (socket) return;
  socket = io(API_BASE, { withCredentials: true });
  socket.on('connect', () => {
    // console.debug('RT connected');
  });
  socket.on('tasks:created', (task) => {
    const state = getState().kanban;
    if (!state.tasks.find(t => String(t._id) === String(task._id))) {
      state.tasks.push(task);
    }
  });
  socket.on('tasks:updated', (payload) => {
    const state = getState().kanban;
    const t = state.tasks.find(tt => String(tt._id) === String(payload._id));
    if (t) Object.assign(t, payload);
  });
  socket.on('tasks:reordered', (updates) => {
    const state = getState().kanban;
    for (const u of updates) {
      const t = state.tasks.find(tt => String(tt._id) === String(u._id));
      if (t) { t.columnId = u.columnId; t.position = u.position; }
    }
  });
};


