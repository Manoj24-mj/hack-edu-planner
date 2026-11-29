import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = process.env.PATHORA_DATA_FILE
  ? path.resolve(process.env.PATHORA_DATA_FILE)
  : path.resolve(__dirname, '../../data/db.json');
const DATA_DIR = path.dirname(DATA_FILE);

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const defaultState = {
  users: [],
  profiles: [],
  roadmaps: [],
  savedProjects: [],
  savedResources: [],
  recentResources: [],
  missions: [],
  chats: [],
  activityLogs: [],
  contacts: []
};

function readDb() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(defaultState, null, 2));
      return { ...defaultState };
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      ...parsed
    };
  } catch (err) {
    console.error('Error reading filestore:', err);
    return { ...defaultState };
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing filestore:', err);
  }
}

function getDateStr(dateObj = new Date()) {
  return dateObj.toISOString().split('T')[0];
}

function computeRoadmapStats(roadmap) {
  let completedCount = 0;
  let totalTasks = 0;
  for (const phase of roadmap.phases || []) {
    for (const week of phase.weeks || []) {
      for (const task of week.tasks || []) {
        totalTasks++;
        if (task.completed) completedCount++;
      }
    }
  }
  roadmap.progressPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;
  roadmap.completedTasksCount = completedCount;
  roadmap.totalTasksCount = totalTasks;
  return roadmap;
}

