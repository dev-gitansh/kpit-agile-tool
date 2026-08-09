import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import cron from 'node-cron';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(helmet({ crossOriginResourcePolicy: false })); // Secure headers without breaking CORS
app.use(express.json());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5000, message: { error: 'Too many requests' } });
app.use('/api/', limiter);

// --- API ROUTES ---

app.get('/api/reports', (req, res) => {
  try {
    const reportPath = path.join(__dirname, 'reports.txt');
    if (fs.existsSync(reportPath)) {
      const content = fs.readFileSync(reportPath, 'utf8');
      const lines = content.split('\n').filter(line => line.trim() !== '');
      res.json(lines.reverse()); // Send newest first
    } else {
      res.json([]);
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to read reports' });
  }
});

// Projects
app.get('/api/projects', async (req, res) => {
  const projects = await prisma.project.findMany({
    include: { stories: { include: { tasks: true } } }
  });
  res.json(projects);
});

app.post('/api/projects', async (req, res) => {
  const { name, description, dueDate } = req.body;
  const project = await prisma.project.create({
    data: { name, description, dueDate }
  });
  res.json(project);
});

app.delete('/api/projects/:id', async (req, res) => {
  await prisma.project.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
});

app.put('/api/projects/:id', async (req, res) => {
  const { name, description, dueDate } = req.body;
  const project = await prisma.project.update({
    where: { id: Number(req.params.id) },
    data: { name, description, dueDate }
  });
  res.json(project);
});

// Stories
app.post('/api/stories', async (req, res) => {
  const { title, description, projectId } = req.body;
  const story = await prisma.userStory.create({
    data: { title, description, projectId: Number(projectId) }
  });
  res.json(story);
});

app.delete('/api/stories/:id', async (req, res) => {
  await prisma.userStory.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
});

app.put('/api/stories/:id', async (req, res) => {
  const { title, description } = req.body;
  const story = await prisma.userStory.update({
    where: { id: Number(req.params.id) },
    data: { title, description }
  });
  res.json(story);
});

// Tasks
app.post('/api/tasks', async (req, res) => {
  const { title, userStoryId, assignedTo, assignedBy, type } = req.body;
  const task = await prisma.task.create({
    data: { title, userStoryId: Number(userStoryId), assignedTo, assignedBy, type: type || 'Feature' }
  });
  res.json(task);
});

app.put('/api/tasks/:id', async (req, res) => {
  const { status, title, assignedTo, assignedBy, type } = req.body;
  
  const updateData: any = {};
  if (status !== undefined) updateData.status = status;
  if (title !== undefined) updateData.title = title;
  if (assignedTo !== undefined) updateData.assignedTo = assignedTo;
  if (assignedBy !== undefined) updateData.assignedBy = assignedBy;
  if (type !== undefined) updateData.type = type;

  const task = await prisma.task.update({
    where: { id: Number(req.params.id) },
    data: updateData
  });
  res.json(task);
});

app.delete('/api/tasks/:id', async (req, res) => {
  await prisma.task.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
});

// --- ASYNC BACKGROUND WORKFLOW ---
// This runs every minute (for demonstration/testing).
cron.schedule('* * * * *', async () => {
  console.log('[Background Job] Running daily status report generation...');
  try {
    const doneTasks = await prisma.task.findMany({ where: { status: 'Done' } });
    const reportLine = `Report generated at ${new Date().toISOString()} | Total tasks done: ${doneTasks.length}\n`;
    const reportPath = path.join(__dirname, 'reports.txt');
    fs.appendFileSync(reportPath, reportLine);
    console.log(`[Background Job] Successfully wrote to reports.txt`);
  } catch (error) {
    console.error('[Background Job] Error generating report:', error);
    // In a real scenario we could add a retry mechanism here or alert a monitoring service.
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
