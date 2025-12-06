const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
const promClient = require('prom-client');

const app = express();
const PORT = process.env.PORT || 8000;

// Prometheus metrics setup
const register = new promClient.Registry();
promClient.collectDefaultMetrics({ register });

// Custom metrics
const httpRequestDuration = new promClient.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status_code'],
    registers: [register]
});

const todoCounter = new promClient.Counter({
    name: 'todo_operations_total',
    help: 'Total number of TODO operations',
    labelNames: ['operation'],
    registers: [register]
});

// Middleware to track request duration
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = (Date.now() - start) / 1000;
        httpRequestDuration.labels(req.method, req.route?.path || req.path, res.statusCode).observe(duration);
    });
    next();
});

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));


// In-memory todo store
let todos = [];
let nextId = 1;

// API
app.get('/api/todos', (req, res) => {
    todoCounter.labels('get').inc();
    res.json(todos);
});

app.post('/api/todos', (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'text is required' });
    const todo = { id: nextId++, text, done: false };
    todos.push(todo);
    todoCounter.labels('create').inc();
    res.status(201).json(todo);
});

app.put('/api/todos/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return res.status(404).json({ error: 'not found' });
    const { text, done } = req.body;
    if (typeof text !== 'undefined') todos[idx].text = text;
    if (typeof done !== 'undefined') todos[idx].done = !!done;
    todoCounter.labels('update').inc();
    res.json(todos[idx]);
});

app.delete('/api/todos/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const idx = todos.findIndex(t => t.id === id);
    if (idx === -1) return res.status(404).json({ error: 'not found' });
    const removed = todos.splice(idx, 1)[0];
    todoCounter.labels('delete').inc();
    res.json(removed);
});

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
});

// Simple health
app.get('/health', (req, res) => res.send('OK'));

app.listen(PORT, () => {
    console.log(`Todo app listening on port ${PORT}`);
});
