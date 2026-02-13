const Framework = require('./src/Framework');
const DataManager = require('./src/DataManager');
const RandomDataGenerator = require('./src/RandomDataGenerator');
const path = require('path');

const app = new Framework();
  
const concertsManager = new DataManager(path.join(__dirname, 'data', 'concerts.json'));
const artistsManager = new DataManager(path.join(__dirname, 'data', 'artists.json'));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});


app.get('/concerts', async (req, res) => {
  try {
    const concerts = await concertsManager.getAll('concerts');
    res.json({ success: true, data: concerts, count: concerts.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/concerts/:id', async (req, res) => {
  try {
    const concert = await concertsManager.getById('concerts', req.params.id);
    
    if (!concert) {
      return res.status(404).json({ success: false, error: 'Concert not found' });
    }
    
    res.json({ success: true, data: concert });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/concerts', async (req, res) => {
  try {
    let newConcert = req.body;
    
    if (Object.keys(newConcert).length === 0) {
      newConcert = RandomDataGenerator.generateConcert();
    }
    
    const requiredFields = ['title', 'venue', 'date', 'ticketPrice', 'genres'];
    for (const field of requiredFields) {
      if (!newConcert[field]) {
        return res.status(400).json({ 
          success: false, 
          error: `Missing required field: ${field}` 
        });
      }
    }
    
    const created = await concertsManager.create('concerts', newConcert);
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/concerts/:id', async (req, res) => {
  try {
    const concert = await concertsManager.getById('concerts', req.params.id);
    
    if (!concert) {
      return res.status(404).json({ success: false, error: 'Concert not found' });
    }
    
    let updatedData = req.body;
    
    if (Object.keys(updatedData).length === 0) {
      updatedData = RandomDataGenerator.generateConcert();
    }
    
    const updated = await concertsManager.update('concerts', req.params.id, updatedData);
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.patch('/concerts/:id', async (req, res) => {
  try {
    const concert = await concertsManager.getById('concerts', req.params.id);
    
    if (!concert) {
      return res.status(404).json({ success: false, error: 'Concert not found' });
    }
    
    let updates = req.body;
    
    if (Object.keys(updates).length === 0) {
      updates = {
        availableSeats: concert.availableSeats + Math.floor(Math.random() * 50) + 1,
        isSoldOut: false
      };
    }
    
    updates.lastModified = new Date().toISOString();
    updates.modificationCount = (concert.modificationCount || 0) + 1;
    
    const patched = await concertsManager.patch('concerts', req.params.id, updates);
    res.json({ success: true, data: patched });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/concerts/:id', async (req, res) => {
  try {
    const result = await concertsManager.delete('concerts', req.params.id);
    res.json({ success: true, message: 'Concert deleted successfully', data: result });
  } catch (error) {
    if (error.message === 'Item not found') {
      return res.status(404).json({ success: false, error: 'Concert not found' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/artists', async (req, res) => {
  try {
    const artists = await artistsManager.getAll('artists');
    res.json({ success: true, data: artists, count: artists.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/artists/:id', async (req, res) => {
  try {
    const artist = await artistsManager.getById('artists', req.params.id);
    
    if (!artist) {
      return res.status(404).json({ success: false, error: 'Artist not found' });
    }
    
    res.json({ success: true, data: artist });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/artists', async (req, res) => {
  try {
    let newArtist = req.body;
    
    if (Object.keys(newArtist).length === 0) {
      newArtist = RandomDataGenerator.generateArtist();
    }
    
    const requiredFields = ['name', 'country', 'foundedYear', 'genres'];
    for (const field of requiredFields) {
      if (!newArtist[field]) {
        return res.status(400).json({ 
          success: false, 
          error: `Missing required field: ${field}` 
        });
      }
    }
    
    const created = await artistsManager.create('artists', newArtist);
    res.status(201).json({ success: true, data: created });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/artists/:id', async (req, res) => {
  try {
    const artist = await artistsManager.getById('artists', req.params.id);
    
    if (!artist) {
      return res.status(404).json({ success: false, error: 'Artist not found' });
    }
    
    let updatedData = req.body;

    if (Object.keys(updatedData).length === 0) {
      updatedData = RandomDataGenerator.generateArtist();
    }
    
    const updated = await artistsManager.update('artists', req.params.id, updatedData);
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.patch('/artists/:id', async (req, res) => {
  try {
    const artist = await artistsManager.getById('artists', req.params.id);
    
    if (!artist) {
      return res.status(404).json({ success: false, error: 'Artist not found' });
    }
    
    let updates = req.body;
    
    if (Object.keys(updates).length === 0) {
      updates = {
        upcomingConcerts: artist.upcomingConcerts + Math.floor(Math.random() * 5) + 1
      };
    }
    
    updates.lastModified = new Date().toISOString();
    updates.updateCount = (artist.updateCount || 0) + 1;
    
    const patched = await artistsManager.patch('artists', req.params.id, updates);
    res.json({ success: true, data: patched });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/artists/:id', async (req, res) => {
  try {
    const result = await artistsManager.delete('artists', req.params.id);
    res.json({ success: true, message: 'Artist deleted successfully', data: result });
  } catch (error) {
    if (error.message === 'Item not found') {
      return res.status(404).json({ success: false, error: 'Artist not found' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log('🎵 Concert Schedule API Server');
  console.log('='.repeat(50));
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log('\nAvailable endpoints:');
  console.log('\n📋 Concerts:');
  console.log(`  GET    http://localhost:${PORT}/concerts`);
  console.log(`  GET    http://localhost:${PORT}/concerts/:id`);
  console.log(`  POST   http://localhost:${PORT}/concerts`);
  console.log(`  PUT    http://localhost:${PORT}/concerts/:id`);
  console.log(`  PATCH  http://localhost:${PORT}/concerts/:id`);
  console.log(`  DELETE http://localhost:${PORT}/concerts/:id`);
  console.log('\n🎤 Artists:');
  console.log(`  GET    http://localhost:${PORT}/artists`);
  console.log(`  GET    http://localhost:${PORT}/artists/:id`);
  console.log(`  POST   http://localhost:${PORT}/artists`);
  console.log(`  PUT    http://localhost:${PORT}/artists/:id`);
  console.log(`  PATCH  http://localhost:${PORT}/artists/:id`);
  console.log(`  DELETE http://localhost:${PORT}/artists/:id`);
  console.log('\n' + '='.repeat(50));
});
