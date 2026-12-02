import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-fA-F0-9]{24}$/.test(value) && mongoose.Types.ObjectId.isValid(value);
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw httpError(400, 'Activity data is required');
  }
  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };
  if (!isObjectId(userId) || !isObjectId(teamId)) {
    throw httpError(400, 'A valid userId and teamId are required');
  }
  if (typeof type !== 'string' || !type.trim()) {
    throw httpError(400, 'Activity type is required');
  }
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw httpError(400, 'Minutes must be a positive number');
  }

  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user || !team) {
    throw httpError(404, 'User or team not found');
  }
  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw httpError(400, 'Team data is required');
  }
  const { name, mascot, members = [] } = input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };
  if (typeof name !== 'string' || !name.trim()) {
    throw httpError(400, 'Team name is required');
  }
  if (typeof mascot !== 'string' || !mascot.trim()) {
    throw httpError(400, 'Team mascot is required');
  }
  if (!Array.isArray(members) || members.some((member) => !isObjectId(member))) {
    throw httpError(400, 'Team members must contain valid user IDs');
  }
  if (members.length > 0) {
    const existingCount = await User.countDocuments({ _id: { $in: members } });
    if (existingCount !== members.length) {
      throw httpError(404, 'One or more team members were not found');
    }
  }

  const team = await Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members,
  });
  if (members.length > 0) {
    await User.updateMany({ _id: { $in: members } }, { $set: { team: team._id } });
  }
  return team;
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);
  const teams = await Team.find({ _id: { $in: totals.map((entry) => entry._id) } }).lean();
  const teamNames = new Map(teams.map((team) => [team._id.toString(), team.name]));
  const leaderboard = totals
    .map((entry) => ({
      teamName: teamNames.get(entry._id.toString()) ?? 'Unknown team',
      totalPoints: entry.totalPoints,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
  return leaderboard;
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim().toLowerCase() }).lean();
  if (!user) {
    throw httpError(404, 'User not found');
  }

  const recentActivities = await Activity.find({ user: user._id })
    .sort({ occurredAt: -1 })
    .limit(5)
    .lean();
  const focusMap: Record<string, string> = {
    run: 'endurance',
    walk: 'mobility',
    cycle: 'endurance',
    strength: 'strength',
  };
  const recentTypes = recentActivities.map((activity) => activity.type.toLowerCase());
  const recentFocuses = [...new Set(recentTypes.map((type) => focusMap[type]).filter(Boolean))];
  const goal = user.fitnessGoal.toLowerCase();
  const preferredFocuses = [goal, ...recentFocuses].filter(Boolean);

  const workouts = await Workout.find().lean();
  workouts.sort((left, right) => {
    const leftIndex = preferredFocuses.indexOf(left.focus.toLowerCase());
    const rightIndex = preferredFocuses.indexOf(right.focus.toLowerCase());
    return (leftIndex === -1 ? preferredFocuses.length : leftIndex) -
      (rightIndex === -1 ? preferredFocuses.length : rightIndex);
  });

  return workouts.map((workout) => {
    const focus = workout.focus.toLowerCase();
    const recentType = recentTypes.find((type) => focusMap[type] === focus);
    let reason: string;
    if (goal === focus) {
      reason = `Matches your ${goal} fitness goal`;
    } else if (recentType) {
      reason = `Recommended based on your recent ${recentType} activity`;
    } else {
      reason = `Supports your ${goal} fitness goal`;
    }
    return { ...workout, reason };
  });
}

export { User };
