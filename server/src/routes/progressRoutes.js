import express from 'express';
import { FileStore } from '../config/filestore.js';
import { authenticateToken } from '../middleware/auth.js';
import { getSkillGapAnalysis } from '../services/aiService.js';

const router = express.Router();

// GET /api/progress/summary
router.get('/summary', authenticateToken, async (req, res) => {
  try {
    const profile = FileStore.getProfile(req.user.id) || {};
    const roadmap = FileStore.getRoadmap(req.user.id) || null;
    const mission = FileStore.getMission(req.user.id) || null;
    const savedProjects = FileStore.getSavedProjects(req.user.id);
    const activityLogs = FileStore.getActivityLogs(req.user.id);
    const weeklyActivity = FileStore.getWeeklyActivity(req.user.id);
    const currentStreak = FileStore.getStreak(req.user.id);

    let readinessScore = 0;
    let skillSummary = { strong: 0, developing: 0, missing: 0 };

    if (profile.targetCareer && !profile.isCareerUnsure) {
      const gap = await getSkillGapAnalysis(profile.targetCareer, profile.skills || []);
      readinessScore = gap.readinessScore || 0;
      skillSummary = {
        strong: (gap.strongSkills || []).length,
        developing: (gap.developingSkills || []).length,
        missing: (gap.missingSkills || []).length
      };
    }

    // Genuine learning minutes logged from completed roadmap tasks, mission tasks, and completed projects
    const totalCompletedMinutes = activityLogs.reduce((sum, a) => sum + (Number(a.minutes) || 0), 0);
    const totalHoursLogged = Math.round((totalCompletedMinutes / 60) * 10) / 10;

    // Next upcoming milestone from actual roadmap
    let nextMilestone = null;
    const upcomingMilestones = [];
    if (roadmap && roadmap.phases) {
      for (const phase of roadmap.phases) {
        for (const week of phase.weeks || []) {
          const allWeekTasksDone = (week.tasks || []).length > 0 && (week.tasks || []).every((t) => t.completed);
          if (!allWeekTasksDone && week.milestone) {
            upcomingMilestones.push({
              phase: phase.title,
              week: week.weekNumber,
              milestone: week.milestone,
              topic: week.topic
            });
          }
        }
      }
      nextMilestone = upcomingMilestones[0] || null;
    }

    const projectsCompleted = savedProjects.filter((p) => p.status === 'Completed').length;
    const projectsInProgress = savedProjects.filter((p) => p.status === 'In-Progress').length;
    const projectsPlanned = savedProjects.filter((p) => p.status === 'Planned').length;

    const recentActivity = activityLogs.slice(0, 8).map((a) => ({
      id: a.id,
      type: a.type,
      title: a.title,
      minutes: a.minutes,
      timestamp: a.timestamp
    }));

    res.json({
      success: true,
      readinessScore,
      currentStreak,
      weeklyGoalHours: profile.weeklyHours || 10,
      totalHoursLogged,
      roadmapProgress: roadmap ? roadmap.progressPercent || 0 : 0,
      completedTasksCount: roadmap ? roadmap.completedTasksCount || 0 : 0,
      totalTasksCount: roadmap ? roadmap.totalTasksCount || 0 : 0,
      missionCompletedCount: mission ? mission.completedCount || 0 : 0,
      missionTotalCount: mission ? (mission.tasks || []).length : 0,
      skillsAcquiredCount: (profile.skills || []).length,
      skillSummary,
      nextMilestone,
      upcomingMilestones: upcomingMilestones.slice(0, 3),
      projects: {
        total: savedProjects.length,
        completed: projectsCompleted,
        inProgress: projectsInProgress,
        planned: projectsPlanned
      },
      weeklyActivity,
      recentActivity
    });
  } catch (err) {
    console.error('Progress summary error:', err);
    res.status(500).json({ success: false, message: 'Failed to aggregate progress' });
  }
});

export default router;
