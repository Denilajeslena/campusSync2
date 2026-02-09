const mongoose = require('mongoose');
require('dotenv').config();

const eventSchema = new mongoose.Schema({
  title: String,
  club: { type: mongoose.Schema.Types.ObjectId, ref: 'Club' },
  eventCode: String
}, { timestamps: true });

const Event = mongoose.model('Event', eventSchema);

async function addEventCodes() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const events = await Event.find({ eventCode: { $exists: false } });
    console.log(`Found ${events.length} events without eventCode`);

    for (let i = 0; i < events.length; i++) {
      const event = events[i];
      const eventCode = `event_${event.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${i + 1}`;
      
      await Event.updateOne(
        { _id: event._id },
        { $set: { eventCode } }
      );
      
      console.log(`Updated event: ${event.title} -> ${eventCode}`);
    }

    console.log('✅ All events updated with eventCodes');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

addEventCodes();