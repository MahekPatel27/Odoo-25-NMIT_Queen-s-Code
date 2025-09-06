import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs/promises';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';

import OpenAI from 'openai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:4200",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Multer config to upload files to "uploads" folder
const upload = multer({ dest: path.join(__dirname, 'uploads/') });

// Initialize OpenAI client if API key exists
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

/**
 * Local fallback summarization logic
 */
function localSummaryFallback(text) {
  const sentences = text.match(/[^\.!\?]+[\.!\?]+/g) || [];
  const summary = sentences.slice(0, 3).join(' ').trim() || text.slice(0, 200);

  const actionItems = [];
  const lowerText = text.toLowerCase();

  if (lowerText.includes('follow up')) actionItems.push('Follow up on discussed points');
  if (lowerText.includes('deadline')) actionItems.push('Note project deadline');
  if (lowerText.includes('meeting')) actionItems.push('Schedule next meeting');

  return { summary, actionItems };
}

/**
 * Local fallback Q&A logic
 */
function localAskAI(transcript, question) {
  question = question.toLowerCase();
  const transcriptLower = transcript.toLowerCase();

  if (question.includes("deadline")) {
    return transcriptLower.includes("deadline") ? "Yes, a deadline was mentioned." : "No deadlines were mentioned in the transcript.";
  }
  if (question.includes("follow up")) {
    return transcriptLower.includes("follow up") ? "Yes, follow-up was discussed." : "No follow-up mentioned.";
  }
  if (question.includes("next meeting")) {
    return transcriptLower.includes("next meeting") ? "Yes, next meeting was discussed." : "No discussion on next meeting found.";
  }
  return "I can't confidently answer that from the transcript.";
}

/**
 * Endpoint: Upload meeting transcript (.txt) and get summary + action items
 * Tries OpenAI if API key is available, else uses local fallback
 */
app.post('/upload-meeting', upload.single('meetingFile'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.txt') {
      await fs.unlink(file.path);
      return res.status(400).json({ error: 'Only .txt files allowed' });
    }

    const content = await fs.readFile(file.path, 'utf-8');
    await fs.unlink(file.path); // Cleanup file ASAP

    if (openai) {
      // Use OpenAI API to generate summary and action items
      try {
        const prompt = `Summarize the following meeting transcript briefly and list action items:\n\n${content}\n\nSummary:\n`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are a helpful assistant that summarizes meeting transcripts." },
            { role: "user", content: prompt },
          ],
          temperature: 0.5,
          max_tokens: 300,
        });

        const summaryText = response.choices[0].message.content.trim();

        // For simplicity, split action items by lines starting with '- ' or numbers
        const actionItems = [];
        const lines = summaryText.split('\n');
        for (const line of lines) {
          if (line.match(/^[-*]\s+/) || line.match(/^\d+\.\s+/)) {
            actionItems.push(line.replace(/^[-*\d\.\s]+/, '').trim());
          }
        }

        const response = {
          summary: summaryText,
          actionItems: actionItems.length ? actionItems : ['No specific action items found.'],
          fullTranscript: content,
          usedOpenAI: true,
        };

        // Emit real-time notification for new meeting processed
        io.emit('meeting_processed', {
          message: 'New meeting processed and action items extracted',
          actionItems: response.actionItems,
          timestamp: new Date()
        });

        return res.json(response);
      } catch (openAiError) {
        console.error("OpenAI error:", openAiError);
        // Fall back to local summary
      }
    }

    // Fallback local summary if no OpenAI or error
    const fallback = localSummaryFallback(content);
    const response = {
      summary: fallback.summary,
      actionItems: fallback.actionItems,
      fullTranscript: content,
      usedOpenAI: false,
    };

    // Emit real-time notification for new meeting processed
    io.emit('meeting_processed', {
      message: 'New meeting processed and action items extracted',
      actionItems: response.actionItems,
      timestamp: new Date()
    });

    res.json(response);

  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: 'Failed to process upload' });
  }
});

/**
 * Endpoint: Ask AI question about the transcript
 * Uses OpenAI if API key exists, else local fallback Q&A
 */
app.post('/ask-ai', async (req, res) => {
  try {
    const { transcript, question } = req.body;

    if (!transcript || !question) {
      return res.status(400).json({ error: 'Missing transcript or question' });
    }

    if (openai) {
      try {
        const prompt = `Transcript:\n${transcript}\n\nQuestion:\n${question}\n\nAnswer briefly:`;

        const response = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You answer questions based on a meeting transcript." },
            { role: "user", content: prompt },
          ],
          temperature: 0.3,
          max_tokens: 150,
        });

        const answer = response.choices[0].message.content.trim();
        return res.json({ answer, usedOpenAI: true });
      } catch (openAiError) {
        console.error("OpenAI ask-ai error:", openAiError);
        // fall back below
      }
    }

    // Local fallback
    const answer = localAskAI(transcript, question);
    res.json({ answer, usedOpenAI: false });

  } catch (err) {
    console.error("Ask-AI error:", err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.on('join_workspace', (workspaceId) => {
    socket.join(workspaceId);
    console.log(`📁 Client ${socket.id} joined workspace: ${workspaceId}`);
  });

  socket.on('leave_workspace', (workspaceId) => {
    socket.leave(workspaceId);
    console.log(`📁 Client ${socket.id} left workspace: ${workspaceId}`);
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// New endpoint to create tasks from action items
app.post('/create-tasks-from-action-items', async (req, res) => {
  try {
    const { workspaceId, meetingId, actionItems, assignedTo } = req.body;

    if (!workspaceId || !actionItems || !Array.isArray(actionItems)) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const tasks = actionItems.map(actionItem => ({
      id: uuidv4(),
      title: actionItem,
      description: `Auto-generated from meeting action item`,
      assignedTo: assignedTo || 'default-user', // You might want to get this from auth
      assignedBy: 'system',
      dueDate: new Date(Date.now() + (7 * 24 * 60 * 60 * 1000)), // 7 days from now
      status: 'todo',
      priority: 'medium',
      workspaceId,
      meetingId,
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: ['auto-generated', 'meeting-action']
    }));

    // Emit real-time notification for new tasks created
    io.to(workspaceId).emit('tasks_created', {
      message: `${tasks.length} new tasks created from meeting action items`,
      tasks: tasks,
      timestamp: new Date()
    });

    res.json({ 
      success: true, 
      tasks: tasks,
      message: `Created ${tasks.length} tasks from action items`
    });

  } catch (err) {
    console.error("Create tasks error:", err);
    res.status(500).json({ error: 'Failed to create tasks' });
  }
});

// New endpoint to get real-time updates
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date(),
    connectedClients: io.engine.clientsCount
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`🟢 Server running at http://localhost:${PORT}`);
  console.log(`🔌 Socket.io server ready for connections`);
});
