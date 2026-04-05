export type Student = {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  gradeLevel: string;
  section: string;
  status: "Active" | "Inactive" | "Pending";
  gender: "Male" | "Female";
  email: string;
  contactNumber: string;
  dateOfBirth: string;
  address: string;
  guardianName: string;
};

export type EnrollmentRequest = {
  id: string;
  referenceNo: string;
  studentName: string;
  gradeLevel: string;
  preferredSection: string;
  submittedDate: string;
  status: "Pending" | "Approved" | "Rejected" | "For Review";
  remarks: string;
};

export type EnrolledStudent = {
  id: string;
  studentId: string;
  studentName: string;
  gradeLevel: string;
  section: string;
  enrolledDate: string;
  academicYear: string;
  semester: string;
  status: "Enrolled" | "Dropped" | "Transferred";
};

export type Section = {
  id: string;
  sectionName: string;
  gradeLevel: string;
  adviser: string;
  room: string;
  capacity: number;
  enrolled: number;
  schedule: string;
  status: "Active" | "Inactive";
};

export type AcademicYear = {
  id: string;
  year: string;
  semester: string;
  startDate: string;
  endDate: string;
  enrollmentStart: string;
  enrollmentEnd: string;
  status: "Active" | "Upcoming" | "Completed";
};

export const students: Student[] = [
  { id: "1", studentId: "2024-0001", firstName: "Maria", lastName: "Santos", gradeLevel: "Grade 11", section: "11-STEM-A", status: "Active", gender: "Female", email: "maria.santos@email.com", contactNumber: "09171234567", dateOfBirth: "2007-03-15", address: "123 Rizal St., Manila", guardianName: "Jose Santos" },
  { id: "2", studentId: "2024-0002", firstName: "Juan", lastName: "Dela Cruz", gradeLevel: "Grade 10", section: "10-A", status: "Active", gender: "Male", email: "juan.delacruz@email.com", contactNumber: "09281234567", dateOfBirth: "2008-07-22", address: "456 Bonifacio Ave., Quezon City", guardianName: "Ana Dela Cruz" },
  { id: "3", studentId: "2024-0003", firstName: "Angelica", lastName: "Reyes", gradeLevel: "Grade 12", section: "12-ABM-A", status: "Active", gender: "Female", email: "angelica.reyes@email.com", contactNumber: "09391234567", dateOfBirth: "2006-11-05", address: "789 Mabini St., Pasig", guardianName: "Roberto Reyes" },
  { id: "4", studentId: "2024-0004", firstName: "Carlo", lastName: "Garcia", gradeLevel: "Grade 9", section: "9-B", status: "Inactive", gender: "Male", email: "carlo.garcia@email.com", contactNumber: "09461234567", dateOfBirth: "2009-01-18", address: "321 Luna St., Makati", guardianName: "Elena Garcia" },
  { id: "5", studentId: "2024-0005", firstName: "Patricia", lastName: "Lim", gradeLevel: "Grade 11", section: "11-HUMSS-A", status: "Active", gender: "Female", email: "patricia.lim@email.com", contactNumber: "09551234567", dateOfBirth: "2007-05-30", address: "654 Aguinaldo Rd., Taguig", guardianName: "Michael Lim" },
  { id: "6", studentId: "2024-0006", firstName: "Ramon", lastName: "Mendoza", gradeLevel: "Grade 10", section: "10-B", status: "Active", gender: "Male", email: "ramon.mendoza@email.com", contactNumber: "09661234567", dateOfBirth: "2008-09-12", address: "987 Magsaysay Blvd., Mandaluyong", guardianName: "Lucia Mendoza" },
  { id: "7", studentId: "2024-0007", firstName: "Sophia", lastName: "Tan", gradeLevel: "Grade 8", section: "8-A", status: "Active", gender: "Female", email: "sophia.tan@email.com", contactNumber: "09771234567", dateOfBirth: "2010-04-08", address: "246 Quezon Ave., Caloocan", guardianName: "Benito Tan" },
  { id: "8", studentId: "2024-0008", firstName: "Miguel", lastName: "Ramos", gradeLevel: "Grade 12", section: "12-STEM-A", status: "Pending", gender: "Male", email: "miguel.ramos@email.com", contactNumber: "09881234567", dateOfBirth: "2006-12-25", address: "135 Epifanio Blvd., Pasay", guardianName: "Carmen Ramos" },
  { id: "9", studentId: "2024-0009", firstName: "Isabella", lastName: "Cruz", gradeLevel: "Grade 7", section: "7-A", status: "Active", gender: "Female", email: "isabella.cruz@email.com", contactNumber: "09911234567", dateOfBirth: "2011-02-14", address: "579 Legaspi St., Paranaque", guardianName: "Fernando Cruz" },
  { id: "10", studentId: "2024-0010", firstName: "Daniel", lastName: "Aquino", gradeLevel: "Grade 11", section: "11-ICT-A", status: "Active", gender: "Male", email: "daniel.aquino@email.com", contactNumber: "09221234567", dateOfBirth: "2007-08-19", address: "864 Katipunan Ave., Quezon City", guardianName: "Rosario Aquino" },
];

