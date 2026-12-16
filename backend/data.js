const admins = [
  { id: "ADM001", name: "Ayman Ibrahim", email: "ad.ayman@alexu.edu.eg", password: "123456", phoneNumber: "01010000001" },
  { id: "ADM002", name: "Hany Fawzy", email: "ad.hany@alexu.edu.eg", password: "123456", phoneNumber: "01010000002" },
  { id: "ADM003", name: "Salma Nabil", email: "ad.salma@alexu.edu.eg", password: "123456", phoneNumber: "01010000003" },
  { id: "ADM004", name: "Tarek Samir", email: "ad.tarek@alexu.edu.eg", password: "123456", phoneNumber: "01010000004" },
  { id: "ADM005", name: "Nour Adel", email: "ad.nour@alexu.edu.eg", password: "123456", phoneNumber: "01010000005" },
];

const students = [
  { id: "ST2024001", name: "Ahmed Mohamed", email: "st.2024001@alexu.edu.eg", password: "123456", phoneNumber: "01020000001", level: 1, department: "Data Science" },
  { id: "ST2024002", name: "Yassen Ali", email: "st.2024002@alexu.edu.eg", password: "123456", phoneNumber: "01020000002", level: 2, department: "Intelligent Systems" },
  { id: "ST2024003", name: "Omar Hassan", email: "st.2024003@alexu.edu.eg", password: "123456", phoneNumber: "01020000003", level: 3, department: "Data Science" },
  { id: "ST2024004", name: "Mariam Adel", email: "st.2024004@alexu.edu.eg", password: "123456", phoneNumber: "01020000004", level: 4, department: "Cybersecurity" },
  { id: "ST2024005", name: "Youssef Khaled", email: "st.2024005@alexu.edu.eg", password: "123456", phoneNumber: "01020000005", level: 2, department: "Intelligent Systems" },
];

const instructors = [
  { id: "INS001", name: "Mohamed Ahmed", email: "in.mohamed@alexu.edu.eg", password: "123456", phoneNumber: "01030000001" },
  { id: "INS002", name: "Ahmed Hassan", email: "in.ahmed@alexu.edu.eg", password: "123456", phoneNumber: "01030000002" },
  { id: "INS003", name: "Alaa Mahmoud", email: "in.alaa@alexu.edu.eg", password: "123456", phoneNumber: "01030000003" },
  { id: "INS004", name: "Mariam Mostafa", email: "in.mariam@alexu.edu.eg", password: "123456", phoneNumber: "01030000004" },
  { id: "INS005", name: "Khaled Ali", email: "in.khaled@alexu.edu.eg", password: "123456", phoneNumber: "01030000005" },
];

const courses = [
  { title: "Web Programming", code: "CS301", instructor: "Mohamed Ahmed", credits: 3, description: "HTML, CSS, JavaScript, Node.js and modern web development." },
  { title: "Database Systems", code: "CS302", instructor: "Ahmed Hassan", credits: 3, description: "Database design, SQL, normalization and database management." },
  { title: "Artificial Intelligence", code: "AI301", instructor: "Alaa Mahmoud", credits: 4, description: "AI concepts, machine learning and intelligent systems." },
  { title: "Data Structures", code: "CS201", instructor: "Mariam Mostafa", credits: 3, description: "Arrays, linked lists, stacks, queues, trees and graphs." },
  { title: "Cybersecurity Fundamentals", code: "CY201", instructor: "Khaled Ali", credits: 2, description: "Security concepts, threats and protection techniques." },
  { title: "Operating Systems", code: "CS303", instructor: "Mohamed Ahmed", credits: 3, description: "Processes, threads, memory management, file systems, and basic concurrency." },
  { title: "Computer Networks", code: "CS304", instructor: "Ahmed Hassan", credits: 3, description: "Network layers, TCP/IP, routing, DNS, and practical networking fundamentals." },
  { title: "Software Engineering", code: "CS305", instructor: "Nourhan Adel", credits: 3, description: "Requirements, design, testing, version control, and working in software teams." },
  { title: "Machine Learning", code: "AI302", instructor: "Yasser Nabil", credits: 3, description: "Supervised and unsupervised learning, model evaluation, and basic ML pipelines." },
  { title: "Linear Algebra", code: "MA201", instructor: "Salma Mansour", credits: 3, description: "Vectors, matrices, linear systems, eigenvalues, and applications in computing." },
  { title: "Probability and Statistics", code: "MA210", instructor: "Nourhan Adel", credits: 3, description: "Probability rules, distributions, estimation, and hypothesis testing." },
  { title: "Human Computer Interaction", code: "CS306", instructor: "Omar Farouk", credits: 2, description: "Usability principles, user research, prototyping, and interface evaluation." },
];

module.exports = { admins, students, instructors, courses };
