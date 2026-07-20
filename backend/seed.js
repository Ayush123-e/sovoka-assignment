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
    console.log('MongoDB connected for seeding corporate mock data...');

    // Clear existing collections
    await User.deleteMany();
    await Evaluation.deleteMany();
    console.log('Cleaned existing Users and Evaluations.');

    // 1. Seed Dummy Managers
    const managers = await User.create([
      {
        name: 'Manager Alice',
        email: 'manager1@example.com',
        password: 'password123', // Hashed via pre-save hook
        role: 'manager',
      },
      {
        name: 'Manager Bob',
        email: 'manager2@example.com',
        password: 'password123',
        role: 'manager',
      },
    ]);
    console.log(`Seeded ${managers.length} dummy managers successfully.`);

    // 2. Seed Dummy Employees
    const employees = await User.create([
      {
        name: 'Employee Charlie',
        email: 'employee1@example.com',
        password: 'password123',
        role: 'employee',
      },
      {
        name: 'Employee David',
        email: 'employee2@example.com',
        password: 'password123',
        role: 'employee',
      },
      {
        name: 'Employee Emma',
        email: 'employee3@example.com',
        password: 'password123',
        role: 'employee',
      },
      {
        name: 'Employee Fiona',
        email: 'employee4@example.com',
        password: 'password123',
        role: 'employee',
      },
      {
        name: 'Employee George',
        email: 'employee5@example.com',
        password: 'password123',
        role: 'employee',
      },
    ]);
    console.log(`Seeded ${employees.length} dummy employees successfully.`);

    // 3. Seed Mock Evaluations for Employees
    const mockEvaluations = [
      {
        employee_id: employees[0]._id, // Charlie
        manager_id: managers[0]._id, // Alice
        scores: { technical: 9, communication: 8.5, punctuality: 9.5 },
        feedback: 'Charlie demonstrates exceptional engineering output and communicates technical designs clearly. Highly punctual in sprints.',
      },
      {
        employee_id: employees[1]._id, // David
        manager_id: managers[1]._id, // Bob
        scores: { technical: 7, communication: 7.5, punctuality: 6.5 },
        feedback: 'David has solid frontend skill, but requires experience in backend ORM configurations. Punctuality on tasks could be improved.',
      },
      {
        employee_id: employees[2]._id, // Emma
        manager_id: managers[0]._id, // Alice
        scores: { technical: 8.5, communication: 9, punctuality: 8 },
        feedback: 'Emma leads cross-team discussions effectively. Clear design execution on database restructures.',
      },
      {
        employee_id: employees[0]._id, // Charlie (Older Evaluation for history check)
        manager_id: managers[1]._id, // Bob
        scores: { technical: 8, communication: 7.5, punctuality: 8.5 },
        feedback: 'Initial trial review: Charlie shows strong technical capacities. Focus on raising PRs early.',
      },
    ];

    await Evaluation.create(mockEvaluations);
    console.log('Seeded sample corporate performance evaluations successfully.');

    console.log('\n--- SEED LOGINS & CREDENTIALS ---');
    console.log('Managers:');
    managers.forEach((m) => console.log(`  - ${m.name}: ${m.email} / password123`));
    console.log('Employees:');
    employees.forEach((e) => console.log(`  - ${e.name}: ${e.email} / password123`));
    console.log('---------------------------------\n');

    console.log('Data Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error with seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedData();