export const enrollmentRequests: EnrollmentRequest[] = [
  { id: "1", referenceNo: "REQ-2024-0001", studentName: "Lorenzo Villanueva", gradeLevel: "Grade 7", preferredSection: "7-A", submittedDate: "2024-06-01", status: "Pending", remarks: "Awaiting document submission" },
  { id: "2", referenceNo: "REQ-2024-0002", studentName: "Andrea Fernandez", gradeLevel: "Grade 11", preferredSection: "11-STEM-A", submittedDate: "2024-06-02", status: "Approved", remarks: "All documents complete" },
  { id: "3", referenceNo: "REQ-2024-0003", studentName: "Marco Castillo", gradeLevel: "Grade 9", preferredSection: "9-A", submittedDate: "2024-06-03", status: "For Review", remarks: "Missing birth certificate" },
  { id: "4", referenceNo: "REQ-2024-0004", studentName: "Katrina Bautista", gradeLevel: "Grade 12", preferredSection: "12-ABM-A", submittedDate: "2024-06-04", status: "Approved", remarks: "Transferee - documents verified" },
  { id: "5", referenceNo: "REQ-2024-0005", studentName: "Paulo Jimenez", gradeLevel: "Grade 8", preferredSection: "8-B", submittedDate: "2024-06-05", status: "Rejected", remarks: "Incomplete requirements" },
  { id: "6", referenceNo: "REQ-2024-0006", studentName: "Camille Torres", gradeLevel: "Grade 10", preferredSection: "10-A", submittedDate: "2024-06-06", status: "Pending", remarks: "" },
  { id: "7", referenceNo: "REQ-2024-0007", studentName: "Jerome Pascual", gradeLevel: "Grade 11", preferredSection: "11-HUMSS-A", submittedDate: "2024-06-07", status: "For Review", remarks: "Needs Grade 10 card" },
  { id: "8", referenceNo: "REQ-2024-0008", studentName: "Nikki Reyes", gradeLevel: "Grade 7", preferredSection: "7-B", submittedDate: "2024-06-08", status: "Approved", remarks: "All requirements complete" },
];

export const enrolledStudents: EnrolledStudent[] = [
  { id: "1", studentId: "2024-0001", studentName: "Maria Santos", gradeLevel: "Grade 11", section: "11-STEM-A", enrolledDate: "2024-06-10", academicYear: "2024-2025", semester: "1st Semester", status: "Enrolled" },
  { id: "2", studentId: "2024-0002", studentName: "Juan Dela Cruz", gradeLevel: "Grade 10", section: "10-A", enrolledDate: "2024-06-10", academicYear: "2024-2025", semester: "1st Semester", status: "Enrolled" },
  { id: "3", studentId: "2024-0003", studentName: "Angelica Reyes", gradeLevel: "Grade 12", section: "12-ABM-A", enrolledDate: "2024-06-11", academicYear: "2024-2025", semester: "1st Semester", status: "Enrolled" },
  { id: "4", studentId: "2024-0005", studentName: "Patricia Lim", gradeLevel: "Grade 11", section: "11-HUMSS-A", enrolledDate: "2024-06-11", academicYear: "2024-2025", semester: "1st Semester", status: "Enrolled" },
  { id: "5", studentId: "2024-0006", studentName: "Ramon Mendoza", gradeLevel: "Grade 10", section: "10-B", enrolledDate: "2024-06-12", academicYear: "2024-2025", semester: "1st Semester", status: "Enrolled" },
  { id: "6", studentId: "2024-0007", studentName: "Sophia Tan", gradeLevel: "Grade 8", section: "8-A", enrolledDate: "2024-06-12", academicYear: "2024-2025", semester: "1st Semester", status: "Dropped" },
  { id: "7", studentId: "2024-0009", studentName: "Isabella Cruz", gradeLevel: "Grade 7", section: "7-A", enrolledDate: "2024-06-13", academicYear: "2024-2025", semester: "1st Semester", status: "Enrolled" },
  { id: "8", studentId: "2024-0010", studentName: "Daniel Aquino", gradeLevel: "Grade 11", section: "11-ICT-A", enrolledDate: "2024-06-13", academicYear: "2024-2025", semester: "1st Semester", status: "Transferred" },
];

