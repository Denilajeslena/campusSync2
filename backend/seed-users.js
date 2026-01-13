const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: { type: String, enum: ['student', 'club_admin', 'admin'], default: 'student' },
  club: { type: mongoose.Schema.Types.ObjectId, ref: 'Club' }
});

const clubSchema = new mongoose.Schema({
  name: String,
  category: String,
  description: String,
  isActive: { type: Boolean, default: true }
});

const User = mongoose.model('User', userSchema);
const Club = mongoose.model('Club', clubSchema);

async function seedUsers() {
  await mongoose.connect('mongodb://localhost:27017/campussync');
  
  // Create test club
  const club = await Club.create({
    name: 'Tech Club',
    category: 'Technology',
    description: 'Technology enthusiasts club'
  });

  const hashedPassword = await bcrypt.hash('password123', 12);

  // Create users
  await User.create([
    {
      name: 'Admin User',
      email: 'admin@test.com',
      password: hashedPassword,
      role: 'admin'
    },
    {
      name: 'Club Admin',
      email: 'clubadmin@test.com',
      password: hashedPassword,
      role: 'club_admin',
      club: club._id
    },
    {
      name: 'Student User',
      email: 'student@test.com',
      password: hashedPassword,
      role: 'student'
    }
  ]);

  console.log('✅ Users seeded successfully');
  process.exit(0);
}

seedUsers().catch(console.error);