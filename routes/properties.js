// Property Routes – CRUD operations
const express = require('express');
const fs = require('fs');
const path = require('path');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const PROPERTIES_FILE = path.join(__dirname, '..', 'data', 'properties.json');

// Helper to read properties from JSON file
function readProperties() {
  try {
    if (!fs.existsSync(PROPERTIES_FILE)) {
      // Initialize with sample data
      const sampleData = require('../data/sample-properties.json');
      fs.writeFileSync(PROPERTIES_FILE, JSON.stringify(sampleData, null, 2));
      return sampleData;
    }
    const data = fs.readFileSync(PROPERTIES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

// Helper to write properties
function writeProperties(properties) {
  fs.writeFileSync(PROPERTIES_FILE, JSON.stringify(properties, null, 2));
}

// GET /api/properties – Fetch all properties
router.get('/', (req, res) => {
  const properties = readProperties();
  res.json(properties);
});

// GET /api/properties/:id – Fetch single property
router.get('/:id', (req, res) => {
  const properties = readProperties();
  const property = properties.find(p => p.id === Number(req.params.id));
  
  if (!property) {
    return res.status(404).json({ message: 'Property not found' });
  }
  
  res.json(property);
});

// POST /api/properties – Add new property (requires auth)
router.post('/', authMiddleware, (req, res) => {
  try {
    const properties = readProperties();
    
    const newProperty = {
      id: Date.now(),
      ...req.body,
      verified: false,
      trustScore: 50,
      reviews: 0,
      postedDate: new Date().toISOString().split('T')[0],
      postedBy: req.user.id,
      neighborInsights: [
        { tag: 'Low Noise', rating: 0, votes: 0 },
        { tag: 'Good Water Supply', rating: 0, votes: 0 },
        { tag: 'Safe Area', rating: 0, votes: 0 }
      ]
    };

    properties.push(newProperty);
    writeProperties(properties);

    res.status(201).json({
      message: 'Property listed successfully',
      property: newProperty
    });
  } catch (err) {
    console.error('Add property error:', err);
    res.status(500).json({ message: 'Failed to add property' });
  }
});

// DELETE /api/properties/:id – Delete property (requires auth)
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    let properties = readProperties();
    const index = properties.findIndex(p => p.id === Number(req.params.id));
    
    if (index === -1) {
      return res.status(404).json({ message: 'Property not found' });
    }

    properties.splice(index, 1);
    writeProperties(properties);

    res.json({ message: 'Property deleted successfully' });
  } catch (err) {
    console.error('Delete property error:', err);
    res.status(500).json({ message: 'Failed to delete property' });
  }
});

module.exports = router;