export const sections: Section[] = [
  { id: "1", sectionName: "7-A", gradeLevel: "Grade 7", adviser: "Mrs. Santos", room: "Room 101", capacity: 45, enrolled: 42, schedule: "Mon-Fri 7:00AM-3:00PM", status: "Active" },
  { id: "2", sectionName: "7-B", gradeLevel: "Grade 7", adviser: "Mr. Dela Cruz", room: "Room 102", capacity: 45, enrolled: 40, schedule: "Mon-Fri 7:00AM-3:00PM", status: "Active" },
  { id: "3", sectionName: "8-A", gradeLevel: "Grade 8", adviser: "Mrs. Reyes", room: "Room 201", capacity: 45, enrolled: 38, schedule: "Mon-Fri 7:00AM-3:00PM", status: "Active" },
  { id: "4", sectionName: "8-B", gradeLevel: "Grade 8", adviser: "Mr. Garcia", room: "Room 202", capacity: 45, enrolled: 35, schedule: "Mon-Fri 7:00AM-3:00PM", status: "Active" },
  { id: "5", sectionName: "9-A", gradeLevel: "Grade 9", adviser: "Mrs. Lim", room: "Room 301", capacity: 45, enrolled: 43, schedule: "Mon-Fri 7:00AM-3:00PM", status: "Active" },
  { id: "6", sectionName: "9-B", gradeLevel: "Grade 9", adviser: "Mr. Mendoza", room: "Room 302", capacity: 45, enrolled: 41, schedule: "Mon-Fri 7:00AM-3:00PM", status: "Active" },
  { id: "7", sectionName: "10-A", gradeLevel: "Grade 10", adviser: "Mrs. Tan", room: "Room 401", capacity: 45, enrolled: 44, schedule: "Mon-Fri 7:00AM-3:00PM", status: "Active" },
  { id: "8", sectionName: "10-B", gradeLevel: "Grade 10", adviser: "Mr. Ramos", room: "Room 402", capacity: 45, enrolled: 39, schedule: "Mon-Fri 7:00AM-3:00PM", status: "Active" },
  { id: "9", sectionName: "11-STEM-A", gradeLevel: "Grade 11", adviser: "Mrs. Cruz", room: "STE Lab 1", capacity: 40, enrolled: 37, schedule: "Mon-Fri 7:00AM-4:00PM", status: "Active" },
  { id: "10", sectionName: "11-HUMSS-A", gradeLevel: "Grade 11", adviser: "Mr. Aquino", room: "Room 501", capacity: 40, enrolled: 38, schedule: "Mon-Fri 7:00AM-4:00PM", status: "Active" },
  { id: "11", sectionName: "11-ABM-A", gradeLevel: "Grade 11", adviser: "Mrs. Villanueva", room: "Room 502", capacity: 40, enrolled: 36, schedule: "Mon-Fri 7:00AM-4:00PM", status: "Active" },
  { id: "12", sectionName: "11-ICT-A", gradeLevel: "Grade 11", adviser: "Mr. Fernandez", room: "ICT Lab 1", capacity: 40, enrolled: 34, schedule: "Mon-Fri 7:00AM-4:00PM", status: "Active" },
  { id: "13", sectionName: "12-STEM-A", gradeLevel: "Grade 12", adviser: "Mrs. Castillo", room: "STE Lab 2", capacity: 40, enrolled: 39, schedule: "Mon-Fri 7:00AM-4:00PM", status: "Active" },
  { id: "14", sectionName: "12-ABM-A", gradeLevel: "Grade 12", adviser: "Mr. Bautista", room: "Room 601", capacity: 40, enrolled: 40, schedule: "Mon-Fri 7:00AM-4:00PM", status: "Active" },
];

export const academicYears: AcademicYear[] = [
  { id: "1", year: "2024-2025", semester: "1st Semester", startDate: "2024-06-03", endDate: "2024-10-25", enrollmentStart: "2024-05-27", enrollmentEnd: "2024-06-07", status: "Active" },
  { id: "2", year: "2024-2025", semester: "2nd Semester", startDate: "2024-11-04", endDate: "2025-03-28", enrollmentStart: "2024-10-28", enrollmentEnd: "2024-11-01", status: "Upcoming" },
  { id: "3", year: "2023-2024", semester: "1st Semester", startDate: "2023-06-05", endDate: "2023-10-27", enrollmentStart: "2023-05-29", enrollmentEnd: "2023-06-02", status: "Completed" },
  { id: "4", year: "2023-2024", semester: "2nd Semester", startDate: "2023-11-06", endDate: "2024-03-29", enrollmentStart: "2023-10-30", enrollmentEnd: "2023-11-03", status: "Completed" },
];
