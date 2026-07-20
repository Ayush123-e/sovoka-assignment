const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Evaluation = require('./models/Evaluation');

// Load environment variables
dotenv.config();

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student-evaluation');
    console.log('MongoDB connected for seeding mock data...');

    // Clear existing collections
    await User.deleteMany();
    await Evaluation.deleteMany();
    console.log('Cleaned existing Users and Evaluations.');

    // 1. Seed Dummy Teachers
    const teachers = await User.create([
      {
        name: 'Teacher Alice',
        email: 'teacher1@example.com',
        password: 'password123', // Hashed via pre-save hook
        role: 'teacher',
      },
      {
        name: 'Teacher Bob',
        email: 'teacher2@example.com',
        password: 'password123',
        role: 'teacher',
      },
    ]);
    console.log(`Seeded ${teachers.length} dummy teachers successfully.`);

    // 2. Seed Dummy Students
    const students = await User.create([
      {
        name: 'Student Charlie',
        email: 'student1@example.com',
        password: 'password123',
        role: 'student',
      },
      {
        name: 'Student David',
        email: 'student2@example.com',
        password: 'password123',
        role: 'student',
      },
      {
        name: 'Student Emma',
        email: 'student3@example.com',
        password: 'password123',
        role: 'student',
      },
      {
        name: 'Student Fiona',
        email: 'student4@example.com',
        password: 'password123',
        role: 'student',
      },
      {
        name: 'Student George',
        email: 'student5@example.com',
        password: 'password123',
        role: 'student',
      },
    ]);
    console.log(`Seeded ${students.length} dummy students successfully.`);

    // 3. Seed Mock Evaluations for Students
    const mockEvaluations = [
      {
        student_id: students[0]._id, // Charlie
        teacher_id: teachers[0]._id, // Alice
        scores: { technical: 9, communication: 8.5, punctuality: 9.5 },
        feedback: 'Charlie demonstrates exceptional coding comprehension and communicates concepts well. Consistently joins standalone sprints on time.',
      },
      {
        student_id: students[1]._id, // David
        teacher_id: teachers[1]._id, // Bob
        scores: { technical: 7, communication: 7.5, punctuality: 6.5 },
        feedback: 'David is strong with basic layouts, but needs practice with data binding. Punctuality requires tracking.',
      },
      {
        student_id: students[2]._id, // Emma
        teacher_id: teachers[0]._id, // Alice
        scores: { technical: 8.5, communication: 9, punctuality: 8 },
        feedback: 'Emma is highly communicative and presents tasks clearly. Solid effort on database schemas.',
      },
      {
        student_id: students[0]._id, // Charlie (Older Evaluation for history check)
        teacher_id: teachers[1]._id, // Bob
        scores: { technical: 8, communication: 7.5, punctuality: 8.5 },
        feedback: 'First term check-in: Charlie shows great potential. Need to increase participation in group projects.',
      },
    ];

    await Evaluation.create(mockEvaluations);
    console.log('Seeded sample student evaluations successfully.');

    console.log('\n--- SEED LOGINS & CREDENTIALS ---');
    console.log('Teachers:');
    teachers.forEach((t, i) => console.log(`  - ${t.name}: ${t.email} / password123`));
    console.log('Students:');
    students.forEach((s, i) => console.log(`  - ${s.name}: ${s.email} / password123`));
    console.log('---------------------------------\n');

    console.log('Data Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error with seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedData();
