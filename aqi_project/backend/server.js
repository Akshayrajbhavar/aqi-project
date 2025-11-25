require('dotenv').config();
const express = require('express');
const app = express();
const cors = require('cors');

console.log("➡ Loading routers...");

const searchRouter = require('./routes/search');
const feedRouter = require('./routes/feed');

console.log("➡ Routers loaded successfully.");

app.use(express.json());
app.use(cors());

app.use((req, res, next) => {
    console.log("Incoming Request:", req.method, req.url);
    next();
});

app.use('/api/search', searchRouter);
app.use('/api/feed', feedRouter);

app.get('/health', (req, res) => res.json({ status: "ok" }));

app.get('/', (req, res) => {
    res.send("AQI Backend Running Successfully ✔️");
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`🚀 AQI Backend running on port ${port}`));
