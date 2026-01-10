const Student = require("../models/Student");

/**
 * ADD NEW STUDENT — with strict validation
 */
const addStudent = async (req, res) => {
  try {
    const {
      name,
      age,
      belt,
      trainerName,
      standard,
      phone,
      monthlyFee,
      schoolName // <--- Added: Extract schoolName from request
    } = req.body;

    // Manual strict validation
    if (!name || name.length < 2) return res.status(400).json({ message: "Name must be at least 2 characters" });
    if (!age || age < 1 || age > 100) return res.status(400).json({ message: "Age must be between 1 and 100" });
    if (!trainerName || trainerName.length < 2) return res.status(400).json({ message: "Trainer name is required" });
    if (!standard) return res.status(400).json({ message: "Standard is required" });
    if (!/^\d{10}$/.test(phone)) return res.status(400).json({ message: "Phone number must be 10 digits" });
    if (!monthlyFee || monthlyFee < 1) return res.status(400).json({ message: "Monthly fee must be greater than 0" });
    
    // Note: I have left schoolName optional. If you want it required, add:
    //if (!schoolName) return res.status(400).json({ message: "School name is required" });

    const student = new Student({
      name,
      age,
      belt,
      trainerName,
      standard,
      phone,
      monthlyFee,
      schoolName // <--- Added: Save schoolName to database
    });

    const savedStudent = await student.save();
    res.status(201).json(savedStudent);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/**
 * GET ALL STUDENTS
 */
const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET SINGLE STUDENT BY ID
 */
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) return res.status(404).json({ message: "Student not found" });

    res.status(200).json(student);
  } catch (error) {
    res.status(400).json({ message: "Invalid student ID" });
  }
};

/**
 * UPDATE STUDENT — with validation
 */
const updateStudent = async (req, res) => {
  try {
    const { name, age, phone, monthlyFee } = req.body;

    if (name && name.length < 2) return res.status(400).json({ message: "Name must be at least 2 characters" });
    if (age && (age < 1 || age > 100)) return res.status(400).json({ message: "Age must be between 1 and 100" });
    if (phone && !/^\d{10}$/.test(phone)) return res.status(400).json({ message: "Phone number must be 10 digits" });
    if (monthlyFee && monthlyFee < 1) return res.status(400).json({ message: "Monthly fee must be greater than 0" });

    // Since req.body is passed here, schoolName will update automatically if sent from frontend
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!student) return res.status(404).json({ message: "Student not found" });

    res.status(200).json(student);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/**
 * DELETE STUDENT
 */
const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) return res.status(404).json({ message: "Student not found" });

    res.status(200).json({ message: "Student deleted successfully" });

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  addStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent
};
