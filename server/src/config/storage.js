import { getMongoDb } from './db.js';
import { FileStore } from './filestore.js';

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

export const Storage = {
  // Users
  async findUserByEmail(email) {
    const db = getMongoDb();
    if (!db) return FileStore.findUserByEmail(email);
    return db.collection('users').findOne({ email: email.toLowerCase() });
  },

  async findUserById(id) {
    const db = getMongoDb();
    if (!db) return FileStore.findUserById(id);
    return db.collection('users').findOne({ id });
  },

  async createUser(user) {
    const db = getMongoDb();
    if (!db) return FileStore.createUser(user);
    const uid = 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const doc = {
      id: uid,
      createdAt: new Date().toISOString(),
      ...user,
      email: user.email.toLowerCase()
    };
    await db.collection('users').insertOne(doc);
    return doc;
  },

  async updateUserName(userId, name) {
    if (!name || !name.trim()) return null;
    const db = getMongoDb();
    if (!db) return FileStore.updateUserName(userId, name);
    await db.collection('users').updateOne({ id: userId }, { $set: { name: name.trim() } });
    return db.collection('users').findOne({ id: userId });
  },

  async deleteAccount(userId) {
    if (!userId) return false;
    const db = getMongoDb();
    if (!db) return FileStore.deleteAccount(userId);
    await Promise.all([
      db.collection('users').deleteOne({ id: userId }),
      db.collection('profiles').deleteMany({ userId }),
      db.collection('roadmaps').deleteMany({ userId }),
      db.collection('missions').deleteMany({ userId }),
      db.collection('savedProjects').deleteMany({ userId }),
      db.collection('savedResources').deleteMany({ userId }),
      db.collection('recentResources').deleteMany({ userId }),
      db.collection('chats').deleteMany({ userId }),
      db.collection('activityLogs').deleteMany({ userId })
    ]);
    return true;
  },

  // Activity Logs & Telemetry
  async logActivity(userId, entry) {
    const db = getMongoDb();
    if (!db) return FileStore.logActivity(userId, entry);
    const item = {
      id: 'act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      userId,
      date: entry.date || getDateStr(),
      timestamp: entry.timestamp || new Date().toISOString(),
      minutes: Number(entry.minutes) || 0,
      ...entry
    };
    await db.collection('activityLogs').insertOne(item);
    return item;
  },

  async removeActivityByRef(userId, refId) {
    const db = getMongoDb();
    if (!db) return FileStore.removeActivityByRef(userId, refId);
    await db.collection('activityLogs').deleteMany({ userId, refId });
  },

  async getActivityLogs(userId) {
    const db = getMongoDb();
    if (!db) return FileStore.getActivityLogs(userId);
    return db.collection('activityLogs').find({ userId }).sort({ timestamp: -1 }).toArray();
  },

  async getStreak(userId) {
    const logs = (await this.getActivityLogs(userId)).filter(
      (l) => l.type === 'roadmap_task' || l.type === 'mission_task' || (l.type === 'project' && (Number(l.minutes) || 0) > 0)
    );
    if (logs.length === 0) return 0;

    const activeDates = new Set(logs.map((l) => l.date));
    const today = new Date();
    const todayStr = getDateStr(today);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = getDateStr(yesterday);

    if (!activeDates.has(todayStr) && !activeDates.has(yesterdayStr)) return 0;

    let streak = 0;
    const cursor = new Date(activeDates.has(todayStr) ? today : yesterday);
    while (activeDates.has(getDateStr(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  },

  async getWeeklyActivity(userId) {
    const logs = await this.getActivityLogs(userId);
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

  // Profiles
  async getProfile(userId) {
    const db = getMongoDb();
    if (!db) return FileStore.getProfile(userId);
    return db.collection('profiles').findOne({ userId });
  },

  async upsertProfile(userId, data) {
    const db = getMongoDb();
    if (!db) return FileStore.upsertProfile(userId, data);
    const payload = { ...data, userId, updatedAt: new Date().toISOString() };
    await db.collection('profiles').updateOne({ userId }, { $set: payload }, { upsert: true });
    return db.collection('profiles').findOne({ userId });
  },

  // Roadmaps
  async getRoadmap(userId) {
    const db = getMongoDb();
    if (!db) return FileStore.getRoadmap(userId);
    const r = await db.collection('roadmaps').findOne({ userId });
    return r ? computeRoadmapStats(r) : null;
  },

  async saveRoadmap(userId, roadmapData) {
    const db = getMongoDb();
    if (!db) return FileStore.saveRoadmap(userId, roadmapData);
    const doc = computeRoadmapStats({
      ...roadmapData,
      userId,
      updatedAt: new Date().toISOString()
    });
    delete doc._id;
    await db.collection('roadmaps').updateOne({ userId }, { $set: doc }, { upsert: true });
    return db.collection('roadmaps').findOne({ userId });
  },

  async toggleTask(userId, taskId) {
    const db = getMongoDb();
    if (!db) return FileStore.toggleTask(userId, taskId);
    const roadmap = await db.collection('roadmaps').findOne({ userId });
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
    await db.collection('roadmaps').replaceOne({ userId }, roadmap);

    if (toggledTask.completed) {
      await this.logActivity(userId, {
        refId: `rdmp_${taskId}`,
        type: 'roadmap_task',
        title: `Completed roadmap task: ${toggledTask.title}`,
        minutes: toggledTask.estimatedMinutes || 45
      });
    } else {
      await this.removeActivityByRef(userId, `rdmp_${taskId}`);
    }
    return roadmap;
  },

  // Daily Missions
  async getMission(userId) {
    const db = getMongoDb();
    if (!db) return FileStore.getMission(userId);
    const today = getDateStr();
    return db.collection('missions').findOne({ userId, missionDate: today });
  },

  async clearTodayMission(userId) {
    const db = getMongoDb();
    if (!db) return FileStore.clearTodayMission(userId);
    const today = getDateStr();
    await db.collection('missions').deleteMany({ userId, missionDate: today });
  },

  async saveMission(userId, missionData) {
    const db = getMongoDb();
    if (!db) return FileStore.saveMission(userId, missionData);
    const today = missionData.missionDate || getDateStr();
    const completedCount = (missionData.tasks || []).filter((t) => t.completed).length;
    const doc = {
      ...missionData,
      userId,
      missionDate: today,
      updatedAt: new Date().toISOString(),
      completedCount,
      allCompleted: (missionData.tasks || []).length > 0 && completedCount === (missionData.tasks || []).length
    };
    delete doc._id;
    await db.collection('missions').updateOne({ userId, missionDate: today }, { $set: doc }, { upsert: true });
    return db.collection('missions').findOne({ userId, missionDate: today });
  },

  async toggleMissionTask(userId, taskId) {
    const db = getMongoDb();
    if (!db) return FileStore.toggleMissionTask(userId, taskId);
    const today = getDateStr();
    const mission = await db.collection('missions').findOne({ userId, missionDate: today });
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
    await db.collection('missions').replaceOne({ userId, missionDate: today }, mission);

    const refId = `msn_${today}_${taskId}`;
    if (toggled.completed) {
      await this.logActivity(userId, {
        refId,
        type: 'mission_task',
        title: `Completed daily mission: ${toggled.task}`,
        minutes: toggled.estimatedDuration || 30
      });
    } else {
      await this.removeActivityByRef(userId, refId);
    }
    return mission;
  },

  // Saved Projects
  async getSavedProjects(userId) {
    const db = getMongoDb();
    if (!db) return FileStore.getSavedProjects(userId);
    return db.collection('savedProjects').find({ userId }).toArray();
  },

  async saveProject(userId, project) {
    const db = getMongoDb();
    if (!db) return FileStore.saveProject(userId, project);
    const existing = await db.collection('savedProjects').findOne({ userId, id: project.id });
    if (existing) return existing;

    const doc = {
      ...project,
      userId,
      savedAt: new Date().toISOString(),
      status: 'Planned'
    };
    delete doc._id;
    await db.collection('savedProjects').insertOne(doc);
    await this.logActivity(userId, {
      refId: `proj_save_${project.id}`,
      type: 'project',
      title: `Saved portfolio project: ${project.name}`,
      minutes: 0
    });
    return doc;
  },

  async updateProjectStatus(userId, projectId, status) {
    const db = getMongoDb();
    if (!db) return FileStore.updateProjectStatus(userId, projectId, status);
    const project = await db.collection('savedProjects').findOne({ userId, id: projectId });
    if (!project) return null;
    await db.collection('savedProjects').updateOne(
      { userId, id: projectId },
      { $set: { status, updatedAt: new Date().toISOString() } }
    );
    await this.removeActivityByRef(userId, `proj_done_${project.id}`);
    if (status === 'Completed') {
      await this.logActivity(userId, {
        refId: `proj_done_${project.id}`,
        type: 'project',
        title: `Completed portfolio project: ${project.name}`,
        minutes: 120
      });
    }
    return db.collection('savedProjects').findOne({ userId, id: projectId });
  },

  async removeSavedProject(userId, projectId) {
    const db = getMongoDb();
    if (!db) return FileStore.removeSavedProject(userId, projectId);
    await db.collection('savedProjects').deleteOne({ userId, id: projectId });
    return true;
  },

  // Chat History
  async getChats(userId) {
    const db = getMongoDb();
    if (!db) return FileStore.getChats(userId);
    return db.collection('chats').find({ userId }).sort({ createdAt: 1 }).toArray();
  },

  async addChatMessage(userId, message) {
    const db = getMongoDb();
    if (!db) return FileStore.addChatMessage(userId, message);
    const entry = {
      id: 'chat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      userId,
      createdAt: new Date().toISOString(),
      ...message
    };
    await db.collection('chats').insertOne(entry);
    return entry;
  },

  // Contact Submissions
  async saveContact(contact) {
    const db = getMongoDb();
    if (!db) return FileStore.saveContact(contact);
    const doc = {
      id: 'cnt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      createdAt: new Date().toISOString(),
      ...contact
    };
    await db.collection('contacts').insertOne(doc);
    return doc;
  },

  // Learning Hub: Saved & Recent Resources
  async getSavedResources(userId) {
    const db = getMongoDb();
    if (!db) return FileStore.getSavedResources(userId);
    return db.collection('savedResources').find({ userId }).sort({ savedAt: -1 }).toArray();
  },

  async saveResource(userId, resource) {
    const db = getMongoDb();
    if (!db) return FileStore.saveResource(userId, resource);
    const existing = await db.collection('savedResources').findOne({ userId, id: resource.id });
    if (existing) return existing;

    const doc = {
      ...resource,
      userId,
      completed: false,
      addedToRoadmap: false,
      savedAt: new Date().toISOString()
    };
    delete doc._id;
    await db.collection('savedResources').insertOne(doc);
    return doc;
  },

  async toggleResourceCompleted(userId, resourceId) {
    const db = getMongoDb();
    if (!db) return FileStore.toggleResourceCompleted(userId, resourceId);
    const item = await db.collection('savedResources').findOne({ userId, id: resourceId });
    if (!item) return null;

    const nextCompleted = !item.completed;
    await db.collection('savedResources').updateOne(
      { userId, id: resourceId },
      { $set: { completed: nextCompleted, updatedAt: new Date().toISOString() } }
    );
    if (nextCompleted) {
      await this.logActivity(userId, {
        refId: `res_done_${item.id}`,
        type: 'resource',
        title: `Completed resource: ${item.title}`,
        minutes: 30
      });
    } else {
      await this.removeActivityByRef(userId, `res_done_${item.id}`);
    }
    return db.collection('savedResources').findOne({ userId, id: resourceId });
  },

  async removeSavedResource(userId, resourceId) {
    const db = getMongoDb();
    if (!db) return FileStore.removeSavedResource(userId, resourceId);
    await db.collection('savedResources').deleteOne({ userId, id: resourceId });
    await this.removeActivityByRef(userId, `res_done_${resourceId}`);
    return true;
  },

  async recordResourceView(userId, resource) {
    const db = getMongoDb();
    if (!db) return FileStore.recordResourceView(userId, resource);
    const col = db.collection('recentResources');
    await col.deleteMany({ userId, id: resource.id });
    const doc = { ...resource, userId, viewedAt: new Date().toISOString() };
    delete doc._id;
    await col.insertOne(doc);
    const latest = await col.find({ userId }).sort({ viewedAt: -1 }).limit(12).toArray();
    if (latest.length === 12) {
      const oldestKept = latest[11].viewedAt;
      await col.deleteMany({ userId, viewedAt: { $lt: oldestKept } });
    }
    return latest;
  },

  async getRecentResources(userId) {
    const db = getMongoDb();
    if (!db) return FileStore.getRecentResources(userId);
    return db.collection('recentResources').find({ userId }).sort({ viewedAt: -1 }).limit(12).toArray();
  },

  async addResourceToRoadmap(userId, resource) {
    const db = getMongoDb();
    if (!db) return FileStore.addResourceToRoadmap(userId, resource);
    const roadmap = await db.collection('roadmaps').findOne({ userId });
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
    await db.collection('roadmaps').replaceOne({ userId }, roadmap);

    const saved = await this.saveResource(userId, resource);
    await db.collection('savedResources').updateOne(
      { userId, id: resource.id },
      { $set: { addedToRoadmap: true } }
    );
    const updatedResource = await db.collection('savedResources').findOne({ userId, id: resource.id });
    return { roadmap, savedResource: updatedResource };
  }
};
