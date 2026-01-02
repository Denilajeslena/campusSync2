

import express from 'express';
import cors from 'cors';

const app = express();
// Enable CORS for all origins (for development)
app.use(cors());
const PORT = process.env.PORT || 3001;

app.use(express.json());

app.get('/', (req, res) => {
	res.send('Backend server is running!');
});

app.listen(PORT, () => {
	console.log(`Server is running on port ${PORT}`);
});
