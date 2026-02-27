// Modern React-compatible wrapper for Base44 SDK
// Replaces legacy globalThis.__B44_DB__ pattern

const getDb = () => {
  // Try to get from global if Base44 plugin has loaded it
  if (typeof globalThis !== 'undefined' && globalThis.__B44_DB__) {
    return globalThis.__B44_DB__;
  }
  
  // Fallback localStorage-backed database for development
  const STORAGE_USERS = 'eg_users_v1'
  const STORAGE_CURRENT = 'eg_current_user_v1'

  // ensure admin user exists
  const seedUsers = () => {
    const raw = localStorage.getItem(STORAGE_USERS)
    if (!raw) {
      const admin = {
        id: 'admin-1',
        email: 'karasmina25110@gmail.com',
        password: 'admin',
        full_name: 'Admin',
        role: 'admin'
      }
      localStorage.setItem(STORAGE_USERS, JSON.stringify([admin]))
    }
  }

  seedUsers()

  const getUsers = () => JSON.parse(localStorage.getItem(STORAGE_USERS) || '[]')
  const saveUsers = (users) => localStorage.setItem(STORAGE_USERS, JSON.stringify(users))

  const getCurrent = () => JSON.parse(localStorage.getItem(STORAGE_CURRENT) || 'null')
  const setCurrent = (user) => {
    if (user) localStorage.setItem(STORAGE_CURRENT, JSON.stringify(user))
    else localStorage.removeItem(STORAGE_CURRENT)
  }

  return {
    auth: {
      isAuthenticated: async () => {
        return !!getCurrent()
      },
      me: async () => {
        return getCurrent()
      },
      redirectToLogin: (redirectTo = '/login') => {
        window.location.href = redirectTo
      },
      logout: () => {
        setCurrent(null)
        window.location.reload()
      },
      updateMe: async (data) => {
        const current = getCurrent()
        if (!current) throw new Error('not_authenticated')
        const users = getUsers()
        const idx = users.findIndex(u => u.id === current.id)
        if (idx === -1) throw new Error('user_not_found')
        users[idx] = { ...users[idx], ...data }
        saveUsers(users)
        const updated = users[idx]
        setCurrent(updated)
        return updated
      },
      // simple helpers for signup/login
      signup: async ({ email, password, full_name }) => {
        const users = getUsers()
        if (users.find(u => u.email === email)) {
          const err = new Error('email_exists')
          err.status = 409
          throw err
        }
        const id = `user-${Date.now()}`
        const user = { id, email, password, full_name: full_name || '', role: 'user' }
        users.push(user)
        saveUsers(users)
        setCurrent(user)
        return user
      },
      login: async ({ email, password }) => {
        const users = getUsers()
        const user = users.find(u => u.email === email && u.password === password)
        if (!user) {
          const err = new Error('invalid_credentials')
          err.status = 401
          throw err
        }
        setCurrent(user)
        return user
      }
    },
    entities: new Proxy({}, {
      get: () => ({
        list: async () => [],
        filter: async () => [],
        get: async () => null,
        create: async () => ({}),
        update: async () => ({}),
        delete: async () => ({})
      })
    }),
    integrations: {
      Core: {
        InvokeLLM: async () => 'LLM service unavailable',
        UploadFile: async () => ({ file_url: '' })
      }
    }
  };
};

// Database service methods
export const dbService = {
  // Auth methods
  auth: {
    isAuthenticated: async () => {
      const db = getDb();
      return await db.auth.isAuthenticated();
    },
    me: async () => {
      const db = getDb();
      return await db.auth.me();
    },
    redirectToLogin: () => {
      const db = getDb();
      db.auth.redirectToLogin();
    },
    logout: () => {
      const db = getDb();
      db.auth.logout();
    },
    updateMe: async (data) => {
      const db = getDb();
      return await db.auth.updateMe(data);
    }
  },

  // Entity methods
  entities: {
    Place: {
      list: async (sortBy = '', limit = 100) => {
        const db = getDb();
        return await db.entities.Place.list(sortBy, limit);
      },
      filter: async (query = {}, sortBy = '', limit = 100) => {
        const db = getDb();
        return await db.entities.Place.filter(query, sortBy, limit);
      },
      get: async (id) => {
        const db = getDb();
        return await db.entities.Place.get(id);
      },
      create: async (data) => {
        const db = getDb();
        return await db.entities.Place.create(data);
      },
      update: async (id, data) => {
        const db = getDb();
        return await db.entities.Place.update(id, data);
      },
      delete: async (id) => {
        const db = getDb();
        return await db.entities.Place.delete(id);
      }
    },
    Announcement: {
      list: async (sortBy = '', limit = 100) => {
        const db = getDb();
        return await db.entities.Announcement?.list(sortBy, limit) || [];
      },
      filter: async (query = {}, sortBy = '', limit = 100) => {
        const db = getDb();
        return await db.entities.Announcement?.filter(query, sortBy, limit) || [];
      },
      get: async (id) => {
        const db = getDb();
        return await db.entities.Announcement?.get(id) || null;
      },
      create: async (data) => {
        const db = getDb();
        return await db.entities.Announcement?.create(data) || {};
      },
      update: async (id, data) => {
        const db = getDb();
        return await db.entities.Announcement?.update(id, data) || {};
      },
      delete: async (id) => {
        const db = getDb();
        return await db.entities.Announcement?.delete(id) || {};
      }
    },
    User: {
      list: async (sortBy = '', limit = 100) => {
        const db = getDb();
        return await db.entities.User?.list(sortBy, limit) || [];
      },
      filter: async (query = {}, sortBy = '', limit = 100) => {
        const db = getDb();
        return await db.entities.User?.filter(query, sortBy, limit) || [];
      },
      get: async (id) => {
        const db = getDb();
        return await db.entities.User?.get(id) || null;
      },
      create: async (data) => {
        const db = getDb();
        return await db.entities.User?.create(data) || {};
      },
      update: async (id, data) => {
        const db = getDb();
        return await db.entities.User?.update(id, data) || {};
      },
      delete: async (id) => {
        const db = getDb();
        return await db.entities.User?.delete(id) || {};
      }
    },
    SiteSettings: {
      list: async (sortBy = '', limit = 100) => {
        const db = getDb();
        return await db.entities.SiteSettings?.list(sortBy, limit) || [];
      },
      filter: async (query = {}, sortBy = '', limit = 100) => {
        const db = getDb();
        return await db.entities.SiteSettings?.filter(query, sortBy, limit) || [];
      },
      get: async (id) => {
        const db = getDb();
        return await db.entities.SiteSettings?.get(id) || null;
      },
      create: async (data) => {
        const db = getDb();
        return await db.entities.SiteSettings?.create(data) || {};
      },
      update: async (id, data) => {
        const db = getDb();
        return await db.entities.SiteSettings?.update(id, data) || {};
      },
      delete: async (id) => {
        const db = getDb();
        return await db.entities.SiteSettings?.delete(id) || {};
      }
    }
  },

  // Integration methods
  integrations: {
    invokeAI: async (prompt, options = {}) => {
      const db = getDb();
      return await db.integrations.Core.InvokeLLM({
        prompt,
        add_context_from_internet: options.addContextFromInternet !== false,
        ...options
      });
    },
    uploadFile: async (file) => {
      const db = getDb();
      return await db.integrations.Core.UploadFile(file);
    }
  }
};

export default dbService;
