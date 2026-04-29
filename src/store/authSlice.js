import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from "../api/api";

// ============================================
// ASYNC THUNKS
// ============================================

// Login User
export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await API.post(`/auth/login`, { email, password });
      const resData = response.data;

      // Support multiple token shapes (jwt vs token)
      const token = resData.token || resData.jwt;

      // Support multiple role shapes (res.role vs res.user.role)
      const role = resData.role || (resData.user && resData.user.role);
      const userEmail = resData.email || (resData.user && resData.user.email);
      const name = resData.name || (resData.user && resData.user.name);
      const id = resData.id || resData.userId || (resData.user && resData.user.id);

      if (token) localStorage.setItem('token', token);
      if (role) localStorage.setItem('role', role);
      if (userEmail) localStorage.setItem('email', userEmail);
      if (name) localStorage.setItem('name', name);
      if (id) localStorage.setItem('id', id.toString());
      if (resData.year) localStorage.setItem('year', resData.year);
      if (resData.semester) localStorage.setItem('semester', resData.semester);
      if (resData.branch) localStorage.setItem('branch', resData.branch);
      if (resData.profileComplete !== undefined) localStorage.setItem('profileComplete', resData.profileComplete.toString());

      // Make sure we pass the normalized role back to the Login.jsx
      return { ...resData, role, token };
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data || error.message || 'Login failed';
      console.error("Login Error:", msg);
      return rejectWithValue(msg);
    }
  }
);

// Signup User
export const signupUser = createAsyncThunk(
  'auth/signup',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await API.post(`/auth/register`, userData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.response?.data || 'Signup failed');
    }
  }
);

// Get Current User
export const getCurrentUser = createAsyncThunk(
  'auth/getCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return rejectWithValue('No token found');

      let response;
      try {
        response = await API.get(`/auth/me`);
      } catch (err) {
        if (err.response && (err.response.status === 404 || err.response.status === 401)) {
          response = await API.get(`/api/auth/me`);
        } else {
          throw err;
        }
      }
      const user = response.data;
      if (user.email) localStorage.setItem('email', user.email);
      if (user.role) localStorage.setItem('role', user.role);
      if (user.name) localStorage.setItem('name', user.name);
      if (user.year) localStorage.setItem('year', user.year.toString());
      if (user.semester) localStorage.setItem('semester', user.semester.toString());
      if (user.branch) localStorage.setItem('branch', user.branch);
      if (user.id) localStorage.setItem('id', user.id.toString());
      if (user.profileComplete !== undefined) {
        localStorage.setItem('profileComplete', user.profileComplete.toString());
      }
      return user;
    } catch (error) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('email');
      localStorage.removeItem('name');
      localStorage.removeItem('year');
      localStorage.removeItem('semester');
      localStorage.removeItem('branch');
      localStorage.removeItem('profileComplete');
      return rejectWithValue(error.response?.data?.message || 'Failed to get user');
    }
  }
);

// Update Profile
export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await API.put(`/users/profile`, profileData);
      const resData = response.data;
      
      // Since the backend returns ApiResponse {success, message}, 
      // we should fetch the actual updated user record to keep everything in sync
      const userResponse = await API.get(`/auth/me`);
      const user = userResponse.data;
      
      // Update localStorage with fresh info
      if (user.name) localStorage.setItem('name', user.name);
      if (user.year) localStorage.setItem('year', user.year.toString());
      if (user.semester) localStorage.setItem('semester', user.semester.toString());
      if (user.branch) localStorage.setItem('branch', user.branch);
      localStorage.setItem('profileComplete', 'true');
      
      return user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

// ============================================
// SLICE
// ============================================

const initialState = {
  user: localStorage.getItem('email') ? {
    id: localStorage.getItem('id'),
    email: localStorage.getItem('email'),
    role: localStorage.getItem('role'),
    name: localStorage.getItem('name'),
    branch: localStorage.getItem('branch'),
    year: localStorage.getItem('year') ? parseInt(localStorage.getItem('year'), 10) : null,
    semester: localStorage.getItem('semester') ? parseInt(localStorage.getItem('semester'), 10) : null,
    profileComplete: localStorage.getItem('profileComplete') === 'true',
  } : null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  loading: !!localStorage.getItem('token'), // Start as loading if we have a token (to be verified)
  isInitialized: !localStorage.getItem('token'), // If no token, we are already "initialized" (as guest)
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      // Clear localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('email');
      localStorage.removeItem('name');
      localStorage.removeItem('year');
      localStorage.removeItem('semester');
      localStorage.removeItem('branch');
      localStorage.removeItem('id');
      localStorage.removeItem('profileComplete');

      // Reset state
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.isInitialized = true;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.isInitialized = true;
        state.token = action.payload.token;
        state.user = {
          id: action.payload.id || action.payload.userId,
          email: action.payload.email,
          role: action.payload.role,
          name: action.payload.name,
          year: action.payload.year,
          semester: action.payload.semester,
          profileComplete: action.payload.profileComplete
        };
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.isInitialized = true;
        state.error = action.payload;
      })

      // Signup
      .addCase(signupUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get Current User
      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isInitialized = true;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.loading = false;
        state.isInitialized = true;
        state.user = null;
        state.isAuthenticated = false;
        state.token = null;
      })
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = {
          ...state.user,
          ...action.payload,
          profileComplete: true
        };
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;