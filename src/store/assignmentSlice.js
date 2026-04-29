import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from "../api/api";

// ============================================
// ASYNC THUNKS
// ============================================

const extractErrorMessage = (err, defaultMsg) => {
  return err.response?.data?.message || err.response?.data || err.message || defaultMsg;
};

// ----- TEACHER -----

export const createAssignment = createAsyncThunk(
  'assignment/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await API.post('/assignment/create', data);
      return res.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to create assignment'));
    }
  }
);

export const createAssignmentWithPdf = createAsyncThunk(
  'assignment/createWithPdf',
  async (formData, { rejectWithValue }) => {
    try {
      const res = await API.post('/assignment/create-with-pdf', formData);
      return res.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to create assignment with PDF'));
    }
  }
);

export const fetchTeacherAssignments = createAsyncThunk(
  'assignment/fetchTeacher',
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.get('/assignment/teacher');
      return res.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to fetch teacher assignments'));
    }
  }
);

export const deleteAssignment = createAsyncThunk(
  "assignment/delete",
  async (id, { rejectWithValue }) => {
    try {
      await API.delete(`/assignment/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, "Failed to delete assignment"));
    }
  }
);

// ----- STUDENT -----

export const fetchStudentSubjects = createAsyncThunk(
  'assignment/fetchSubjects',
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.get('/assignment/student/subjects');
      return res.data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to fetch subjects'));
    }
  }
);

export const fetchAssignmentsBySubject = createAsyncThunk(
  'assignment/fetchBySubject',
  async (subject, { rejectWithValue }) => {
    try {
      const res = await API.get('/assignment/student/by-subject', {
        params: { subject },
      });
      return { subject, assignments: res.data };
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to fetch assignments'));
    }
  }
);

// FOR REVISION VIEW (FETCH BY ANY YEAR)
export const fetchAssignmentsByYearAndSubject = createAsyncThunk(
  'assignment/fetchByYearAndSubject',
  async ({ year, subject }, { rejectWithValue }) => {
    try {
      const res = await API.get('/assignment/student/by-year-subject', {
        params: { year, subject },
      });
      return { subject, assignments: res.data };
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to fetch revision assignments'));
    }
  }
);

export const fetchStudentAssignments = createAsyncThunk(
  'assignment/fetchAllStudent',
  async (_, { rejectWithValue }) => {
    try {
      const subjectsRes = await API.get('/assignment/student/subjects');
      const subjects = subjectsRes.data;

      const responses = await Promise.all(
        subjects.map((s) =>
          API.get('/assignment/student/by-subject', { params: { subject: s } })
        )
      );

      return responses.flatMap(r => r.data);
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to fetch assignments'));
    }
  }
);


// ----- COMMON -----

export const unlockCode = createAsyncThunk(
  'assignment/unlockCode',
  async (id, { rejectWithValue }) => {
    try {
      const res = await API.post(`/assignment/unlock-code/${id}`);
      return { id, message: res.data };
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to unlock code'));
    }
  }
);

export const downloadPdf = createAsyncThunk(
  'assignment/downloadPdf',
  async (id, { rejectWithValue }) => {
    try {
      const res = await API.get(`/file/assignment-pdf/${id}`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `assignment-${id}.pdf`;
      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      return id;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err, 'Failed to download PDF'));
    }
  }
);

// ============================================
// SLICE
// ============================================

const initialState = {
  teacherAssignments: [],
  subjects: [],
  assignments: [],
  assignmentsBySubject: {},
  loading: false,
  error: null,
  success: null,
};

const assignmentSlice = createSlice({
  name: 'assignment',
  initialState,
  reducers: {
    clearMessages: (state) => {
      state.error = null;
      state.success = null;
    },
    clearAssignments: (state) => {
      state.assignments = [];
      state.assignmentsBySubject = {};
      state.subjects = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentSubjects.fulfilled, (state, action) => {
        state.subjects = action.payload;
      })
      .addCase(fetchAssignmentsBySubject.fulfilled, (state, action) => {
        state.assignmentsBySubject[action.payload.subject] = action.payload.assignments;
      })
      .addCase(fetchAssignmentsByYearAndSubject.fulfilled, (state, action) => {
        state.assignmentsBySubject[action.payload.subject] = action.payload.assignments;
      })

      .addCase(deleteAssignment.fulfilled, (state, action) => {
        state.teacherAssignments = state.teacherAssignments.filter(
          (a) => (a.assignmentId || a.id) !== action.payload
        );
      })
      .addCase(fetchStudentAssignments.fulfilled, (state, action) => {
        state.assignments = action.payload;
      })
      .addCase(fetchTeacherAssignments.fulfilled, (state, action) => {
        if (Array.isArray(action.payload)) {
          state.teacherAssignments = action.payload;
        } else if (action.payload?.data) {
          state.teacherAssignments = action.payload.data;
        } else {
          state.teacherAssignments = [];
        }
      })
      .addMatcher(
        (action) => action.type.endsWith('/pending'),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/fulfilled'),
        (state) => {
          state.loading = false;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected'),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  },
});

export const { clearMessages, clearAssignments } = assignmentSlice.actions;
export default assignmentSlice.reducer;