export const FileStore = {
  read: readDb,
  write: writeDb,

  // User operations
  findUserByEmail(email) {
    const db = readDb();
    return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  findUserById(id) {
    const db = readDb();
    return db.users.find((u) => u.id === id || u._id === id);
  },

  createUser(user) {
    const db = readDb();
    const uid = 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const newUser = {
      _id: uid,
      id: uid,
      createdAt: new Date().toISOString(),
      ...user
    };
    db.users.push(newUser);
    writeDb(db);
    return newUser;
  },

  updateUserName(userId, name) {
    if (!name || !name.trim()) return null;
    const db = readDb();
    const user = db.users.find((u) => u.id === userId || u._id === userId);
    if (user) {
      user.name = name.trim();
      writeDb(db);
    }
    return user;
  },

  deleteAccount(userId) {
    if (!userId) return false;
    const db = readDb();
    db.users = (db.users || []).filter((u) => u.id !== userId && u._id !== userId);
    db.profiles = (db.profiles || []).filter((p) => p.userId !== userId);
    db.roadmaps = (db.roadmaps || []).filter((r) => r.userId !== userId);
    db.missions = (db.missions || []).filter((m) => m.userId !== userId);
    db.savedProjects = (db.savedProjects || []).filter((p) => p.userId !== userId);
    db.savedResources = (db.savedResources || []).filter((r) => r.userId !== userId);
    db.recentResources = (db.recentResources || []).filter((r) => r.userId !== userId);
    db.chats = (db.chats || []).filter((c) => c.userId !== userId);
    db.activityLogs = (db.activityLogs || []).filter((a) => a.userId !== userId);
    writeDb(db);
    return true;
  },

  // Activity Log operations (Real telemetry)
  logActivity(userId, entry) {
    const db = readDb();
    const item = {
      id: 'act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      userId,
      date: entry.date || getDateStr(),
      timestamp: entry.timestamp || new Date().toISOString(),
      minutes: Number(entry.minutes) || 0,
      ...entry
    };
    db.activityLogs.push(item);
    writeDb(db);
    return item;
  },

  removeActivityByRef(userId, refId) {
    const db = readDb();
    db.activityLogs = db.activityLogs.filter((a) => !(a.userId === userId && a.refId === refId));
    writeDb(db);
  },

  getActivityLogs(userId) {
    const db = readDb();
    return db.activityLogs
      .filter((a) => a.userId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  getStreak(userId) {
    const logs = this.getActivityLogs(userId).filter(
      (l) => l.type === 'roadmap_task' || l.type === 'mission_task' || (l.type === 'project' && (Number(l.minutes) || 0) > 0)
    );
    if (logs.length === 0) return 0;

    const activeDates = new Set(logs.map((l) => l.date));
    const today = new Date();
    const todayStr = getDateStr(today);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = getDateStr(yesterday);

    if (!activeDates.has(todayStr) && !activeDates.has(yesterdayStr)) {
      return 0;
    }

    let streak = 0;
    const cursor = new Date(activeDates.has(todayStr) ? today : yesterday);
    while (activeDates.has(getDateStr(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  },

  getWeeklyActivity(userId) {
    const logs = this.getActivityLogs(userId);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dStr = getDateStr(d);
      const dayLogs = logs.filter((l) => l.date === dStr);
      const mins = dayLogs.reduce((acc, l) => acc + (Number(l.minutes) || 0), 0);
      const tasksCompleted = dayLogs.filter((l) => l.type === 'roadmap_task' || l.type === 'mission_task').length;

      result.push({
        day: dayNames[d.getDay()],
        date: dStr,
        hours: Math.round((mins / 60) * 10) / 10,
        minutes: mins,
        tasksCompleted
      });
    }
    return result;
  },

  // Profile operations
  getProfile(userId) {
    const db = readDb();
    return db.profiles.find((p) => p.userId === userId);
  },

  upsertProfile(userId, data) {
    const db = readDb();
    const idx = db.profiles.findIndex((p) => p.userId === userId);
    const updated = {
      userId,
      updatedAt: new Date().toISOString(),
      ...data
    };
    if (idx >= 0) {
      db.profiles[idx] = { ...db.profiles[idx], ...updated };
    } else {
      updated._id = 'prof_' + Date.now();
      db.profiles.push(updated);
    }
    writeDb(db);
    return db.profiles.find((p) => p.userId === userId);
  },

  // Roadmap operations
  getRoadmap(userId) {
    const db = readDb();
    const r = db.roadmaps.find((rm) => rm.userId === userId);
    return r ? computeRoadmapStats(r) : null;
  },

  saveRoadmap(userId, roadmapData) {
    const db = readDb();
    const idx = db.roadmaps.findIndex((r) => r.userId === userId);
    const newRoadmap = computeRoadmapStats({
      _id: 'rdmp_' + Date.now(),
      userId,
      updatedAt: new Date().toISOString(),
      ...roadmapData
    });
    if (idx >= 0) {
      db.roadmaps[idx] = newRoadmap;
    } else {
      db.roadmaps.push(newRoadmap);
    }
    writeDb(db);
    return newRoadmap;
  },

  toggleTask(userId, taskId) {
    const db = readDb();
    const roadmap = db.roadmaps.find((r) => r.userId === userId);
    if (!roadmap) return null;

    let toggledTask = null;
    for (const phase of roadmap.phases || []) {
      for (const week of phase.weeks || []) {
        for (const task of week.tasks || []) {
          if (task.id === taskId) {
            task.completed = !task.completed;
            toggledTask = task;
          }
        }
      }
    }

    if (!toggledTask) {
      return null;
    }

    computeRoadmapStats(roadmap);
    roadmap.updatedAt = new Date().toISOString();
    writeDb(db);

    if (toggledTask.completed) {
      this.logActivity(userId, {
        refId: `rdmp_${taskId}`,
        type: 'roadmap_task',
        title: `Completed roadmap task: ${toggledTask.title}`,
        minutes: toggledTask.estimatedMinutes || 45
      });
    } else {
      this.removeActivityByRef(userId, `rdmp_${taskId}`);
    }
    return roadmap;
  },

  // Mission operations
  getMission(userId) {
    const db = readDb();
    const today = getDateStr();
    return db.missions.find((m) => m.userId === userId && m.missionDate === today);
  },

  clearTodayMission(userId) {
    const db = readDb();
    const today = getDateStr();
    db.missions = db.missions.filter((m) => !(m.userId === userId && m.missionDate === today));
    writeDb(db);
  },

  saveMission(userId, missionData) {
    const db = readDb();
    const today = missionData.missionDate || getDateStr();
    const idx = db.missions.findIndex((m) => m.userId === userId && m.missionDate === today);
    const completedCount = (missionData.tasks || []).filter((t) => t.completed).length;
    const entry = {
      _id: 'msn_' + Date.now(),
      userId,
      missionDate: today,
      updatedAt: new Date().toISOString(),
      completedCount,
      allCompleted: (missionData.tasks || []).length > 0 && completedCount === (missionData.tasks || []).length,
      ...missionData
    };
    if (idx >= 0) {
      db.missions[idx] = entry;
    } else {
      db.missions.push(entry);
    }
    writeDb(db);
    return entry;
  },

  toggleMissionTask(userId, taskId) {
    const db = readDb();
    const today = getDateStr();
    const mission = db.missions.find((m) => m.userId === userId && m.missionDate === today);
    if (!mission) return null;

    let toggled = null;
    for (const task of mission.tasks || []) {
      if (task.id === taskId) {
        task.completed = !task.completed;
        toggled = task;
      }
    }
    if (!toggled) {
      return null;
    }

    mission.completedCount = (mission.tasks || []).filter((t) => t.completed).length;
    mission.allCompleted = (mission.tasks || []).length > 0 && mission.completedCount === (mission.tasks || []).length;
    mission.updatedAt = new Date().toISOString();
    writeDb(db);

    const refId = `msn_${today}_${taskId}`;
    if (toggled.completed) {
      this.logActivity(userId, {
        refId,
        type: 'mission_task',
        title: `Completed daily mission: ${toggled.task}`,
        minutes: toggled.estimatedDuration || 30
      });
    } else {
      this.removeActivityByRef(userId, refId);
    }
    return mission;
  },

  // Saved Projects operations
  getSavedProjects(userId) {
    const db = readDb();
    return db.savedProjects.filter((p) => p.userId === userId);
  },

  saveProject(userId, project) {
    const db = readDb();
    const exists = db.savedProjects.find((p) => p.userId === userId && p.id === project.id);
    if (exists) return exists;

    const newProject = {
      _id: 'svd_' + Date.now(),
      userId,
      savedAt: new Date().toISOString(),
      status: 'Planned',
      ...project
    };
    db.savedProjects.push(newProject);
    writeDb(db);

    this.logActivity(userId, {
      refId: `proj_save_${project.id}`,
      type: 'project',
      title: `Saved portfolio project: ${project.name}`,
      minutes: 0
    });
    return newProject;
  },

  updateProjectStatus(userId, projectId, status) {
    const db = readDb();
    const project = db.savedProjects.find((p) => p.userId === userId && (p.id === projectId || p._id === projectId));
    if (project) {
      project.status = status;
      project.updatedAt = new Date().toISOString();
      writeDb(db);

      this.removeActivityByRef(userId, `proj_done_${project.id}`);
      if (status === 'Completed') {
        this.logActivity(userId, {
          refId: `proj_done_${project.id}`,
          type: 'project',
          title: `Completed portfolio project: ${project.name}`,
          minutes: 120
        });
      }
    }
    return project;
  },

  removeSavedProject(userId, projectId) {
    const db = readDb();
    db.savedProjects = db.savedProjects.filter((p) => !(p.userId === userId && (p.id === projectId || p._id === projectId)));
    writeDb(db);
    return true;
  },

  // Chat operations
  getChats(userId) {
    const db = readDb();
    return db.chats
      .filter((c) => c.userId === userId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  },

  addChatMessage(userId, message) {
    const db = readDb();
    const chatEntry = {
      _id: 'chat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      userId,
      createdAt: new Date().toISOString(),
      ...message
    };
    db.chats.push(chatEntry);
    writeDb(db);
    return chatEntry;
  },

  // Contact submissions
  saveContact(contact) {
    const db = readDb();
    const entry = {
      id: 'cnt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      createdAt: new Date().toISOString(),
      ...contact
    };
    db.contacts.push(entry);
    writeDb(db);
    return entry;
  },

  // Learning Hub: Saved & Recent Resources
  getSavedResources(userId) {
    const db = readDb();
    return (db.savedResources || []).filter((r) => r.userId === userId);
  },

  saveResource(userId, resource) {
    const db = readDb();
    db.savedResources = db.savedResources || [];
    const existing = db.savedResources.find((r) => r.userId === userId && r.id === resource.id);
    if (existing) return existing;

    const entry = {
      ...resource,
      userId,
      completed: false,
      addedToRoadmap: false,
      savedAt: new Date().toISOString()
    };
    db.savedResources.push(entry);
    writeDb(db);
    return entry;
  },

  toggleResourceCompleted(userId, resourceId) {
    const db = readDb();
    db.savedResources = db.savedResources || [];
    const item = db.savedResources.find((r) => r.userId === userId && r.id === resourceId);
    if (!item) return null;

    item.completed = !item.completed;
    item.updatedAt = new Date().toISOString();
    writeDb(db);

    if (item.completed) {
      this.logActivity(userId, {
        refId: `res_done_${item.id}`,
        type: 'resource',
        title: `Completed resource: ${item.title}`,
        minutes: 30
      });
    } else {
      this.removeActivityByRef(userId, `res_done_${item.id}`);
    }
    return item;
  },

  removeSavedResource(userId, resourceId) {
    const db = readDb();
    db.savedResources = (db.savedResources || []).filter((r) => !(r.userId === userId && r.id === resourceId));
    writeDb(db);
    this.removeActivityByRef(userId, `res_done_${resourceId}`);
    return true;
  },

  recordResourceView(userId, resource) {
    const db = readDb();
    db.recentResources = (db.recentResources || []).filter((r) => !(r.userId === userId && r.id === resource.id));
    db.recentResources.unshift({
      ...resource,
      userId,
      viewedAt: new Date().toISOString()
    });
    const mine = db.recentResources.filter((r) => r.userId === userId).slice(0, 12);
    const others = db.recentResources.filter((r) => r.userId !== userId);
    db.recentResources = [...mine, ...others];
    writeDb(db);
    return mine;
  },

  getRecentResources(userId) {
    const db = readDb();
    return (db.recentResources || []).filter((r) => r.userId === userId).slice(0, 12);
  },

  addResourceToRoadmap(userId, resource) {
    const db = readDb();
    const roadmap = db.roadmaps.find((r) => r.userId === userId);
    if (!roadmap || !roadmap.phases?.length || !roadmap.phases[0].weeks?.length) {
      return null;
    }

    const week1 = roadmap.phases[0].weeks[0];
    week1.tasks = week1.tasks || [];
    const taskId = `res_${resource.id}`.slice(0, 56);
    if (!week1.tasks.some((t) => t.id === taskId)) {
      week1.tasks.push({
        id: taskId,
        title: `Study: ${resource.title}`,
        description: resource.whyRecommended || resource.description || `Complete ${resource.platform} resource for ${resource.skill}.`,
        resource: `${resource.platform} • ${resource.url}`,
        estimatedMinutes: 45,
        completed: false
      });
    }

    computeRoadmapStats(roadmap);
    roadmap.updatedAt = new Date().toISOString();

    db.savedResources = db.savedResources || [];
    let saved = db.savedResources.find((r) => r.userId === userId && r.id === resource.id);
    if (!saved) {
      saved = {
        ...resource,
        userId,
        completed: false,
        addedToRoadmap: true,
        savedAt: new Date().toISOString()
      };
      db.savedResources.push(saved);
    } else {
      saved.addedToRoadmap = true;
    }

    writeDb(db);
    return { roadmap, savedResource: saved };
  }
};
